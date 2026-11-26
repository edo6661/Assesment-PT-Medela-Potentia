import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api/client';
import type { AuthUser, EmployeeProfile } from '@/shared/api/types';
import { useAuth } from '@/shared/auth/AuthContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { toUserFacingApiMessage } from '@/shared/lib/api-error-message';
import { getMyProfile } from '@/features/portal/profile/api';
import { PasswordChangeForm } from '@/features/portal/profile/components/PasswordChangeForm';
import { ProfileEditForm } from '@/features/portal/profile/components/ProfileEditForm';
import { ProfileOverview } from '@/features/portal/profile/components/ProfileOverview';

function toAuthUser(profile: EmployeeProfile): AuthUser {
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.fullName,
    role: profile.role,
    position: profile.position,
    phoneNumber: profile.phoneNumber,
    photoUrl: profile.photoUrl,
  };
}

export function ProfilePage() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      try {
        const data = await getMyProfile();
        if (!active) {
          return;
        }
        setProfile(data);
        updateUser(toAuthUser(data));
      } catch (error) {
        if (!active) {
          return;
        }
        const message =
          error instanceof ApiError
            ? toUserFacingApiMessage(error.message)
            : 'Gagal memuat profil';
        toast.error(message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [updateUser]);

  function handleUpdated(next: EmployeeProfile) {
    setProfile(next);
    updateUser(toAuthUser(next));
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Memuat profil...</p>;
  }

  if (!profile) {
    return <p className="text-sm text-destructive">Profil tidak tersedia.</p>;
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profil</CardTitle>
          <CardDescription>Data akun karyawan Anda.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileOverview profile={profile} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ubah profil</CardTitle>
            <CardDescription>Perbarui nomor HP atau foto profil.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileEditForm profile={profile} onUpdated={handleUpdated} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ubah password</CardTitle>
            <CardDescription>
              Masukkan password saat ini dan password baru (minimal 8 karakter).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PasswordChangeForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
