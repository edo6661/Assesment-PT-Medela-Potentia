import { Module } from '@nestjs/common';
import { ConsumerModule } from './consumer/consumer.module.js';
import { PrismaAuditModule } from './prisma-audit/prisma-audit.module.js';

@Module({
  imports: [PrismaAuditModule, ConsumerModule],
})
export class AppModule {}
