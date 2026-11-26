import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const expected = [
  { email: 'admin@medela.local', password: 'Admin123!', role: 'HRD_ADMIN' },
  {
    email: 'employee1@medela.local',
    password: 'Employee123!',
    role: 'EMPLOYEE',
  },
  {
    email: 'employee2@medela.local',
    password: 'Employee123!',
    role: 'EMPLOYEE',
  },
];

const rows = await prisma.employee.findMany({ orderBy: { email: 'asc' } });
for (const account of expected) {
  const row = rows.find((item) => item.email === account.email);
  if (!row) {
    throw new Error(`missing ${account.email}`);
  }
  const passwordOk = await bcrypt.compare(account.password, row.passwordHash);
  if (!passwordOk || row.role !== account.role || row.isActive !== true) {
    throw new Error(`invalid seed for ${account.email}`);
  }
  console.log(
    account.email,
    row.role,
    'password=ok',
    'isActive=',
    row.isActive,
  );
}

const attendanceCount = await prisma.attendance.count();
console.log('attendance rows=', attendanceCount);
await prisma.$disconnect();
