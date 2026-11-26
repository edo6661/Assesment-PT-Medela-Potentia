import type { EmployeeProfile } from '@/shared/api/types';
import { resolvePhotoUrl } from '@/shared/lib/media';

type ProfileOverviewProps = {
  profile: EmployeeProfile;
};

export function ProfileOverview({ profile }: ProfileOverviewProps) {
  const photoSrc = resolvePhotoUrl(profile.photoUrl);

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
      <div className="mx-auto size-28 shrink-0 overflow-hidden rounded-full border bg-muted sm:mx-0">
        {photoSrc ? (
          <img
            src={photoSrc}
            alt={profile.fullName}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-2xl font-semibold text-muted-foreground">
            {profile.fullName.slice(0, 1).toUpperCase()}
          </div>
        )}
      </div>
      <dl className="grid flex-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground">Nama</dt>
          <dd className="font-medium">{profile.fullName}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Email</dt>
          <dd className="font-medium break-all">{profile.email}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Posisi</dt>
          <dd className="font-medium">{profile.position}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">No. HP</dt>
          <dd className="font-medium">{profile.phoneNumber || '—'}</dd>
        </div>
      </dl>
    </div>
  );
}
