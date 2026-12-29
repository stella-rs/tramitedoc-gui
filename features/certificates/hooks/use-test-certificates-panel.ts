'use client';

import { useCallback, useMemo, useState } from 'react';
import type { ActionQueryState } from '@/hooks/types';
import type { ServerCertificate, ServerCertificateList, TestCertificateMark, UseTestCertificatesPanelResult } from '../types';
import { useMarkTestCertificate } from './use-mark-test-certificate';

const byExpiry = (a: ServerCertificate, b: ServerCertificate): number => Date.parse(b.not_after) - Date.parse(a.not_after) || a.name.localeCompare(b.name);

// An entity's test certificates, its other certificates (to mark one), the upload and generate dialogs and the mark/unmark confirmation
export const useTestCertificatesPanel = (query: ActionQueryState<ServerCertificateList | null>): UseTestCertificatesPanelResult => {
  const { mark } = useMarkTestCertificate();
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [marking, setMarking] = useState<TestCertificateMark | null>(null);
  const certs = useMemo(() => query.data?.certificates ?? [], [query.data]);
  const tests = useMemo(() => certs.filter((c) => c.is_test).sort(byExpiry), [certs]);
  const others = useMemo(() => certs.filter((c) => !c.is_test).sort(byExpiry), [certs]);
  const { reload } = query;

  const confirmMark = useCallback(async (): Promise<string | null> => {
    if (!marking) return null;
    const failure = await mark(marking.certificate.id, marking.isTest);
    if (!failure) reload();
    return failure;
  }, [marking, mark, reload]);

  return {
    tests,
    others,
    loading: query.loading && !query.data,
    error: query.error,
    uploading,
    setUploading,
    generating,
    setGenerating,
    marking,
    askMark: (certificate: ServerCertificate, isTest: boolean): void => setMarking({ certificate, isTest }),
    cancelMark: (): void => setMarking(null),
    confirmMark,
    reload,
  };
};
