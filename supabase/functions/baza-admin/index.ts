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

function str(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t ? t.slice(0, max) : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const projectUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) return json({ ok: false, error: 'Missing access token' }, 401);
    const userClient = createClient(projectUrl, anonKey);
    const { data: userData, error: userErr } = await userClient.auth.getUser(authHeader.slice(7));
    if (userErr || !userData.user) return json({ ok: false, error: 'Invalid session' }, 401);

    const service = createClient(projectUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: profile } = await service
      .from('profiles')
      .select('role')
      .eq('id', userData.user.id)
      .maybeSingle();
    if (!profile || profile.role !== 'admin') {
      return json({ ok: false, error: 'Only administrators can manage BazaAgronome accounts' }, 403);
    }

    const action = new URL(req.url).pathname.split('/').pop();
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

    if (action === 'create-agronomist') {
      const email = str(body.email, 200)?.toLowerCase();
      const password = typeof body.password === 'string' ? body.password : '';
      const fullName = str(body.full_name, 120);
      if (!email || !fullName || password.length < 8) {
        return json({ ok: false, error: 'Name, email and a password of at least 8 characters are required' }, 400);
      }
      const { data: created, error: createErr } = await service.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          preferred_language: str(body.preferred_language, 2) ?? 'en',
        },
        app_metadata: { account_type: 'agronomist' },
      });
      if (createErr || !created.user) {
        return json({ ok: false, error: createErr?.message ?? 'Could not create account' }, 400);
      }
      const id = created.user.id;
      const location = str(body.location, 120);
      const avatar = str(body.avatar_url, 500);

      const { error: accErr } = await service.from('baza_accounts').upsert({
        id,
        account_type: 'agronomist',
        email,
        full_name: fullName,
        phone: str(body.phone, 40),
        location,
        avatar_url: avatar,
      }, { onConflict: 'id' });

      const exp = Number(body.experience_years);
      const irCount = Number(body.initial_rating_count);
      const irAvg = Number(body.initial_rating);
      const hasInitial = Number.isFinite(irAvg) && irAvg >= 1 && irAvg <= 5;
      const initialCount = hasInitial && Number.isFinite(irCount) ? Math.min(500, Math.max(1, Math.round(irCount))) : 0;
      const rank = hasInitial
        ? Math.round(((irAvg * initialCount + 3.5 * 3) / (initialCount + 3)) * 1000) / 1000
        : 3.5;      const { error: profErr } = accErr
        ? { error: accErr }
        : await service.from('agronomist_profiles').insert({
            id,
            full_name: fullName,
            avatar_url: avatar,
            title: str(body.title, 120),
            qualifications: str(body.qualifications, 1000),
            experience_years: Number.isFinite(exp) ? Math.min(60, Math.max(0, Math.round(exp))) : 0,
            specialization: str(body.specialization, 120) ?? 'General Agronomy',
            location,
            bio: str(body.bio, 2000),
            languages: Array.isArray(body.languages)
              ? body.languages.filter((l) => typeof l === 'string').slice(0, 6)
              : [],
            is_verified: body.is_verified === true,
            is_active: true,
            rating_avg: hasInitial ? Math.round(irAvg * 100) / 100 : 0,
            rating_count: initialCount,
            rank_score: rank,
          });

      if (profErr) {
        await service.auth.admin.deleteUser(id);
        return json({ ok: false, error: profErr.message }, 500);
      }
      return json({ ok: true, user_id: id });
    }

    if (action === 'reset-password' || action === 'delete-account') {
      const userId = str(body.user_id, 64);
      if (!userId) return json({ ok: false, error: 'user_id required' }, 400);
      const { data: acct } = await service.from('baza_accounts').select('id').eq('id', userId).maybeSingle();
      if (!acct) return json({ ok: false, error: 'Not a BazaAgronome account' }, 404);

      if (action === 'reset-password') {
        const password = typeof body.password === 'string' ? body.password : '';
        if (password.length < 8) return json({ ok: false, error: 'Password must be at least 8 characters' }, 400);
        const { error } = await service.auth.admin.updateUserById(userId, { password });
        if (error) return json({ ok: false, error: error.message }, 400);
        return json({ ok: true });
      }

      const { data: convs } = await service
        .from('baza_conversations')
        .select('id')
        .or(`farmer_id.eq.${userId},agronomist_id.eq.${userId}`);
      for (const c of convs ?? []) {
        const { data: files } = await service.storage.from('baza-media').list(c.id, { limit: 1000 });
        if (files?.length) {
          await service.storage.from('baza-media').remove(files.map((f) => `${c.id}/${f.name}`));
        }
      }
      const { error } = await service.auth.admin.deleteUser(userId);
      if (error) return json({ ok: false, error: error.message }, 500);
      return json({ ok: true });
    }

    return json({ ok: false, error: 'Unknown action' }, 404);
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : 'Unexpected error' }, 500);
  }
});
