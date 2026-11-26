import type { Employee, Prisma } from '@prisma/client';

export const publicEmployeeSelect = {
  id: true,
  email: true,
  fullName: true,
  position: true,
  phoneNumber: true,
  photoUrl: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.EmployeeSelect;

export type PublicEmployee = Prisma.EmployeeGetPayload<{
  select: typeof publicEmployeeSelect;
}>;

export type LoginUser = {
  id: string;
  email: string;
  fullName: string;
  role: Employee['role'];
  position: string;
  phoneNumber: string;
  photoUrl: string | null;
};

export type LoginResponse = {
  accessToken: string;
  user: LoginUser;
};

export function toLoginUser(employee: Employee): LoginUser {
  return {
    id: employee.id,
    email: employee.email,
    fullName: employee.fullName,
    role: employee.role,
    position: employee.position,
    phoneNumber: employee.phoneNumber,
    photoUrl: employee.photoUrl,
  };
}
