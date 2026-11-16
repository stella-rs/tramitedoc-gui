import type { JSX, ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';

interface ConsoleLayoutProps {
  children: ReactNode;
}

// Every console page lives inside the sidebar + header frame
const ConsoleLayout = ({ children }: ConsoleLayoutProps): JSX.Element => <AppShell>{children}</AppShell>;

export default ConsoleLayout;
