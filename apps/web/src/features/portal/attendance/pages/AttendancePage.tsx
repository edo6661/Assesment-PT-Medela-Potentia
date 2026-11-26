import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ApiError } from '@/shared/api/client';
import { AttendanceStatus, type AttendanceToday } from '@/shared/api/types';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { toUserFacingApiMessage } from '@/shared/lib/api-error-message';
import { formatJakartaDateTime } from '@/shared/lib/datetime';
import {
  checkInAttendance,
  checkOutAttendance,
  getAttendanceToday,
} from '@/features/portal/attendance/api';
import { attendanceStatusLabel } from '@/features/portal/attendance/lib/status-label';

export function AttendancePage() {
  const [today, setToday] = useState<AttendanceToday | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<'check-in' | 'check-out' | null>(null);

  useEffect(() => {
    let active = true;

    async function loadToday() {
      setLoading(true);
      try {
        const data = await getAttendanceToday();
        if (!active) {
          return;
        }
        setToday(data);
      } catch (error) {
        if (!active) {
          return;
        }
        const message =
          error instanceof ApiError
            ? toUserFacingApiMessage(error.message)
            : 'Gagal memuat absensi hari ini';
        toast.error(message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadToday();

    return () => {
      active = false;
    };
  }, []);

  async function handleCheckIn() {
    setActing('check-in');
    try {
      const data = await checkInAttendance();
      setToday(data);
      toast.success('Absen masuk berhasil');
    } catch (error) {
      const message =
        error instanceof ApiError
          ? toUserFacingApiMessage(error.message)
          : 'Gagal absen masuk';
      toast.error(message);
    } finally {
      setActing(null);
    }
  }

  async function handleCheckOut() {
    setActing('check-out');
    try {
      const data = await checkOutAttendance();
      setToday(data);
      toast.success('Absen pulang berhasil');
    } catch (error) {
      const message =
        error instanceof ApiError
          ? toUserFacingApiMessage(error.message)
          : 'Gagal absen pulang';
      toast.error(message);
    } finally {
      setActing(null);
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Absen</CardTitle>
          <CardDescription>
            Catat kehadiran WFH hari ini (zona waktu Asia/Jakarta).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          {loading || !today ? (
            <p className="text-sm text-muted-foreground">Memuat status absensi...</p>
          ) : (
            <>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Tanggal</dt>
                  <dd className="font-medium">{today.date}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-medium">
                    {attendanceStatusLabel(today.status, today.durationMinutes)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Masuk</dt>
                  <dd className="font-medium">
                    {formatJakartaDateTime(today.checkInTime)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Pulang</dt>
                  <dd className="font-medium">
                    {formatJakartaDateTime(today.checkOutTime)}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  className="w-full sm:w-auto"
                  disabled={acting !== null}
                  onClick={() => void handleCheckIn()}
                >
                  {acting === 'check-in' ? 'Memproses...' : 'Masuk'}
                </Button>
                <Button
                  variant="secondary"
                  className="w-full sm:w-auto"
                  disabled={acting !== null}
                  onClick={() => void handleCheckOut()}
                >
                  {acting === 'check-out' ? 'Memproses...' : 'Pulang'}
                </Button>
              </div>

              {today.status === AttendanceStatus.NOT_STARTED ? (
                <p className="text-sm text-muted-foreground">
                  Belum ada absensi hari ini. Tekan Masuk untuk memulai.
                </p>
              ) : null}
              {today.status === AttendanceStatus.INCOMPLETE ? (
                <p className="text-sm text-muted-foreground">
                  Anda sudah absen masuk. Tekan Pulang saat selesai bekerja.
                </p>
              ) : null}
              {today.status === AttendanceStatus.COMPLETED ? (
                <p className="text-sm text-muted-foreground">
                  Anda sudah absen masuk dan pulang hari ini.
                </p>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
