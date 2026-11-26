import type { Role } from '@/shared/api/types';

export function homePathForRole(role: Role): string {
  return role === 'HRD_ADMIN' ? '/admin' : '/portal';
}
