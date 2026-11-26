import { apiRequest } from '@/shared/api/client';
import type { AttendanceHistory, AttendanceRecord, AttendanceToday } from '@/shared/api/types';

export type AttendanceHistoryQuery = {
  from?: string;
  to?: string;
};

export function getAttendanceToday(): Promise<AttendanceToday> {
  return apiRequest<AttendanceToday>('/api/v1/attendance/today');
}

export function checkInAttendance(): Promise<AttendanceRecord> {
  return apiRequest<AttendanceRecord>('/api/v1/attendance/check-in', {
    method: 'POST',
  });
}

export function checkOutAttendance(): Promise<AttendanceRecord> {
  return apiRequest<AttendanceRecord>('/api/v1/attendance/check-out', {
    method: 'POST',
  });
}

export function getAttendanceHistory(
  query: AttendanceHistoryQuery = {},
): Promise<AttendanceHistory> {
  const params = new URLSearchParams();

  if (query.from) {
    params.set('from', query.from);
  }

  if (query.to) {
    params.set('to', query.to);
  }

  const search = params.toString();
  const path = search
    ? `/api/v1/attendance/history?${search}`
    : '/api/v1/attendance/history';

  return apiRequest<AttendanceHistory>(path);
}
