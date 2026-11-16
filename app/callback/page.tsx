import type { Metadata } from 'next';
import type { JSX } from 'react';
import { CallbackPage } from '@/features/auth/components/callback-page';

export const metadata: Metadata = { title: 'Iniciando sesión' };

const Page = (): JSX.Element => <CallbackPage />;

export default Page;
