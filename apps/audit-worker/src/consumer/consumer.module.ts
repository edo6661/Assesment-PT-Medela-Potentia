import { Module } from '@nestjs/common';
import { ProfileEventsConsumer } from './profile-events.consumer.js';

@Module({
  providers: [ProfileEventsConsumer],
})
export class ConsumerModule {}
