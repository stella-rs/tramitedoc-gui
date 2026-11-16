import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface BreadcrumbContextValue {
  detail: string | null;
  setDetail: (detail: string | null) => void;
}

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null);

/** Holds the last breadcrumb label a detail page sets (e.g. the system's name). */
export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [detail, setDetail] = useState<string | null>(null);
  return <BreadcrumbContext.Provider value={{ detail, setDetail }}>{children}</BreadcrumbContext.Provider>;
}

export function useBreadcrumbDetail(): string | null {
  return useContext(BreadcrumbContext)?.detail ?? null;
}

/** Names the current sub-page in the header breadcrumb while the page is mounted. */
export function useBreadcrumbTitle(title: string | null | undefined) {
  const setDetail = useContext(BreadcrumbContext)?.setDetail;
  useEffect(() => {
    if (!setDetail) return;
    setDetail(title || null);
    return () => setDetail(null);
  }, [setDetail, title]);
}
