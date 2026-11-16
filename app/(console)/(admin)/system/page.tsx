import type { Metadata } from 'next';
import type { JSX } from 'react';
import { SystemsPage } from '@/features/systems/components/systems-page';

export const metadata: Metadata = { title: 'Sistemas' };

const Page = (): JSX.Element => <SystemsPage />;

export default Page;
