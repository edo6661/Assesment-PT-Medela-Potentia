import { apiRequest } from '@/shared/api/client';
import type { EmployeeProfile, Role } from '@/shared/api/types';

export type ListEmployeesQuery = {
  q?: string;
  position?: string;
  isActive?: boolean;
};

export type CreateEmployeePayload = {
  email: string;
  password: string;
  fullName: string;
  position: string;
  phoneNumber: string;
  role?: Role;
};

export type UpdateEmployeePayload = {
  fullName?: string;
  position?: string;
  phoneNumber?: string;
  isActive?: boolean;
  password?: string;
};

function toSearchParams(query: ListEmployeesQuery): string {
  const params = new URLSearchParams();

  if (query.q) {
    params.set('q', query.q);
  }
  if (query.position) {
    params.set('position', query.position);
  }
  if (query.isActive !== undefined) {
    params.set('isActive', String(query.isActive));
  }

  return params.toString();
}

export function listEmployees(
  query: ListEmployeesQuery = {},
): Promise<EmployeeProfile[]> {
  const search = toSearchParams(query);
  const path = search
    ? `/api/v1/admin/employees?${search}`
    : '/api/v1/admin/employees';

  return apiRequest<EmployeeProfile[]>(path);
}

export function createEmployee(
  payload: CreateEmployeePayload,
): Promise<EmployeeProfile> {
  return apiRequest<EmployeeProfile>('/api/v1/admin/employees', {
    method: 'POST',
    body: payload,
  });
}

export function updateEmployee(
  id: string,
  payload: UpdateEmployeePayload,
): Promise<EmployeeProfile> {
  return apiRequest<EmployeeProfile>(`/api/v1/admin/employees/${id}`, {
    method: 'PUT',
    body: payload,
  });
}
