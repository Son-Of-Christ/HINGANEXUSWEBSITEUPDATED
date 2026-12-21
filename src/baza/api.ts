import { supabase } from '@/lib/supabase';
import type {
  AgronomistProfile,
  BazaAccount,
  BazaConversation,
  BazaMessage,
  ConversationItem,
  MessageKind,
} from '@/baza/types';

export const MAX_MEDIA_BYTES = 8 * 1024 * 1024;

export async function fetchAgronomists(limit?: number): Promise<AgronomistProfile[]> {
  let q = supabase
    .from('agronomist_profiles')
    .select('*')
    .eq('is_verified', true)
    .eq('is_active', true)
    .order('rank_score', { ascending: false })
    .order('rating_count', { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as AgronomistProfile[];
}

export async function startConversation(farmerId: string, agronomistId: string): Promise<string> {
  const { data: existing, error: findErr } = await supabase
    .from('baza_conversations')
    .select('id')
    .eq('farmer_id', farmerId)
    .eq('agronomist_id', agronomistId)
    .maybeSingle();
  if (findErr) throw findErr;
  if (existing) return existing.id as string;
  const { data, error } = await supabase
    .from('baza_conversations')
    .insert({ agronomist_id: agronomistId })
    .select('id')
    .single();
  if (error) throw error;
  return data.id as string;
}

/** Loads my conversations and the counterpart's name/photo for each one. */
export async function fetchConversationItems(me: BazaAccount): Promise<ConversationItem[]> {
  const isFarmer = me.account_type === 'farmer';
  const { data, error } = await supabase
    .from('baza_conversations')
    .select('*')
    .eq(isFarmer ? 'farmer_id' : 'agronomist_id', me.id)
    .order('last_message_at', { ascending: false });
  if (error) throw error;
  const convs = (data ?? []) as BazaConversation[];
  if (convs.length === 0) return [];

  const otherIds = [...new Set(convs.map((c) => (isFarmer ? c.agronomist_id : c.farmer_id)))];
  const people = new Map<string, { name: string; avatar: string | null; subtitle: string | null }>();
  if (isFarmer) {
    const { data: agros } = await supabase
      .from('agronomist_profiles')
      .select('id, full_name, avatar_url, specialization')
      .in('id', otherIds);
    for (const a of agros ?? [])
      people.set(a.id, { name: a.full_name, avatar: a.avatar_url, subtitle: a.specialization });
  } else {
    const { data: farmers } = await supabase
      .from('baza_accounts')
      .select('id, full_name, avatar_url, location')
      .in('id', otherIds);
    for (const f of farmers ?? [])
      people.set(f.id, { name: f.full_name, avatar: f.avatar_url, subtitle: f.location });
  }

  return convs.map((c) => {
    const p = people.get(isFarmer ? c.agronomist_id : c.farmer_id);
    return {
      conversation: c,
      name: p?.name ?? '—',
      avatar: p?.avatar ?? null,
      subtitle: p?.subtitle ?? null,
      unread: isFarmer ? c.farmer_unread : c.agronomist_unread,
    };
  });
}

export async function fetchMessages(conversationId: string): Promise<BazaMessage[]> {
  const { data, error } = await supabase
    .from('baza_messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(1000);
  if (error) throw error;
  return (data ?? []) as BazaMessage[];
}

export async function sendTextMessage(conversationId: string, body: string): Promise<BazaMessage> {
  const { data, error } = await supabase
    .from('baza_messages')
    .insert({ conversation_id: conversationId, kind: 'text', body })
    .select('*')
    .single();
  if (error) throw error;
  return data as BazaMessage;
}

function extensionFor(mime: string, fallbackName?: string): string {
  const map: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'audio/webm': 'webm',
    'audio/ogg': 'ogg',
    'audio/mp4': 'm4a',
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'audio/aac': 'aac',
  };
  return map[mime] ?? fallbackName?.split('.').pop() ?? 'bin';
}

export async function sendMediaMessage(
  conversationId: string,
  blob: Blob,
  kind: Exclude<MessageKind, 'text'>,
  duration?: number,
  fileName?: string
): Promise<BazaMessage> {
  if (blob.size > MAX_MEDIA_BYTES) throw new Error('FILE_TOO_LARGE');
  const mime = blob.type.split(';')[0] || (kind === 'voice' ? 'audio/webm' : 'image/jpeg');
  const path = `${conversationId}/${crypto.randomUUID()}.${extensionFor(mime, fileName)}`;
  const { error: upErr } = await supabase.storage
    .from('baza-media')
    .upload(path, blob, { contentType: mime, upsert: false });
  if (upErr) throw upErr;
  const { data, error } = await supabase
    .from('baza_messages')
    .insert({
      conversation_id: conversationId,
      kind,
      media_path: path,
      media_duration: duration ? Math.min(900, Math.round(duration)) : null,
    })
    .select('*')
    .single();
  if (error) {
    await supabase.storage.from('baza-media').remove([path]);
    throw error;
  }
  return data as BazaMessage;
}

export async function markConversationRead(conversationId: string): Promise<void> {
  await supabase.rpc('baza_mark_read', { p_conv: conversationId });
}

export async function signMediaPaths(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const { data, error } = await supabase.storage.from('baza-media').createSignedUrls(paths, 3600);
  if (error) throw error;
  const out: Record<string, string> = {};
  for (const item of data ?? []) if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
  return out;
}

export async function submitReview(agronomistId: string, rating: number, comment: string) {
  const payload = { rating, comment: comment.trim() || null };
  const { error } = await supabase.from('baza_reviews').insert({ agronomist_id: agronomistId, ...payload });
  if (error && error.code === '23505') {
    const { data: auth } = await supabase.auth.getUser();
    const { error: updErr } = await supabase
      .from('baza_reviews')
      .update(payload)
      .eq('agronomist_id', agronomistId)
      .eq('farmer_id', auth.user?.id ?? '');
    if (updErr) throw updErr;
    return;
  }
  if (error) throw error;
}

/** Agronomists who have at least one conversation with this farmer and are unrated by them. */
export async function fetchUnratedAgronomists(
  farmerId: string
): Promise<{ id: string; full_name: string; avatar_url: string | null }[]> {
  const [convs, reviews] = await Promise.all([
    supabase.from('baza_conversations').select('agronomist_id').eq('farmer_id', farmerId),
    supabase.from('baza_reviews').select('agronomist_id').eq('farmer_id', farmerId),
  ]);
  if (convs.error) throw convs.error;
  if (reviews.error) throw reviews.error;
  const rated = new Set((reviews.data ?? []).map((r) => r.agronomist_id));
  const ids = (convs.data ?? []).map((c) => c.agronomist_id).filter((id) => !rated.has(id));
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from('agronomist_profiles')
    .select('id, full_name, avatar_url')
    .in('id', ids);
  if (error) throw error;
  return data ?? [];
}

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image');
  if (file.size > 3 * 1024 * 1024) throw new Error('Image must be smaller than 3 MB');
  const path = `${userId}/${Date.now()}.${extensionFor(file.type, file.name)}`;
  const { error } = await supabase.storage
    .from('baza-avatars')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return supabase.storage.from('baza-avatars').getPublicUrl(path).data.publicUrl;
}
