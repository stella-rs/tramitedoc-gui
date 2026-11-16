import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ProfilesPage } from '@/features/profiles/components/profiles-page';

export const metadata: Metadata = { title: 'Perfiles de firma' };

const Page = (): JSX.Element => <ProfilesPage />;

export default Page;
