import { AttendanceStatus, type AttendanceStatus as AttendanceStatusType } from '@/shared/api/types';
import { formatDurationMinutes } from '@/shared/lib/datetime';

export function attendanceStatusLabel(
  status: AttendanceStatusType,
  durationMinutes?: number | null,
): string {
  if (status === AttendanceStatus.NOT_STARTED) {
    return 'Belum absen';
  }

  if (status === AttendanceStatus.INCOMPLETE) {
    return 'Belum pulang';
  }

  return `Selesai · ${formatDurationMinutes(durationMinutes)}`;
}
