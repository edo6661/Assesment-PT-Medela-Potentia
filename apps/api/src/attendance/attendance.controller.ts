import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { AuthUser } from '../common/types/auth-user.js';
import { AttendanceService } from './attendance.service.js';
import { AttendanceHistoryQueryDto } from './dto/attendance-history-query.dto.js';

@Controller('api/v1/attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.EMPLOYEE, Role.HRD_ADMIN)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('check-in')
  checkIn(@CurrentUser() user: AuthUser) {
    return this.attendanceService.checkIn(user.id);
  }

  @Post('check-out')
  @HttpCode(HttpStatus.OK)
  checkOut(@CurrentUser() user: AuthUser) {
    return this.attendanceService.checkOut(user.id);
  }

  @Get('today')
  getToday(@CurrentUser() user: AuthUser) {
    return this.attendanceService.getToday(user.id);
  }

  @Get('history')
  getHistory(
    @CurrentUser() user: AuthUser,
    @Query() query: AttendanceHistoryQueryDto,
  ) {
    return this.attendanceService.getHistory(user.id, query);
  }
}
