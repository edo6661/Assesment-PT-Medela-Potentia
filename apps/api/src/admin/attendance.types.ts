import type { AttendanceRecordResponse } from '../attendance/attendance.types.js';

export type AdminAttendanceEmployee = {
  id: string;
  fullName: string;
  email: string;
  position: string;
};

export type AdminAttendanceItem = AttendanceRecordResponse & {
  employee: AdminAttendanceEmployee;
};

export type AdminAttendanceResponse = {
  from: string;
  to: string;
  items: AdminAttendanceItem[];
};
