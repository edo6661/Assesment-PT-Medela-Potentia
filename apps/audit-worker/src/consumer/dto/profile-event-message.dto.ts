import { IsIn, IsISO8601, IsString, IsUUID, MinLength } from 'class-validator';
import {
  ProfileEventType,
  type ProfileEventPayload,
  type ProfileEventType as ProfileEventTypeValue,
} from '../profile-event.js';
import { IsProfileEventPayload } from './is-profile-event-payload.validator.js';

export class ProfileEventMessageDto {
  @IsUUID()
  eventId!: string;

  @IsIn([
    ProfileEventType.PROFILE_PHOTO_UPDATED,
    ProfileEventType.PROFILE_PHONE_UPDATED,
    ProfileEventType.PASSWORD_CHANGED,
  ])
  eventType!: ProfileEventTypeValue;

  @IsUUID()
  actorId!: string;

  @IsString()
  @MinLength(1)
  actorName!: string;

  @IsProfileEventPayload()
  payload!: ProfileEventPayload;

  @IsISO8601()
  timestamp!: string;
}
