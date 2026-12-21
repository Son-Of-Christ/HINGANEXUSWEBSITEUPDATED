import { createClient } from 'npm:@supabase/supabase-js@^2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function requireAdmin(authHeader: string | null) {
  const projectUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  if (!authHeader?.startsWith('Bearer ')) {
    return { error: 'Missing access token', admin: null, service: null as never };
  }
  const token = authHeader.slice('Bearer '.length);

  const userClient = createClient(projectUrl, anonKey);
  const { data: userData, error: userErr } = await userClient.auth.getUser(token);
  if (userErr || !userData.user) return { error: 'Invalid session', admin: null, service: null };

  const service = createClient(projectUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: profile } = await service
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .maybeSingle();
  if (!profile || profile.role !== 'admin') {
    return { error: 'Only administrators can manage users', admin: null, service: null };
  }
  return { error: null, admin: userData.user, service };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const { error, service } = await requireAdmin(req.headers.get('Authorization'));
    if (error || !service) return json({ ok: false, error }, 403);

    const url = new URL(req.url);
    const action = url.pathname.split('/').pop();
    const body = await req.json().catch(() => ({}));

    // LIST: all dashboard users with their profiles
    if (req.method === 'GET') {
      const { data, error: listErr } = await service
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });
      if (listErr) return json({ ok: false, error: listErr.message }, 500);
      return json({ ok: true, users: data });
    }

    // CREATE: sign up a new dashboard user (email + password from the admin)
    if (req.method === 'POST' && action === 'create') {
      const { email, password, full_name, role, permissions } = body as Record<string, unknown>;
      if (typeof email !== 'string' || typeof password !== 'string' || password.length < 6) {
        return json({ ok: false, error: 'Email and a password of at least 6 characters are required' }, 400);
      }
      const { data: created, error: createErr } = await service.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: full_name ?? email.split('@')[0] },
        app_metadata: { account_type: 'staff' },
      });
      if (createErr) return json({ ok: false, error: createErr.message }, 400);

      const row: Record<string, unknown> = {
        id: created.user!.id,
        email,
        full_name: typeof full_name === 'string' && full_name.trim() ? full_name.trim() : email.split('@')[0],
        role: role === 'admin' || role === 'editor' || role === 'viewer' ? role : 'viewer',
        permissions: permissions && typeof permissions === 'object' ? permissions : {},
      };
      const { error: upErr } = await service.from('profiles').upsert(row, { onConflict: 'id' });
      if (upErr) return json({ ok: false, error: upErr.message }, 500);
      return json({ ok: true, user_id: created.user!.id });
    }

    // UPDATE: role / permissions / full name / password reset
    if (req.method === 'POST' && action === 'update') {
      const { user_id, role, permissions, full_name, password } = body as Record<string, unknown>;
      if (typeof user_id !== 'string') return json({ ok: false, error: 'user_id required' }, 400);

      if (typeof password === 'string' && password.length > 0) {
        if (password.length < 6) {
          return json({ ok: false, error: 'Password must be at least 6 characters' }, 400);
        }
        const { error: pwErr } = await service.auth.admin.updateUserById(user_id, { password });
        if (pwErr) return json({ ok: false, error: pwErr.message }, 400);
      }

      const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (typeof full_name === 'string' && full_name.trim()) update.full_name = full_name.trim();
      if (role === 'admin' || role === 'editor' || role === 'viewer') update.role = role;
      if (permissions && typeof permissions === 'object') update.permissions = permissions;
      const { error: updErr } = await service.from('profiles').update(update).eq('id', user_id);
      if (updErr) return json({ ok: false, error: updErr.message }, 500);
      return json({ ok: true });
    }

    // DELETE: remove a dashboard user entirely
    if (req.method === 'POST' && action === 'delete') {
      const { user_id } = body as Record<string, unknown>;
      if (typeof user_id !== 'string') return json({ ok: false, error: 'user_id required' }, 400);
      const { error: delErr } = await service.auth.admin.deleteUser(user_id);
      if (delErr) return json({ ok: false, error: delErr.message }, 500);
      return json({ ok: true });
    }

    return json({ ok: false, error: 'Unknown action' }, 404);
  } catch (err) {
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Unexpected error' },
      500
    );
  }
});
