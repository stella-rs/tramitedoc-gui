import type { Metadata } from 'next';
import type { JSX } from 'react';
import { SystemsRedirect } from '@/features/systems/components/systems-redirect';

export const metadata: Metadata = { title: 'Entidades' };

// Kept for old links: the SGD of each entity is managed from /tenant
const Page = (): JSX.Element => <SystemsRedirect />;

export default Page;
