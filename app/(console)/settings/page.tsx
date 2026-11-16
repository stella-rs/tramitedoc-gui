import type { Metadata } from 'next';
import type { JSX } from 'react';
import { SettingsPage } from '@/features/settings/components/settings-page';

export const metadata: Metadata = { title: 'Ajustes' };

const Page = (): JSX.Element => <SettingsPage />;

export default Page;
