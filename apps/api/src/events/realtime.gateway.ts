import { Injectable } from '@nestjs/common';
import type { ProfileEventMessage } from './profile-event.js';

@Injectable()
export class RealtimeGateway {
  emitProfileUpdated(_event: ProfileEventMessage): void {}
}
