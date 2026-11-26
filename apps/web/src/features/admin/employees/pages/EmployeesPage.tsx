import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api/client';
import type { EmployeeProfile } from '@/shared/api/types';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { toUserFacingApiMessage } from '@/shared/lib/api-error-message';
import { listEmployees } from '@/features/admin/employees/api';
import { CreateEmployeeForm } from '@/features/admin/employees/components/CreateEmployeeForm';
import { EditEmployeeForm } from '@/features/admin/employees/components/EditEmployeeForm';

type ActiveFilter = 'all' | 'true' | 'false';

function roleLabel(role: EmployeeProfile['role']): string {
  return role === 'HRD_ADMIN' ? 'HRD Admin' : 'Employee';
}

function activeLabel(isActive: boolean): string {
  return isActive ? 'Aktif' : 'Nonaktif';
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [position, setPosition] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState<ActiveFilter>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function loadEmployees() {
    setLoading(true);
    try {
      const data = await listEmployees({
        q: q || undefined,
        position: position || undefined,
        isActive:
          isActiveFilter === 'all' ? undefined : isActiveFilter === 'true',
      });
      setEmployees(data);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? toUserFacingApiMessage(error.message)
          : 'Gagal memuat daftar karyawan';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      setLoading(true);
      try {
        const data = await listEmployees();
        if (!active) {
          return;
        }
        setEmployees(data);
      } catch (error) {
        if (!active) {
          return;
        }
        const message =
          error instanceof ApiError
            ? toUserFacingApiMessage(error.message)
            : 'Gagal memuat daftar karyawan';
        toast.error(message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadInitial();

    return () => {
      active = false;
    };
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadEmployees();
  }

  async function handleCreated() {
    setShowCreate(false);
    setEditingId(null);
    await loadEmployees();
  }

  async function handleUpdated() {
    setEditingId(null);
    await loadEmployees();
  }

  const editingEmployee =
    editingId === null
      ? null
      : employees.find((item) => item.id === editingId) ?? null;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="grid gap-1.5">
            <CardTitle>Master Karyawan</CardTitle>
            <CardDescription>
              Kelola data karyawan dan akun HRD (tanpa hard delete).
            </CardDescription>
          </div>
          <Button
            type="button"
            className="w-full sm:w-auto"
            onClick={() => {
              setShowCreate((value) => !value);
              setEditingId(null);
            }}
          >
            {showCreate ? 'Tutup form' : 'Tambah karyawan'}
          </Button>
        </CardHeader>
        <CardContent className="grid gap-6">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end"
          >
            <div className="grid gap-2">
              <Label htmlFor="employees-q">Cari nama / email</Label>
              <Input
                id="employees-q"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Nama atau email"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="employees-position">Posisi</Label>
              <Input
                id="employees-position"
                value={position}
                onChange={(event) => setPosition(event.target.value)}
                placeholder="Contoh: Software Engineer"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="employees-active">Status</Label>
              <select
                id="employees-active"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                value={isActiveFilter}
                onChange={(event) =>
                  setIsActiveFilter(event.target.value as ActiveFilter)
                }
              >
                <option value="all">Semua</option>
                <option value="true">Aktif</option>
                <option value="false">Nonaktif</option>
              </select>
            </div>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Mencari...' : 'Cari'}
            </Button>
          </form>

          {showCreate ? (
            <div className="rounded-lg border p-4">
              <h2 className="mb-4 text-sm font-semibold">Tambah karyawan</h2>
              <CreateEmployeeForm
                onCreated={() => {
                  void handleCreated();
                }}
                onCancel={() => setShowCreate(false)}
              />
            </div>
          ) : null}

          {editingEmployee ? (
            <div className="rounded-lg border p-4">
              <h2 className="mb-4 text-sm font-semibold">
                Edit karyawan · {editingEmployee.fullName}
              </h2>
              <EditEmployeeForm
                employee={editingEmployee}
                onUpdated={() => {
                  void handleUpdated();
                }}
                onCancel={() => setEditingId(null)}
              />
            </div>
          ) : null}

          {loading && employees.length === 0 ? (
            <p className="text-sm text-muted-foreground">Memuat karyawan...</p>
          ) : (
            <div className="grid gap-3">
              <p className="text-sm text-muted-foreground">
                {employees.length} karyawan ditampilkan
              </p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Posisi</TableHead>
                    <TableHead>No. HP</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-muted-foreground">
                        Tidak ada karyawan yang cocok dengan filter.
                      </TableCell>
                    </TableRow>
                  ) : (
                    employees.map((employee) => (
                      <TableRow key={employee.id}>
                        <TableCell className="font-medium">
                          {employee.fullName}
                        </TableCell>
                        <TableCell>{employee.email}</TableCell>
                        <TableCell>{employee.position}</TableCell>
                        <TableCell>{employee.phoneNumber}</TableCell>
                        <TableCell>{roleLabel(employee.role)}</TableCell>
                        <TableCell>{activeLabel(employee.isActive)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setShowCreate(false);
                              setEditingId(employee.id);
                            }}
                          >
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
