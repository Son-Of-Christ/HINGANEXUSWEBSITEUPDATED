// Email dispatcher: drains the email_queue table and forwards pending
// notifications to the Google Apps Script relay, which delivers them to
// hinganexus@gmail.com. Triggered by pg_cron every 30 seconds.
//
// Flow: pg_cron -> this function -> reads pending rows from email_queue ->
// POSTs each to the Apps Script web app URL stored in app_config
// ('apps_script_email_url') -> marks rows sent/failed.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface QueueRow {
  id: string;
  email_type: string;
  subject: string;
  payload: Record<string, unknown>;
  attempts: number;
}

function field(payload: Record<string, unknown>, key: string): string {
  const v = payload[key];
  return v === null || v === undefined ? '' : String(v);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Relay URL lives in app_config so admins can update it without a redeploy.
    const { data: configRow } = await supabase
      .from('app_config')
      .select('value')
      .eq('key', 'apps_script_email_url')
      .maybeSingle();
    const relayUrl = configRow?.value ?? '';

    const { data: rows, error: fetchError } = await supabase
      .from('email_queue')
      .select('id, email_type, subject, payload, attempts')
      .eq('status', 'pending')
      .order('created_at', { ascending: true })
      .limit(10);

    if (fetchError) throw fetchError;
    const pending = (rows as QueueRow[]) ?? [];

    if (!relayUrl) {
      return new Response(
        JSON.stringify({
          ok: true,
          skipped: 'Relay URL not configured (app_config.apps_script_email_url is empty)',
          pending: pending.length,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let sent = 0;
    let failed = 0;

    for (const row of pending) {
      const p = row.payload ?? {};
      // Recipient: replies/status confirmations name the addressee in the
      // payload; form notifications go to the company inbox.
      const to = field(p, 'to_email') || 'hinganexus@gmail.com';
      // Replies and status confirmations supply their own pre-composed HTML.
      const html = typeof p.email_html === 'string' && p.email_html
        ? p.email_html
        : `
        <h2>${row.subject}</h2>
        <ul>
          <li><strong>Name:</strong> ${field(p, 'name') || field(p, 'full_name')}</li>
          <li><strong>Email:</strong> ${field(p, 'email')}</li>
          <li><strong>Phone:</strong> ${field(p, 'phone')}</li>
          ${p.organization ? `<li><strong>Organization:</strong> ${field(p, 'organization')}</li>` : ''}
          ${p.country ? `<li><strong>Country:</strong> ${field(p, 'country')}</li>` : ''}
          ${p.partnership_type ? `<li><strong>Partnership type:</strong> ${field(p, 'partnership_type')}</li>` : ''}
          ${p.contribution_type ? `<li><strong>Contribution type:</strong> ${field(p, 'contribution_type')}</li>` : ''}
          ${p.financial_contribution ? `<li><strong>Financial contribution:</strong> ${field(p, 'financial_contribution')} ${field(p, 'currency')}</li>` : ''}
          ${p.reference_number ? `<li><strong>Reference:</strong> ${field(p, 'reference_number')}</li>` : ''}
          ${p.subject_line ? `<li><strong>Subject:</strong> ${field(p, 'subject_line')}</li>` : ''}
        </ul>
        ${p.message ? `<p><strong>Message:</strong></p><p>${field(p, 'message').replace(/\n/g, '<br/>')}</p>` : ''}
        ${p.document_name ? `<p><strong>Attached document:</strong> ${field(p, 'document_name')} (stored securely in the admin dashboard)</p>` : ''}
        <p style="color:#888;font-size:12px">Sent automatically by the HINGANEXUS website.</p>
      `;

      try {
        const res = await fetch(relayUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: row.email_type,
            subject: row.subject,
            html,
            to,
          }),
          // Apps Script web apps redirect; follow like a form submission.
          redirect: 'follow',
        });
        const bodyText = await res.text();
        // Only count as sent when the relay confirms with JSON {"ok":true}.
        // A Google login page or error page can also return HTTP 200.
        let confirmed = false;
        try {
          confirmed = res.ok && JSON.parse(bodyText)?.ok === true;
        } catch {
          confirmed = false;
        }
        if (confirmed) {
          await supabase
            .from('email_queue')
            .update({ status: 'sent', sent_at: new Date().toISOString(), last_error: null })
            .eq('id', row.id);
          sent += 1;
        } else {
          throw new Error(
            `Relay did not confirm delivery (HTTP ${res.status}): ${bodyText.slice(0, 160)}`
          );
        }
      } catch (err) {
        failed += 1;
        const message = err instanceof Error ? err.message : 'Unknown relay error';
        await supabase
          .from('email_queue')
          .update({
            status: (row.attempts ?? 0) >= 5 ? 'failed' : 'pending',
            attempts: (row.attempts ?? 0) + 1,
            last_error: message,
          })
          .eq('id', row.id);
      }
    }

    return new Response(
      JSON.stringify({ ok: true, sent, failed, remaining: pending.length - sent - failed }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
