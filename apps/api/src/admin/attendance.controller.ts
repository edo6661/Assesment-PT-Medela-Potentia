import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { AdminAttendanceService } from './attendance.service.js';
import { AdminAttendanceQueryDto } from './dto/admin-attendance-query.dto.js';

@Controller('api/v1/admin/attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.HRD_ADMIN)
export class AdminAttendanceController {
  constructor(
    private readonly adminAttendanceService: AdminAttendanceService,
  ) {}

  @Get()
  list(@Query() query: AdminAttendanceQueryDto) {
    return this.adminAttendanceService.list(query);
  }
}
