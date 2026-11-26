import { Navigate, createBrowserRouter } from 'react-router-dom';
import { AdminLayout } from '@/app/layouts/AdminLayout';
import { PortalLayout } from '@/app/layouts/PortalLayout';
import { RootRedirect } from '@/app/RootRedirect';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { AdminAttendancePage } from '@/features/admin/attendance/pages/AdminAttendancePage';
import { EmployeesPage } from '@/features/admin/employees/pages/EmployeesPage';
import { AttendancePage } from '@/features/portal/attendance/pages/AttendancePage';
import { ProfilePage } from '@/features/portal/profile/pages/ProfilePage';
import { SummaryPage } from '@/features/portal/summary/pages/SummaryPage';
import { RequireAuth } from '@/shared/auth/RequireAuth';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/portal',
    element: <RequireAuth roles={['EMPLOYEE']} />,
    children: [
      {
        element: <PortalLayout />,
        children: [
          { index: true, element: <Navigate to="/portal/profile" replace /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'attendance', element: <AttendancePage /> },
          { path: 'attendance/summary', element: <SummaryPage /> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <RequireAuth roles={['HRD_ADMIN']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/employees" replace /> },
          { path: 'employees', element: <EmployeesPage /> },
          { path: 'attendance', element: <AdminAttendancePage /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <RootRedirect />,
  },
]);
