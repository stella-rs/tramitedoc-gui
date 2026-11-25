// The tab named in a URL hash (#logos, case-insensitive); anything else is `fallback`
export const parseHashTab = <T extends string>(hash: string, tabs: readonly { value: T }[], fallback: T): T => {
  const value = hash.replace(/^#/, '').toLowerCase();
  return tabs.find((t) => t.value === value)?.value ?? fallback;
};
