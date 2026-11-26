import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

export function AdminAttendancePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Monitor</CardTitle>
        <CardDescription>Admin attendance monitoring arrives in Scope 10.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">Placeholder route for `/admin/attendance`.</p>
      </CardContent>
    </Card>
  );
}
