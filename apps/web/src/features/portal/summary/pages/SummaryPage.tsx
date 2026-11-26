import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api/client';
import type { AttendanceHistory } from '@/shared/api/types';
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
import {
  formatJakartaDateTime,
  toJakartaDateString,
  toJakartaMonthStart,
} from '@/shared/lib/datetime';
import { getAttendanceHistory } from '@/features/portal/attendance/api';
import { attendanceStatusLabel } from '@/features/portal/attendance/lib/status-label';

export function SummaryPage() {
  const [from, setFrom] = useState(() => toJakartaMonthStart());
  const [to, setTo] = useState(() => toJakartaDateString());
  const [history, setHistory] = useState<AttendanceHistory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadInitialHistory() {
      setLoading(true);
      try {
        const data = await getAttendanceHistory({
          from: toJakartaMonthStart(),
          to: toJakartaDateString(),
        });
        if (!active) {
          return;
        }
        setHistory(data);
        setFrom(data.from);
        setTo(data.to);
      } catch (error) {
        if (!active) {
          return;
        }
        const message =
          error instanceof ApiError
            ? toUserFacingApiMessage(error.message)
            : 'Gagal memuat ringkasan absensi';
        toast.error(message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadInitialHistory();

    return () => {
      active = false;
    };
  }, []);

  async function loadHistory(nextFrom: string, nextTo: string) {
    if (nextFrom && nextTo && nextFrom > nextTo) {
      toast.error('Tanggal dari tidak boleh setelah tanggal sampai');
      return;
    }

    setLoading(true);
    try {
      const data = await getAttendanceHistory({
        from: nextFrom || undefined,
        to: nextTo || undefined,
      });
      setHistory(data);
      setFrom(data.from);
      setTo(data.to);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? toUserFacingApiMessage(error.message)
          : 'Gagal memuat ringkasan absensi';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadHistory(from, to);
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Summary Absen</CardTitle>
          <CardDescription>
            Riwayat absensi yang tercatat. Default: awal bulan sampai hari ini.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
          >
            <div className="grid gap-2">
              <Label htmlFor="summary-from">Dari</Label>
              <Input
                id="summary-from"
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="summary-to">Sampai</Label>
              <Input
                id="summary-to"
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Mencari...' : 'Cari'}
            </Button>
          </form>

          {loading && !history ? (
            <p className="text-sm text-muted-foreground">Memuat ringkasan...</p>
          ) : (
            <div className="grid gap-3">
              <p className="text-sm text-muted-foreground">
                Periode {history?.from} s/d {history?.to} · {history?.items.length ?? 0}{' '}
                hari tercatat
              </p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Masuk</TableHead>
                    <TableHead>Pulang</TableHead>
                    <TableHead>Status / Durasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(history?.items.length ?? 0) === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-muted-foreground">
                        Tidak ada data absensi pada rentang tanggal ini.
                      </TableCell>
                    </TableRow>
                  ) : (
                    history?.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.date}</TableCell>
                        <TableCell>{formatJakartaDateTime(item.checkInTime)}</TableCell>
                        <TableCell>{formatJakartaDateTime(item.checkOutTime)}</TableCell>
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
