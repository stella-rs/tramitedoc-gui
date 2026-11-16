import type { Metadata } from 'next';
import type { JSX } from 'react';
import { SignPage } from '@/features/signer/components/sign-page';

export const metadata: Metadata = { title: 'Firmar' };

const Page = (): JSX.Element => <SignPage />;

export default Page;
