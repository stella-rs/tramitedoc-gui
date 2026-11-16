import type { Metadata } from 'next';
import type { JSX } from 'react';
import { HomePage } from '@/features/home/components/home-page';

export const metadata: Metadata = { title: 'Inicio' };

const Page = (): JSX.Element => <HomePage />;

export default Page;
