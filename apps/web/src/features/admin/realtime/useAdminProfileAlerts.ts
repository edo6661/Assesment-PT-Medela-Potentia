import { useEffect } from 'react';
import { io, type Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/shared/api/client';
import {
  ProfileEventType,
  type ProfileEventMessage,
} from '@/shared/api/types';
import { formatJakartaDateTime } from '@/shared/lib/datetime';

const PROFILE_UPDATED_EVENT = 'admin.profile_updated';

function profileEventLabel(event: ProfileEventMessage): string {
  if (event.eventType === ProfileEventType.PROFILE_PHONE_UPDATED) {
    return 'mengubah nomor HP';
  }
  if (event.eventType === ProfileEventType.PROFILE_PHOTO_UPDATED) {
    return 'mengubah foto profil';
  }
  return 'mengubah password';
}

function showProfileAlert(event: ProfileEventMessage): void {
  const actor = event.actorName || 'Karyawan';
  const when = formatJakartaDateTime(event.timestamp);
  toast.info(`${actor} ${profileEventLabel(event)}`, {
    description: when,
    duration: 8000,
  });
}

export function useAdminProfileAlerts(token: string | null): void {
  useEffect(() => {
    if (!token) {
      return;
    }

    const socket: Socket = io(API_BASE_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on(PROFILE_UPDATED_EVENT, (event: ProfileEventMessage) => {
      showProfileAlert(event);
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [token]);
}
