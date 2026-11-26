import { apiRequest } from '@/shared/api/client';
import type { LoginResponse } from '@/shared/api/types';

export type LoginPayload = {
  email: string;
  password: string;
};

export function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}
