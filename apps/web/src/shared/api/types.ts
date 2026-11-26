export type Role = 'EMPLOYEE' | 'HRD_ADMIN';

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  position: string | null;
  phoneNumber: string | null;
  photoUrl: string | null;
};

export type LoginResponse = {
  accessToken: string;
  user: AuthUser;
};

export type EmployeeProfile = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  position: string;
  phoneNumber: string;
  photoUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export const AttendanceStatus = {
  NOT_STARTED: 'NOT_STARTED',
  INCOMPLETE: 'INCOMPLETE',
  COMPLETED: 'COMPLETED',
} as const;

export type AttendanceStatus =
  (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export type AttendanceRecord = {
  id: string;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: typeof AttendanceStatus.INCOMPLETE | typeof AttendanceStatus.COMPLETED;
  durationMinutes: number | null;
};

export type AttendanceToday =
  | AttendanceRecord
  | {
      date: string;
      checkInTime: null;
      checkOutTime: null;
      status: typeof AttendanceStatus.NOT_STARTED;
      durationMinutes: null;
    };

export type AttendanceHistory = {
  from: string;
  to: string;
  items: AttendanceRecord[];
};

export type ApiErrorBody = {
  statusCode: number;
  message: string | string[];
  error?: string;
};
