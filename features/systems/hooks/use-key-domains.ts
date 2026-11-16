'use client';

import { useState, type FormEvent } from 'react';
import type { ApiFailure } from '@/lib/api/types';
import type { ApiKey, UseKeyDomainsResult } from '../types';
import { useAddDomain } from './use-add-domain';
import { useGetKey } from './use-get-key';
import { useRemoveDomain } from './use-remove-domain';

// Allowed domains of a key (applied when check_domains is on): list, add and remove
export const useKeyDomains = (apiKey: ApiKey | null): UseKeyDomainsResult => {
  const detail = useGetKey(apiKey?.id ?? null);
  const addDomain = useAddDomain();
  const removeDomain = useRemoveDomain();
  const [domain, setDomain] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (tag: string, call: () => Promise<ApiFailure | null>): Promise<boolean> => {
    setBusy(tag);
    setError(null);
    const failure = await call();
    setBusy(null);
    if (failure) {
      setError(failure.message);
      return false;
    }
    detail.reload();
    return true;
  };

  const add = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const value = domain.trim().toLowerCase();
    if (!apiKey || !value) return;
    if (await run('add', () => addDomain.run(apiKey.id, value))) setDomain('');
  };

  const remove = async (value: string): Promise<void> => {
    if (apiKey) await run(value, () => removeDomain.run(apiKey.id, value));
  };

  return { domains: detail.data?.domains ?? [], loading: detail.loading, loaded: !!detail.data, loadError: detail.error, domain, setDomain, busy, error, add, remove };
};
