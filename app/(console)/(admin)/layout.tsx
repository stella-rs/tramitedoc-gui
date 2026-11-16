import type { JSX, ReactNode } from 'react';
import { AdminGate } from '@/features/auth/components/admin-gate';

interface AdminLayoutProps {
  children: ReactNode;
}

// Admin pages: Zitadel login + admin role; desktop builds without the API go to /sign
const AdminLayout = ({ children }: AdminLayoutProps): JSX.Element => <AdminGate>{children}</AdminGate>;

export default AdminLayout;
