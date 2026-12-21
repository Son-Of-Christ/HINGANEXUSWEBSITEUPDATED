import { supabase } from '@/lib/supabase';

export type UploadBucket =
  | 'website-assets'
  | 'testimonials'
  | 'news-images'
  | 'partnership-documents'
  | 'company-logo'
  | 'career-cvs';

/** Uploads a file to a storage bucket and returns its public/CDN URL or stored path. */
export async function uploadFile(
  bucket: UploadBucket,
  file: File,
  folder?: string
): Promise<{ path: string; url: string | null }> {
  const ext = file.name.split('.').pop() ?? 'bin';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = folder ? `${folder}/${safeName}` : safeName;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { cacheControl: '3600', upsert: false });
  if (error) throw error;

  let url: string | null = null;
  if (bucket === 'partnership-documents' || bucket === 'career-cvs') {
    // Private buckets: store the path; admins read via signed URLs.
    url = null;
  } else {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    // Buckets are private; content is reachable through the storage CDN for
    // sessions whose policies allow read. Store both path and URL.
    url = data?.publicUrl ?? null;
  }
  return { path, url };
}

/** Creates a short-lived signed URL for a private document (admin use). */
export async function getSignedUrl(
  bucket: UploadBucket,
  path: string,
  expiresInSeconds = 300
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);
  if (error || !data) throw error ?? new Error('Could not create download link');
  return data.signedUrl;
}

/** Extracts the storage path from a Supabase public/CDN URL, or null if external. */
function storagePathFromUrl(url: string): { bucket: string; path: string } | null {
  try {
    const parsed = new URL(url);
    const match = parsed.pathname.match(/^\/storage\/v1\/object\/(?:public|authenticated)\/([^/]+)\/(.+)$/);
    if (!match) return null;
    return { bucket: decodeURIComponent(match[1]), path: decodeURIComponent(match[2]) };
  } catch {
    return null;
  }
}

/**
 * Deletes a stored image/video from its bucket when the row or field that used
 * it is removed. External URLs (e.g. YouTube links) are ignored. Best-effort:
 * a failed cleanup never blocks the caller — orphans are harmless.
 */
export async function deleteStoredFile(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const target = storagePathFromUrl(url);
  if (!target) return;
  await supabase.storage.from(target.bucket).remove([target.path]);
}

/**
 * Queues an email through the email pipeline (pg_cron -> edge function ->
 * Apps Script relay -> Gmail). Fire-and-forget: failures surface in the
 * email_queue table, never block the caller.
 */
export async function queueEmail(
  emailType: string,
  subject: string,
  payload: Record<string, unknown>
): Promise<void> {
  await supabase.from('email_queue').insert({ email_type: emailType, subject, payload });
}

/** Logs an administrative action for the audit trail. Best-effort: never throws. */
export async function logActivity(
  action: string,
  entity: string,
  entityId: string | null,
  details: Record<string, unknown> = {}
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  await supabase.from('admin_activity_logs').insert({
    user_id: user?.id ?? null,
    user_email: user?.email ?? null,
    action,
    entity,
    entity_id: entityId,
    details,
  });
}
