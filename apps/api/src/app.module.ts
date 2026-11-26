import { Module } from '@nestjs/common';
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
  ],
})
export class AppModule {}
