import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  toDateOnly,
  toJakartaDateString,
  toJakartaMonthStart,
} from '../common/utils/jakarta-time.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toAttendanceResponse } from './attendance.mapper.js';
import {
  AttendanceStatus,
  type AttendanceHistoryResponse,
  type AttendanceRecordResponse,
  type AttendanceTodayResponse,
} from './attendance.types.js';
import type { AttendanceHistoryQueryDto } from './dto/attendance-history-query.dto.js';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async checkIn(employeeId: string): Promise<AttendanceRecordResponse> {
    await this.assertActiveEmployee(employeeId);

    const today = toJakartaDateString();
    const date = toDateOnly(today);
    const existing = await this.prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date,
        },
      },
    });

    if (existing?.checkInTime) {
      throw new BadRequestException('Already checked in today');
    }

    const checkInTime = new Date();

    try {
      if (existing) {
        const result = await this.prisma.attendance.updateMany({
          where: {
            id: existing.id,
            checkInTime: null,
          },
          data: { checkInTime },
        });

        if (result.count === 0) {
          throw new BadRequestException('Already checked in today');
        }

        const updated = await this.prisma.attendance.findUniqueOrThrow({
          where: { id: existing.id },
        });
        return toAttendanceResponse(updated);
      }

      const created = await this.prisma.attendance.create({
        data: {
          employeeId,
          date,
          checkInTime,
        },
      });
      return toAttendanceResponse(created);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('Already checked in today');
      }
      throw error;
    }
  }

  async checkOut(employeeId: string): Promise<AttendanceRecordResponse> {
    await this.assertActiveEmployee(employeeId);

    const today = toJakartaDateString();
    const date = toDateOnly(today);
    const existing = await this.prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date,
        },
      },
    });

    if (!existing?.checkInTime) {
      throw new BadRequestException('Check-in required before check-out');
    }

    if (existing.checkOutTime) {
      throw new BadRequestException('Already checked out today');
    }

    const checkOutTime = new Date();
    const result = await this.prisma.attendance.updateMany({
      where: {
        id: existing.id,
        checkOutTime: null,
      },
      data: { checkOutTime },
    });

    if (result.count === 0) {
      throw new BadRequestException('Already checked out today');
    }

    const updated = await this.prisma.attendance.findUniqueOrThrow({
      where: { id: existing.id },
    });

    return toAttendanceResponse(updated);
  }

  async getToday(employeeId: string): Promise<AttendanceTodayResponse> {
    const today = toJakartaDateString();
    const attendance = await this.prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: toDateOnly(today),
        },
      },
    });

    if (!attendance) {
      return {
        date: today,
        checkInTime: null,
        checkOutTime: null,
        status: AttendanceStatus.NOT_STARTED,
        durationMinutes: null,
      };
    }

    return toAttendanceResponse(attendance);
  }

  async getHistory(
    employeeId: string,
    query: AttendanceHistoryQueryDto,
  ): Promise<AttendanceHistoryResponse> {
    const from = query.from ?? toJakartaMonthStart();
    const to = query.to ?? toJakartaDateString();

    if (from > to) {
      throw new BadRequestException('`from` must be on or before `to`');
    }

    const items = await this.prisma.attendance.findMany({
      where: {
        employeeId,
        date: {
          gte: toDateOnly(from),
          lte: toDateOnly(to),
        },
      },
      orderBy: { date: 'asc' },
    });

    return {
      from,
      to,
      items: items.map(toAttendanceResponse),
    };
  }

  private async assertActiveEmployee(employeeId: string): Promise<void> {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: { isActive: true },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (!employee.isActive) {
      throw new ForbiddenException('Account inactive');
    }
  }
}
