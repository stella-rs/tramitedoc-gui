'use client';

import dynamic from 'next/dynamic';
import type { ComponentType, JSX } from 'react';
import type { ProfileThumbnailProps } from '../types';

// pdf.js touches the DOM on import: loaded only in the browser, never prerendered
export const ProfileThumbnail: ComponentType<ProfileThumbnailProps> = dynamic(() => import('./profile-thumbnail-client'), {
  ssr: false,
  loading: (): JSX.Element => <span className="block h-[79px] w-[56px] shrink-0 rounded-md border bg-white shadow-sm" />,
});
