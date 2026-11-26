import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import amqp, { type Channel, type ChannelModel } from 'amqplib';
import type { ProfileEventMessage } from './profile-event.js';

@Injectable()
export class ProfileEventsPublisher implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ProfileEventsPublisher.name);
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;
  private readonly queueName =
    process.env.RABBITMQ_QUEUE ?? 'audit.profile_events';

  async onModuleInit(): Promise<void> {
    const url = process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672';
    this.connection = await amqp.connect(url);
    this.channel = await this.connection.createChannel();
    await this.channel.assertQueue(this.queueName, { durable: true });
    this.logger.log(`Connected to RabbitMQ queue ${this.queueName}`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.channel?.close().catch(() => undefined);
    await this.connection?.close().catch(() => undefined);
    this.channel = null;
    this.connection = null;
  }

  async publish(message: ProfileEventMessage): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel is not ready');
    }

    const published = this.channel.sendToQueue(
      this.queueName,
      Buffer.from(JSON.stringify(message)),
      {
        persistent: true,
        contentType: 'application/json',
        messageId: message.eventId,
      },
    );

    if (!published) {
      throw new Error('Failed to publish profile event to RabbitMQ');
    }
  }
}
