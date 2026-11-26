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

export type AdminAttendanceEmployee = {
  id: string;
  fullName: string;
  email: string;
  position: string;
};

export type AdminAttendanceItem = AttendanceRecord & {
  employee: AdminAttendanceEmployee;
};

export type AdminAttendanceResponse = {
  from: string;
  to: string;
  items: AdminAttendanceItem[];
};

export const ProfileEventType = {
  PROFILE_PHOTO_UPDATED: 'PROFILE_PHOTO_UPDATED',
  PROFILE_PHONE_UPDATED: 'PROFILE_PHONE_UPDATED',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
} as const;

export type ProfileEventType =
  (typeof ProfileEventType)[keyof typeof ProfileEventType];

export type ProfileEventMessage = {
  eventId: string;
  eventType: ProfileEventType;
  actorId: string;
  actorName: string;
  payload: Record<string, unknown>;
  timestamp: string;
};

export type ApiErrorBody = {
  statusCode: number;
  message: string | string[];
  error?: string;
};
