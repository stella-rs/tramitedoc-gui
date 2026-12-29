'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

// True once the element has been on screen (or near it): loads heavy content only when someone can see it
export const useSeen = (): { ref: RefObject<HTMLDivElement | null>; seen: boolean } => {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const observer = new IntersectionObserver((entries): void => {
      if (entries.some((e) => e.isIntersecting)) setSeen(true);
    }, { rootMargin: '200px' });
    observer.observe(el);
    return (): void => observer.disconnect();
  }, [seen]);

  return { ref, seen };
};
