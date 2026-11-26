import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ProfileEventsPublisher } from './profile-events.publisher.js';
import { ProfileEventsService } from './profile-events.service.js';
import { RealtimeGateway } from './realtime.gateway.js';

@Module({
  imports: [AuthModule],
  providers: [ProfileEventsPublisher, RealtimeGateway, ProfileEventsService],
  exports: [ProfileEventsService],
})
export class EventsModule {}
