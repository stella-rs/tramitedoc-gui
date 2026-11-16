import type { Metadata } from 'next';
import type { JSX } from 'react';
import { AuditPage } from '@/features/audit/components/audit-page';

export const metadata: Metadata = { title: 'Auditoría' };

const Page = (): JSX.Element => <AuditPage />;

export default Page;
