export const AttendanceStatus = {
  NOT_STARTED: 'NOT_STARTED',
  INCOMPLETE: 'INCOMPLETE',
  COMPLETED: 'COMPLETED',
} as const;

export type AttendanceStatus =
  (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export type AttendanceRecordResponse = {
  id: string;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: typeof AttendanceStatus.INCOMPLETE | typeof AttendanceStatus.COMPLETED;
  durationMinutes: number | null;
};

export type AttendanceTodayResponse =
  | AttendanceRecordResponse
  | {
      date: string;
      checkInTime: null;
      checkOutTime: null;
      status: typeof AttendanceStatus.NOT_STARTED;
      durationMinutes: null;
    };

export type AttendanceHistoryResponse = {
  from: string;
  to: string;
  items: AttendanceRecordResponse[];
};
