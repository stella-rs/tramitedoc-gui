'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type JSX } from 'react';

const Page = (): JSX.Element => {
  const router = useRouter();
  useEffect(() => {
    (window as unknown as { __spa: boolean }).__spa = true;
    router.push('/zzprobe/7a9918f775ba1fc6af/');
  }, [router]);
  return <p>start</p>;
};

export default Page;
