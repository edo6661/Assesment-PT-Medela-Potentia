import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

function loadRootEnv(): void {
  const candidates = [
    resolve(process.cwd(), '.env'),
    resolve(process.cwd(), '../../.env'),
  ];

  for (const filePath of candidates) {
    if (existsSync(filePath)) {
      process.loadEnvFile(filePath);
      return;
    }
  }
}

loadRootEnv();

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const employeePasswordHash = await bcrypt.hash('Employee123!', 10);

  const admin = await prisma.employee.upsert({
    where: { email: 'admin@medela.local' },
    update: {
      passwordHash: adminPasswordHash,
      fullName: 'HRD Admin',
      position: 'HRD Manager',
      phoneNumber: '081100000001',
      role: Role.HRD_ADMIN,
      isActive: true,
    },
    create: {
      email: 'admin@medela.local',
      passwordHash: adminPasswordHash,
      fullName: 'HRD Admin',
      position: 'HRD Manager',
      phoneNumber: '081100000001',
      role: Role.HRD_ADMIN,
      isActive: true,
    },
  });

  const employee1 = await prisma.employee.upsert({
    where: { email: 'employee1@medela.local' },
    update: {
      passwordHash: employeePasswordHash,
      fullName: 'Budi Santoso',
      position: 'Software Engineer',
      phoneNumber: '081100000002',
      role: Role.EMPLOYEE,
      isActive: true,
    },
    create: {
      email: 'employee1@medela.local',
      passwordHash: employeePasswordHash,
      fullName: 'Budi Santoso',
      position: 'Software Engineer',
      phoneNumber: '081100000002',
      role: Role.EMPLOYEE,
      isActive: true,
    },
  });

  const employee2 = await prisma.employee.upsert({
    where: { email: 'employee2@medela.local' },
    update: {
      passwordHash: employeePasswordHash,
      fullName: 'Siti Aminah',
      position: 'Product Designer',
      phoneNumber: '081100000003',
      role: Role.EMPLOYEE,
      isActive: true,
    },
    create: {
      email: 'employee2@medela.local',
      passwordHash: employeePasswordHash,
      fullName: 'Siti Aminah',
      position: 'Product Designer',
      phoneNumber: '081100000003',
      role: Role.EMPLOYEE,
      isActive: true,
    },
  });

  const sampleDate = new Date('2026-11-25');
  const checkInTime = new Date('2026-11-25T01:05:00.000Z');
  const checkOutTime = new Date('2026-11-25T10:02:00.000Z');

  await prisma.attendance.upsert({
    where: {
      employeeId_date: {
        employeeId: employee1.id,
        date: sampleDate,
      },
    },
    update: {
      checkInTime,
      checkOutTime,
    },
    create: {
      employeeId: employee1.id,
      date: sampleDate,
      checkInTime,
      checkOutTime,
    },
  });

  await prisma.attendance.upsert({
    where: {
      employeeId_date: {
        employeeId: employee2.id,
        date: sampleDate,
      },
    },
    update: {
      checkInTime,
      checkOutTime: null,
    },
    create: {
      employeeId: employee2.id,
      date: sampleDate,
      checkInTime,
      checkOutTime: null,
    },
  });

  console.log('Seed completed:', {
    admin: admin.email,
    employee1: employee1.email,
    employee2: employee2.email,
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
