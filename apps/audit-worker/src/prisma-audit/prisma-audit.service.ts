import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/audit-client';

@Injectable()
export class PrismaAuditService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaAuditService.name);

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Connected to audit database');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
