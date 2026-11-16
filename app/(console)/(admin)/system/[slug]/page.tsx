import type { Metadata } from 'next';
import type { JSX } from 'react';
import { SystemDetailPage } from '@/features/systems/components/system-detail-page';
import { SLUG_PLACEHOLDER } from '@/features/systems/lib/slug';

export const metadata: Metadata = { title: 'Sistema' };

// Static export: one prerendered page ('_'); nginx and the Tauri asset resolver serve it for every real slug.
// `next dev` renders any slug on demand; the page reads the real one from the URL
export const generateStaticParams = (): { slug: string }[] => [{ slug: SLUG_PLACEHOLDER }];

const Page = (): JSX.Element => <SystemDetailPage />;

export default Page;
