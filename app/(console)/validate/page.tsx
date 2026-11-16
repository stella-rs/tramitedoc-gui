import type { Metadata } from 'next';
import type { JSX } from 'react';
import { ValidatePage } from '@/features/validate/components/validate-page';

export const metadata: Metadata = { title: 'Validar' };

const Page = (): JSX.Element => <ValidatePage />;

export default Page;
