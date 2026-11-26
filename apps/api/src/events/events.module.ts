import { Module } from '@nestjs/common';
import { ProfileEventsPublisher } from './profile-events.publisher.js';
import { ProfileEventsService } from './profile-events.service.js';
import { RealtimeGateway } from './realtime.gateway.js';

@Module({
  providers: [ProfileEventsPublisher, RealtimeGateway, ProfileEventsService],
  exports: [ProfileEventsService],
})
export class EventsModule {}
