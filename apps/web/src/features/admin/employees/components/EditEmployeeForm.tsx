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
import { updateEmployee } from '@/features/admin/employees/api';

const editEmployeeSchema = z.object({
  fullName: z.string().min(1, 'Nama wajib diisi'),
  position: z.string().min(1, 'Posisi wajib diisi'),
  phoneNumber: z.string().min(1, 'No. HP wajib diisi'),
  isActive: z.boolean(),
  password: z
    .string()
    .refine((value) => value.length === 0 || value.length >= 8, {
      message: 'Password minimal 8 karakter',
    }),
});

type EditEmployeeValues = z.infer<typeof editEmployeeSchema>;

type EditEmployeeFormProps = {
  employee: EmployeeProfile;
  onUpdated: () => void;
  onCancel: () => void;
};

export function EditEmployeeForm({
  employee,
  onUpdated,
  onCancel,
}: EditEmployeeFormProps) {
  const form = useForm<EditEmployeeValues>({
    resolver: zodResolver(editEmployeeSchema),
    values: {
      fullName: employee.fullName,
      position: employee.position,
      phoneNumber: employee.phoneNumber,
      isActive: employee.isActive,
      password: '',
    },
  });

  async function onSubmit(values: EditEmployeeValues) {
    const payload = {
      fullName: values.fullName,
      position: values.position,
      phoneNumber: values.phoneNumber,
      isActive: values.isActive,
      ...(values.password ? { password: values.password } : {}),
    };

    try {
      await updateEmployee(employee.id, payload);
      toast.success('Data karyawan berhasil diperbarui');
      onUpdated();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? toUserFacingApiMessage(error.message)
          : 'Gagal memperbarui karyawan';
      toast.error(message);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="edit-employee-email">Email</Label>
          <Input
            id="edit-employee-email"
            value={employee.email}
            disabled
            readOnly
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nama lengkap</FormLabel>
                <FormControl>
                  <Input autoComplete="name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="position"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Posisi</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password baru (opsional)</FormLabel>
                <FormControl>
                  <Input type="password" autoComplete="new-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center gap-2">
                <FormControl>
                  <input
                    type="checkbox"
                    className="size-4 rounded border border-input"
                    checked={field.value}
                    onChange={(event) => field.onChange(event.target.checked)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </FormControl>
                <FormLabel className="font-normal">Akun aktif</FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Menyimpan...' : 'Simpan perubahan'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Batal
          </Button>
        </div>
      </form>
    </Form>
  );
}
