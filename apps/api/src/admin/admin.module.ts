import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AdminAttendanceController } from './attendance.controller.js';
import { AdminAttendanceService } from './attendance.service.js';
import { EmployeesController } from './employees.controller.js';
import { EmployeesService } from './employees.service.js';

@Module({
  imports: [AuthModule],
  controllers: [EmployeesController, AdminAttendanceController],
  providers: [EmployeesService, AdminAttendanceService],
})
export class AdminModule {}
