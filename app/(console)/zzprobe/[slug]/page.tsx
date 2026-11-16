import type { JSX } from 'react';
import { Probe } from './probe';

export const dynamicParams = false;
export const generateStaticParams = (): { slug: string }[] => [{ slug: '_' }];

const Page = (): JSX.Element => <Probe />;

export default Page;
