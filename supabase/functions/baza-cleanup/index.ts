import { createClient } from 'npm:@supabase/supabase-js@^2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey, X-Cleanup-Key',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const service = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: keyRow } = await service
      .from('app_config')
      .select('value')
      .eq('key', 'baza_cleanup_key')
      .maybeSingle();
    const provided = req.headers.get('x-cleanup-key');
    if (!keyRow?.value || !provided || provided !== keyRow.value) {
      return json({ ok: false, error: 'Forbidden' }, 403);
    }

    const { data: settings } = await service
      .from('baza_settings')
      .select('retention_months')
      .eq('id', 1)
      .maybeSingle();
    const months = settings?.retention_months ?? 6;
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - months);
    const cutoffIso = cutoff.toISOString();

    let filesRemoved = 0;
    for (let i = 0; i < 20; i++) {
      const { data: media, error } = await service
        .from('baza_messages')
        .select('id, media_path')
        .lt('created_at', cutoffIso)
        .not('media_path', 'is', null)
        .limit(200);
      if (error) throw error;
      if (!media?.length) break;
      const paths = media.map((m) => m.media_path as string);
      const { error: rmErr } = await service.storage.from('baza-media').remove(paths);
      if (rmErr) throw rmErr;
      filesRemoved += paths.length;
      const { error: delErr } = await service.from('baza_messages').delete().in('id', media.map((m) => m.id));
      if (delErr) throw delErr;
    }

    const { count: messagesRemoved, error: msgErr } = await service
      .from('baza_messages')
      .delete({ count: 'exact' })
      .lt('created_at', cutoffIso);
    if (msgErr) throw msgErr;

    const { count: conversationsRemoved, error: convErr } = await service
      .from('baza_conversations')
      .delete({ count: 'exact' })
      .lt('last_message_at', cutoffIso);
    if (convErr) throw convErr;

    return json({ ok: true, cutoff: cutoffIso, filesRemoved, messagesRemoved, conversationsRemoved });
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : 'Unexpected error' }, 500);
  }
});
