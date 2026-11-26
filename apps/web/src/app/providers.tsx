import type { ReactNode } from 'react';
import { AuthProvider } from '@/shared/auth/AuthContext';
import { Toaster } from '@/shared/components/ui/sonner';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster richColors closeButton position="top-right" />
    </AuthProvider>
  );
}
