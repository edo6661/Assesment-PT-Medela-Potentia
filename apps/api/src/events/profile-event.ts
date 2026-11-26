export const ProfileEventType = {
  PROFILE_PHOTO_UPDATED: 'PROFILE_PHOTO_UPDATED',
  PROFILE_PHONE_UPDATED: 'PROFILE_PHONE_UPDATED',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
} as const;

export type ProfileEventType =
  (typeof ProfileEventType)[keyof typeof ProfileEventType];

export type PhoneUpdatedPayload = {
  phoneNumber: string;
};

export type PhotoUpdatedPayload = {
  photoUrl: string;
};

export type PasswordChangedPayload = {
  changed: true;
};

export type ProfileEventPayload =
  | PhoneUpdatedPayload
  | PhotoUpdatedPayload
  | PasswordChangedPayload;

export type ProfileEventMessage = {
  eventId: string;
  eventType: ProfileEventType;
  actorId: string;
  actorName: string;
  payload: ProfileEventPayload;
  timestamp: string;
};
