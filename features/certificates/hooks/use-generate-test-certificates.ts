'use client';

import { useCallback, useMemo, useState } from 'react';
import { generateTestCertificateAction } from '../actions/generate-test-certificate';
import { generateFailure, MAX_CANDIDATES, readyDnis, testCandidates, toggleAll } from '../lib/test-candidates';
import { runPool, UPLOAD_CONCURRENCY } from '../lib/upload-rows';
import type { GenerateTestCertificatesProps, UseGenerateTestCertificatesResult } from '../types';

// Choice of SGD users and the generation of one test certificate for each; the ones that fail stay chosen
export const useGenerateTestCertificates = ({ tenant, users, certificates, onGenerated }: Pick<GenerateTestCertificatesProps, 'tenant' | 'users' | 'certificates' | 'onGenerated'>): UseGenerateTestCertificatesResult => {
  const [search, setSearch] = useState('');
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const list = users.data?.users;
  const found = useMemo(() => testCandidates(list ?? [], certificates, search), [list, certificates, search]);
  const ready = useMemo(() => readyDnis(found), [found]);

  // Whatever the search shows
  const replaceable = useMemo(() => new Set(testCandidates(list ?? [], certificates, '').flatMap((c) => (c.state === 'replace' ? [c.user.dni] : []))), [list, certificates]);

  const toggle = useCallback((dni: string): void => {
    setChosen((prev) => {
      const next = new Set(prev);
      if (!next.delete(dni)) next.add(dni);
      return next;
    });
  }, []);

  const toggleReady = useCallback((): void => setChosen((prev) => toggleAll(prev, ready)), [ready]);

  const reset = useCallback((): void => {
    setSearch('');
    setChosen(new Set());
    setErrors({});
  }, []);

  const generate = async (key: string): Promise<boolean> => {
    const failed: Record<string, string> = {};
    const dnis = [...chosen];
    setBusy(true);
    setDone(0);
    setErrors({});
    await runPool(dnis, UPLOAD_CONCURRENCY, async (dni) => {
      const result = await generateTestCertificateAction(tenant.id, dni, key, replaceable.has(dni));
      if (!result.ok) failed[dni] = generateFailure(result.status, result.message);
      setDone((n) => n + 1);
    });
    const left = Object.keys(failed);
    setBusy(false);
    setErrors(failed);
    setChosen(new Set(left));
    if (left.length < dnis.length) onGenerated();
    return left.length === 0;
  };

  return {
    rows: found.slice(0, MAX_CANDIDATES),
    found: found.length,
    total: list?.length ?? 0,
    loading: users.loading && !users.data,
    error: users.error,
    search,
    setSearch,
    chosen,
    toggle,
    ready: ready.length,
    readyChosen: ready.filter((d) => chosen.has(d)).length,
    replacing: [...chosen].filter((d) => replaceable.has(d)).length,
    toggleReady,
    errors,
    busy,
    done,
    generate,
    reset,
  };
};
