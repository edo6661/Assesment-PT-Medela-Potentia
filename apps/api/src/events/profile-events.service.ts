import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  ProfileEventType,
  type PasswordChangedPayload,
  type PhotoUpdatedPayload,
  type PhoneUpdatedPayload,
  type ProfileEventMessage,
  type ProfileEventType as ProfileEventTypeValue,
} from './profile-event.js';
import { ProfileEventsPublisher } from './profile-events.publisher.js';
import { RealtimeGateway } from './realtime.gateway.js';

type Actor = {
  id: string;
  fullName: string;
};

@Injectable()
export class ProfileEventsService {
  constructor(
    private readonly publisher: ProfileEventsPublisher,
    private readonly realtimeGateway: RealtimeGateway,
  ) {}

  async publishPhoneUpdated(
    actor: Actor,
    payload: PhoneUpdatedPayload,
  ): Promise<void> {
    await this.dispatch(actor, ProfileEventType.PROFILE_PHONE_UPDATED, payload);
  }

  async publishPhotoUpdated(
    actor: Actor,
    payload: PhotoUpdatedPayload,
  ): Promise<void> {
    await this.dispatch(actor, ProfileEventType.PROFILE_PHOTO_UPDATED, payload);
  }

  async publishPasswordChanged(actor: Actor): Promise<void> {
    const payload: PasswordChangedPayload = { changed: true };
    await this.dispatch(actor, ProfileEventType.PASSWORD_CHANGED, payload);
  }

  private async dispatch(
    actor: Actor,
    eventType: ProfileEventTypeValue,
    payload:
      | PhoneUpdatedPayload
      | PhotoUpdatedPayload
      | PasswordChangedPayload,
  ): Promise<void> {
    const message: ProfileEventMessage = {
      eventId: randomUUID(),
      eventType,
      actorId: actor.id,
      actorName: actor.fullName,
      payload,
      timestamp: new Date().toISOString(),
    };

    await this.publisher.publish(message);
    this.realtimeGateway.emitProfileUpdated(message);
  }
}
