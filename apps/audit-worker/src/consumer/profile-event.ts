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
  PhoneUpdatedPayload | PhotoUpdatedPayload | PasswordChangedPayload;

export type ProfileEventMessage = {
  eventId: string;
  eventType: ProfileEventType;
  actorId: string;
  actorName: string;
  payload: ProfileEventPayload;
  timestamp: string;
};

const SECRET_PAYLOAD_KEYS = [
  'password',
  'passwordHash',
  'currentPassword',
  'newPassword',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasSecretField(record: Record<string, unknown>): boolean {
  return SECRET_PAYLOAD_KEYS.some((key) => key in record);
}

export function isProfileEventPayload(
  eventType: unknown,
  payload: unknown,
): payload is ProfileEventPayload {
  if (!isRecord(payload) || hasSecretField(payload)) {
    return false;
  }

  const keys = Object.keys(payload);

  if (eventType === ProfileEventType.PROFILE_PHONE_UPDATED) {
    return (
      keys.length === 1 &&
      typeof payload.phoneNumber === 'string' &&
      payload.phoneNumber.length > 0
    );
  }

  if (eventType === ProfileEventType.PROFILE_PHOTO_UPDATED) {
    return (
      keys.length === 1 &&
      typeof payload.photoUrl === 'string' &&
      payload.photoUrl.length > 0
    );
  }

  if (eventType === ProfileEventType.PASSWORD_CHANGED) {
    return keys.length === 1 && payload.changed === true;
  }

  return false;
}
