import { Global, Module } from '@nestjs/common';
import { PrismaAuditService } from './prisma-audit.service.js';

@Global()
@Module({
  providers: [PrismaAuditService],
  exports: [PrismaAuditService],
})
export class PrismaAuditModule {}
