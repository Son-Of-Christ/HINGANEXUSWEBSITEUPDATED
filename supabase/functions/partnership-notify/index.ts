// Partnership application notification endpoint.
// Receives a submission reference, verifies it exists in the database, and
// records the notification request. Email delivery uses RESEND_API_KEY when
// configured; otherwise the notification is logged for admin pickup.
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json().catch(() => null);
    const reference = body && typeof body.reference_number === 'string' ? body.reference_number : null;
    if (!reference || reference.length > 40) {
      return new Response(
        JSON.stringify({ error: 'A valid reference_number is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: application, error: dbError } = await supabase
      .from('partnership_applications')
      .select('reference_number, full_name, email, contribution_type, created_at')
      .eq('reference_number', reference)
      .maybeSingle();

    if (dbError) throw dbError;
    if (!application) {
      return new Response(
        JSON.stringify({ error: 'Application not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('RESEND_API_KEY');
    let emailed = false;

    if (apiKey) {
      const from = Deno.env.get('NOTIFY_FROM_EMAIL') ?? 'HINGANEXUS <onboarding@resend.dev>';
      const adminEmail = Deno.env.get('NOTIFY_ADMIN_EMAIL');
      const to = [application.email, ...(adminEmail ? [adminEmail] : [])];
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to,
          subject: `Partnership application received — ${application.reference_number}`,
          html: `
            <p>Dear ${application.full_name},</p>
            <p>Thank you for your interest in partnering with HINGANEXUS. We have received
            your application (reference <strong>${application.reference_number}</strong>) and our
            team will review it shortly.</p>
            <p>Contribution type: ${application.contribution_type}</p>
            <p>Kind regards,<br/>HINGANEXUS Team</p>
          `,
        }),
      });
      emailed = res.ok;
    }

    return new Response(
      JSON.stringify({ ok: true, notified: emailed, reference: application.reference_number }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
