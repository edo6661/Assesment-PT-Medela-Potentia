import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { toAttendanceResponse } from '../attendance/attendance.mapper.js';
import {
  toDateOnly,
  toJakartaDateString,
} from '../common/utils/jakarta-time.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminAttendanceQueryDto } from './dto/admin-attendance-query.dto.js';
import type { AdminAttendanceResponse } from './attendance.types.js';

@Injectable()
export class AdminAttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminAttendanceQueryDto): Promise<AdminAttendanceResponse> {
    const { from, to } = this.resolveDateRange(query);

    if (from > to) {
      throw new BadRequestException('`from` must be on or before `to`');
    }

    const employeeWhere: Prisma.EmployeeWhereInput = {};

    if (query.position) {
      employeeWhere.position = {
        contains: query.position,
        mode: 'insensitive',
      };
    }

    if (query.q) {
      employeeWhere.OR = [
        { fullName: { contains: query.q, mode: 'insensitive' } },
        { email: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    const items = await this.prisma.attendance.findMany({
      where: {
        date: {
          gte: toDateOnly(from),
          lte: toDateOnly(to),
        },
        ...(Object.keys(employeeWhere).length > 0
          ? { employee: employeeWhere }
          : {}),
      },
      include: {
        employee: {
          select: {
            id: true,
            fullName: true,
            email: true,
            position: true,
          },
        },
      },
      orderBy: [{ date: 'asc' }, { employee: { fullName: 'asc' } }],
      take: 200,
    });

    return {
      from,
      to,
      items: items.map((row) => ({
        ...toAttendanceResponse(row),
        employee: row.employee,
      })),
    };
  }

  private resolveDateRange(query: AdminAttendanceQueryDto): {
    from: string;
    to: string;
  } {
    if (!query.from && !query.to) {
      const single = query.date ?? toJakartaDateString();
      return { from: single, to: single };
    }

    const from = query.from ?? query.to!;
    const to = query.to ?? query.from!;
    return { from, to };
  }
}
