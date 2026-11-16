'use client';

import { createContext, use, useEffect, useState, type JSX } from 'react';
import type { BreadcrumbContextValue, BreadcrumbProviderProps } from './types';

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null);

// Holds the last breadcrumb label a detail page sets (e.g. the system's name)
export const BreadcrumbProvider = ({ children }: BreadcrumbProviderProps): JSX.Element => {
  const [detail, setDetail] = useState<string | null>(null);
  return <BreadcrumbContext.Provider value={{ detail, setDetail }}>{children}</BreadcrumbContext.Provider>;
};

export const useBreadcrumbDetail = (): string | null => use(BreadcrumbContext)?.detail ?? null;

// Names the current sub-page in the header breadcrumb while the page is mounted
export const useBreadcrumbTitle = (title: string | null | undefined): void => {
  const setDetail = use(BreadcrumbContext)?.setDetail;
  useEffect(() => {
    if (!setDetail) return;
    setDetail(title || null);
    return (): void => setDetail(null);
  }, [setDetail, title]);
};
