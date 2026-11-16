import type { Metadata } from 'next';
import type { JSX } from 'react';
import { CertificatesPage } from '@/features/certificates/components/certificates-page';

export const metadata: Metadata = { title: 'Certificados' };

const Page = (): JSX.Element => <CertificatesPage />;

export default Page;
