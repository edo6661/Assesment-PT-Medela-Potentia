import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ProfileEventMessageDto } from './dto/profile-event-message.dto.js';
import { InvalidProfileEventError } from './invalid-profile-event.error.js';
import type { ProfileEventMessage } from './profile-event.js';

export function parseProfileEventMessage(raw: string): ProfileEventMessage {
  const parsed = parseJson(raw);

  if (!isObject(parsed)) {
    throw new InvalidProfileEventError(
      'Profile event body must be a JSON object',
    );
  }

  const dto = plainToInstance(ProfileEventMessageDto, parsed);
  const errors = validateSync(dto, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    throw new InvalidProfileEventError('Profile event body failed validation');
  }

  return {
    eventId: dto.eventId,
    eventType: dto.eventType,
    actorId: dto.actorId,
    actorName: dto.actorName,
    payload: dto.payload,
    timestamp: dto.timestamp,
  };
}

export function readProfileEventId(raw: string): string {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      isObject(parsed) &&
      typeof parsed.eventId === 'string' &&
      parsed.eventId.length > 0
    ) {
      return parsed.eventId;
    }
  } catch {
    return 'unknown';
  }

  return 'unknown';
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new InvalidProfileEventError('Profile event body is not valid JSON');
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
