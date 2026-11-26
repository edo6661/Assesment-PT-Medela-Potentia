import { Injectable, NotFoundException } from '@nestjs/common';
import {
  publicEmployeeSelect,
  type PublicEmployee,
} from '../common/utils/employee-response.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(employeeId: string): Promise<PublicEmployee> {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: publicEmployeeSelect,
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }
}
