import type { Metadata } from 'next';
import type { JSX } from 'react';
import { TenantDetailPage } from '@/features/tenants/components/tenant-detail-page';
import { SLUG_PLACEHOLDER } from '@/features/systems/lib/slug';

export const metadata: Metadata = { title: 'Entidad' };

// Static export: one prerendered page ('_') served for every slug; the page reads the real one from the URL
export const generateStaticParams = (): { slug: string }[] => [{ slug: SLUG_PLACEHOLDER }];

const Page = (): JSX.Element => <TenantDetailPage />;

export default Page;
