import type { Attendance } from '@prisma/client';
import { formatDateOnly } from '../common/utils/jakarta-time.js';
import {
  AttendanceStatus,
  type AttendanceRecordResponse,
} from './attendance.types.js';

export function toAttendanceResponse(
  attendance: Attendance,
): AttendanceRecordResponse {
  const checkInTime = attendance.checkInTime;
  const checkOutTime = attendance.checkOutTime;
  const completed = checkInTime !== null && checkOutTime !== null;

  return {
    id: attendance.id,
    date: formatDateOnly(attendance.date),
    checkInTime: checkInTime?.toISOString() ?? null,
    checkOutTime: checkOutTime?.toISOString() ?? null,
    status: completed
      ? AttendanceStatus.COMPLETED
      : AttendanceStatus.INCOMPLETE,
    durationMinutes: completed
      ? Math.floor((checkOutTime.getTime() - checkInTime.getTime()) / 60_000)
      : null,
  };
}
