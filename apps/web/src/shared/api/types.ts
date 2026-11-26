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

export type ApiErrorBody = {
  statusCode: number;
  message: string | string[];
  error?: string;
};
