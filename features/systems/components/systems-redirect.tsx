'use client';

import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, type JSX } from 'react';

// /system (old link): the systems list is gone, each SGD is managed from its entity
export const SystemsRedirect = (): JSX.Element => {
  const router = useRouter();
  useEffect(() => {
    router.replace('/tenant');
  }, [router]);
  return (
    <div className="flex justify-center py-16">
      <Loader2 size={20} className="animate-spin text-brand" />
    </div>
  );
};
