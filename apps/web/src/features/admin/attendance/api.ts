import { apiRequest } from '@/shared/api/client';
import type { AdminAttendanceResponse } from '@/shared/api/types';

export type AdminAttendanceQuery = {
  from?: string;
  to?: string;
  q?: string;
  position?: string;
};

export function listAdminAttendance(
  query: AdminAttendanceQuery = {},
): Promise<AdminAttendanceResponse> {
  const params = new URLSearchParams();

  if (query.from) {
    params.set('from', query.from);
  }
  if (query.to) {
    params.set('to', query.to);
  }
  if (query.q) {
    params.set('q', query.q);
  }
  if (query.position) {
    params.set('position', query.position);
  }

  const search = params.toString();
  const path = search
    ? `/api/v1/admin/attendance?${search}`
    : '/api/v1/admin/attendance';

  return apiRequest<AdminAttendanceResponse>(path);
}
