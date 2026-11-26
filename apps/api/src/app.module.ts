import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { AuthModule } from './auth/auth.module.js';
import { EventsModule } from './events/events.module.js';
import { HealthModule } from './health/health.module.js';
import { MeModule } from './me/me.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    PrismaModule,
    HealthModule,
    AuthModule,
    EventsModule,
    MeModule,
    AttendanceModule,
    AdminModule,
  ],
})
export class AppModule {}
