import { apiRequest } from '@/shared/api/client';
import type { EmployeeProfile } from '@/shared/api/types';

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

export function getMyProfile(): Promise<EmployeeProfile> {
  return apiRequest<EmployeeProfile>('/api/v1/me');
}

export function updateMyProfile(formData: FormData): Promise<EmployeeProfile> {
  return apiRequest<EmployeeProfile>('/api/v1/me/profile', {
    method: 'PATCH',
    body: formData,
  });
}

export function changeMyPassword(
  payload: ChangePasswordPayload,
): Promise<{ success: true }> {
  return apiRequest<{ success: true }>('/api/v1/me/password', {
    method: 'PATCH',
    body: payload,
  });
}
