import type { Profile } from '@/lib/types';

export type Permission =
  | 'view_partnerships'
  | 'reply_email'
  | 'view_messages'
  | 'add_content'
  | 'edit_content'
  | 'delete_content';

/** Admins can do everything; other roles check their permissions map. */
export function hasPermission(
  profile: Profile | null,
  permission: Permission
): boolean {
  if (!profile) return false;
  if (profile.role === 'admin') return true;
  return profile.permissions?.[permission] === true;
}
