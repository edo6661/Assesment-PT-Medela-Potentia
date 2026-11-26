import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma } from '@prisma/audit-client';
import amqp, {
  type Channel,
  type ChannelModel,
  type ConsumeMessage,
} from 'amqplib';
import { PrismaAuditService } from '../prisma-audit/prisma-audit.service.js';
import { InvalidProfileEventError } from './invalid-profile-event.error.js';
import {
  parseProfileEventMessage,
  readProfileEventId,
} from './parse-profile-event-message.js';
import type { ProfileEventMessage } from './profile-event.js';

const PREFETCH_COUNT = 10;
const REQUEUE_DELAY_MS = 1_000;

@Injectable()
export class ProfileEventsConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ProfileEventsConsumer.name);
  private readonly queueName =
    process.env.RABBITMQ_QUEUE ?? 'audit.profile_events';
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;
  private shuttingDown = false;

  constructor(private readonly prisma: PrismaAuditService) {}

  async onModuleInit(): Promise<void> {
    const url = process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672';
    this.connection = await amqp.connect(url);
    this.connection.on('error', (error: Error) => {
      this.logger.error(`RabbitMQ connection error: ${error.message}`);
    });
    this.connection.on('close', () => {
      if (this.shuttingDown) {
        return;
      }
      this.logger.error('RabbitMQ connection closed');
      process.exit(1);
    });

    this.channel = await this.connection.createChannel();
    await this.channel.assertQueue(this.queueName, { durable: true });
    await this.channel.prefetch(PREFETCH_COUNT);
    await this.channel.consume(
      this.queueName,
      (delivery) => {
        if (!delivery) {
          return;
        }
        void this.handleDelivery(delivery).catch((error: unknown) => {
          const detail = errorMessage(error);
          this.logger.error(`Failed profile event handler: ${detail}`);
        });
      },
      { noAck: false },
    );

    this.logger.log(
      `Consuming durable queue ${this.queueName} with prefetch ${PREFETCH_COUNT}`,
    );
  }

  async onModuleDestroy(): Promise<void> {
    this.shuttingDown = true;
    await this.channel?.close().catch(() => undefined);
    await this.connection?.close().catch(() => undefined);
    this.channel = null;
    this.connection = null;
  }

  private async handleDelivery(delivery: ConsumeMessage): Promise<void> {
    const raw = delivery.content.toString('utf8');

    try {
      const message = parseProfileEventMessage(raw);
      this.logger.log(
        `Received profile event ${message.eventId} (${message.eventType})`,
      );
      const outcome = await this.persist(message);
      if (outcome === 'inserted') {
        this.logger.log(
          `Success profile event ${message.eventId} (${message.eventType})`,
        );
      } else {
        this.logger.log(`Skipped duplicate profile event ${message.eventId}`);
      }
      this.channel?.ack(delivery);
    } catch (error) {
      const eventId = readProfileEventId(raw);
      this.logger.error(
        `Failed profile event ${eventId}: ${errorMessage(error)}`,
      );
      if (!this.channel) {
        return;
      }
      if (shouldRequeue(error)) {
        await delay(REQUEUE_DELAY_MS);
        this.channel.nack(delivery, false, true);
        return;
      }
      this.channel.nack(delivery, false, false);
    }
  }

  private async persist(
    message: ProfileEventMessage,
  ): Promise<'inserted' | 'duplicate'> {
    const timestamp = new Date(message.timestamp);
    if (Number.isNaN(timestamp.getTime())) {
      throw new InvalidProfileEventError('Profile event timestamp is invalid');
    }

    try {
      await this.prisma.auditLog.create({
        data: {
          eventId: message.eventId,
          eventType: message.eventType,
          actorId: message.actorId,
          actorName: message.actorName,
          payload: { ...message.payload },
          timestamp,
        },
      });
      return 'inserted';
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return 'duplicate';
      }
      throw error;
    }
  }
}

function shouldRequeue(error: unknown): boolean {
  if (error instanceof InvalidProfileEventError) {
    return false;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return false;
  }
  if (error instanceof Prisma.PrismaClientValidationError) {
    return false;
  }
  return true;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
