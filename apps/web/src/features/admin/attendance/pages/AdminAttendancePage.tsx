import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api/client';
import type { AdminAttendanceResponse } from '@/shared/api/types';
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
import { attendanceStatusLabel } from '@/shared/lib/attendance-status';
import { toUserFacingApiMessage } from '@/shared/lib/api-error-message';
import {
  formatJakartaDateTime,
  toJakartaDateString,
} from '@/shared/lib/datetime';
import { listAdminAttendance } from '@/features/admin/attendance/api';

export function AdminAttendancePage() {
  const [from, setFrom] = useState(() => toJakartaDateString());
  const [to, setTo] = useState(() => toJakartaDateString());
  const [q, setQ] = useState('');
  const [position, setPosition] = useState('');
  const [result, setResult] = useState<AdminAttendanceResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      setLoading(true);
      try {
        const data = await listAdminAttendance();
        if (!active) {
          return;
        }
        setResult(data);
        setFrom(data.from);
        setTo(data.to);
      } catch (error) {
        if (!active) {
          return;
        }
        const message =
          error instanceof ApiError
            ? toUserFacingApiMessage(error.message)
            : 'Gagal memuat absensi karyawan';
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

  async function loadAttendance(next: {
    from: string;
    to: string;
    q: string;
    position: string;
  }) {
    if (next.from && next.to && next.from > next.to) {
      toast.error('Tanggal dari tidak boleh setelah tanggal sampai');
      return;
    }

    setLoading(true);
    try {
      const data = await listAdminAttendance({
        from: next.from || undefined,
        to: next.to || undefined,
        q: next.q || undefined,
        position: next.position || undefined,
      });
      setResult(data);
      setFrom(data.from);
      setTo(data.to);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? toUserFacingApiMessage(error.message)
          : 'Gagal memuat absensi karyawan';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadAttendance({ from, to, q, position });
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Monitor Absensi</CardTitle>
          <CardDescription>
            Lihat absensi seluruh karyawan (read-only). Default: hari ini
            (Asia/Jakarta).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end"
          >
            <div className="grid gap-2">
              <Label htmlFor="admin-attendance-from">Dari</Label>
              <Input
                id="admin-attendance-from"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-attendance-to">Sampai</Label>
              <Input
                id="admin-attendance-to"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-attendance-q">Cari nama / email</Label>
              <Input
                id="admin-attendance-q"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Nama atau email"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-attendance-position">Posisi</Label>
              <Input
                id="admin-attendance-position"
                value={position}
                onChange={(event) => setPosition(event.target.value)}
                placeholder="Posisi"
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Mencari...' : 'Cari'}
            </Button>
          </form>

          {loading && !result ? (
            <p className="text-sm text-muted-foreground">Memuat absensi...</p>
          ) : (
            <div className="grid gap-3">
              <p className="text-sm text-muted-foreground">
                Periode {result?.from} s/d {result?.to} · {result?.items.length ?? 0}{' '}
                record
              </p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Posisi</TableHead>
                    <TableHead>Masuk</TableHead>
                    <TableHead>Pulang</TableHead>
                    <TableHead>Status / Durasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(result?.items.length ?? 0) === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-muted-foreground">
                        Tidak ada data absensi untuk filter ini.
                      </TableCell>
                    </TableRow>
                  ) : (
                    result?.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.date}</TableCell>
                        <TableCell className="font-medium">
                          {item.employee.fullName}
                        </TableCell>
                        <TableCell>{item.employee.email}</TableCell>
                        <TableCell>{item.employee.position}</TableCell>
                        <TableCell>
                          {formatJakartaDateTime(item.checkInTime)}
                        </TableCell>
                        <TableCell>
                          {formatJakartaDateTime(item.checkOutTime)}
                        </TableCell>
                        <TableCell>
                          {attendanceStatusLabel(item.status, item.durationMinutes)}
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
