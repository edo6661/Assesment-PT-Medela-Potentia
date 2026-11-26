import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import bcrypt from 'bcrypt';
import {
  publicEmployeeSelect,
  type PublicEmployee,
} from '../common/utils/employee-response.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateEmployeeDto } from './dto/create-employee.dto.js';
import type { ListEmployeesQueryDto } from './dto/list-employees-query.dto.js';
import type { UpdateEmployeeDto } from './dto/update-employee.dto.js';

@Injectable()
export class EmployeesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListEmployeesQueryDto): Promise<PublicEmployee[]> {
    const where: Prisma.EmployeeWhereInput = {};

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query.position) {
      where.position = {
        contains: query.position,
        mode: 'insensitive',
      };
    }

    if (query.q) {
      where.OR = [
        { fullName: { contains: query.q, mode: 'insensitive' } },
        { email: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    return this.prisma.employee.findMany({
      where,
      select: publicEmployeeSelect,
      orderBy: [{ fullName: 'asc' }, { email: 'asc' }],
      take: 200,
    });
  }

  async create(dto: CreateEmployeeDto): Promise<PublicEmployee> {
    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      return await this.prisma.employee.create({
        data: {
          email: dto.email,
          passwordHash,
          fullName: dto.fullName,
          position: dto.position,
          phoneNumber: dto.phoneNumber,
          role: dto.role ?? Role.EMPLOYEE,
        },
        select: publicEmployeeSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already exists');
      }
      throw error;
    }
  }

  async update(
    id: string,
    dto: UpdateEmployeeDto,
  ): Promise<PublicEmployee> {
    await this.requireEmployee(id);

    const data: Prisma.EmployeeUpdateInput = {};

    if (dto.fullName !== undefined) {
      data.fullName = dto.fullName;
    }
    if (dto.position !== undefined) {
      data.position = dto.position;
    }
    if (dto.phoneNumber !== undefined) {
      data.phoneNumber = dto.phoneNumber;
    }
    if (dto.isActive !== undefined) {
      data.isActive = dto.isActive;
    }
    if (dto.password !== undefined) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    return this.prisma.employee.update({
      where: { id },
      data,
      select: publicEmployeeSelect,
    });
  }

  private async requireEmployee(id: string): Promise<void> {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }
  }
}
