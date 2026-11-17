import type { Metadata } from 'next';
import type { JSX } from 'react';
import { TenantsPage } from '@/features/tenants/components/tenants-page';

export const metadata: Metadata = { title: 'Entidades' };

const Page = (): JSX.Element => <TenantsPage />;

export default Page;
