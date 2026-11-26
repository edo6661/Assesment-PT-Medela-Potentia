import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api/client';
import type { EmployeeProfile } from '@/shared/api/types';
import { Button } from '@/shared/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { toUserFacingApiMessage } from '@/shared/lib/api-error-message';
import { updateMyProfile } from '@/features/portal/profile/api';
import { validateProfilePhoto } from '@/features/portal/profile/lib/photo';

const profileEditSchema = z.object({
  phoneNumber: z.string().min(1, 'No. HP wajib diisi'),
});

type ProfileEditValues = z.infer<typeof profileEditSchema>;

type ProfileEditFormProps = {
  profile: EmployeeProfile;
  onUpdated: (profile: EmployeeProfile) => void;
};

export function ProfileEditForm({ profile, onUpdated }: ProfileEditFormProps) {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoInputKey, setPhotoInputKey] = useState(0);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<ProfileEditValues>({
    resolver: zodResolver(profileEditSchema),
    values: {
      phoneNumber: profile.phoneNumber,
    },
  });

  function handlePhotoChange(file: File | null) {
    if (!file) {
      setPhotoFile(null);
      setPhotoError(null);
      return;
    }

    const validationError = validateProfilePhoto(file);
    if (validationError) {
      setPhotoFile(null);
      setPhotoError(validationError);
      setPhotoInputKey((value) => value + 1);
      toast.error(validationError);
      return;
    }

    setPhotoFile(file);
    setPhotoError(null);
  }

  async function onSubmit(values: ProfileEditValues) {
    const phoneChanged = values.phoneNumber !== profile.phoneNumber;
    if (!phoneChanged && !photoFile) {
      toast.message('Tidak ada perubahan untuk disimpan');
      return;
    }

    const formData = new FormData();
    if (phoneChanged) {
      formData.append('phoneNumber', values.phoneNumber);
    }
    if (photoFile) {
      formData.append('photo', photoFile);
    }

    setSubmitting(true);
    try {
      const updated = await updateMyProfile(formData);
      onUpdated(updated);
      setPhotoFile(null);
      setPhotoError(null);
      setPhotoInputKey((value) => value + 1);
      toast.success('Profil berhasil diperbarui');
    } catch (error) {
      const message =
        error instanceof ApiError
          ? toUserFacingApiMessage(error.message)
          : 'Gagal memperbarui profil';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>No. HP</FormLabel>
              <FormControl>
                <Input type="tel" autoComplete="tel" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid gap-2">
          <Label htmlFor="profile-photo">Foto profil</Label>
          <Input
            key={photoInputKey}
            id="profile-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              handlePhotoChange(event.target.files?.[0] ?? null);
            }}
          />
          {photoFile ? (
            <p className="text-xs text-muted-foreground">{photoFile.name}</p>
          ) : null}
          {photoError ? <p className="text-sm text-destructive">{photoError}</p> : null}
        </div>
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? 'Menyimpan...' : 'Simpan profil'}
        </Button>
      </form>
    </Form>
  );
}
