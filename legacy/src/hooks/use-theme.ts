import { useCallback, useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "firma-theme";
const MEDIA_QUERY = "(prefers-color-scheme: dark)";

function readStoredPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {
    // localStorage can throw in some webview contexts — fall back silently.
  }
  return "system";
}

function applyTheme(preference: ThemePreference) {
  const isDark = preference === "dark" || (preference === "system" && window.matchMedia(MEDIA_QUERY).matches);
  document.documentElement.classList.toggle("dark", isDark);
}

// Shared store so every ThemeToggle (header, Ajustes) shows the same value.
let current: ThemePreference = readStoredPreference();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setStoredPreference(next: ThemePreference) {
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore — worst case the choice doesn't persist across restarts.
  }
  listeners.forEach((l) => l());
}

/** Theme preference (system/light/dark) applied as Tailwind's `.dark` class; "system" follows the OS live. */
export function useTheme() {
  const preference = useSyncExternalStore(subscribe, () => current);

  useEffect(() => {
    applyTheme(preference);
    if (preference !== "system") return;
    const mql = window.matchMedia(MEDIA_QUERY);
    const onChange = () => applyTheme("system");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => setStoredPreference(next), []);

  const cyclePreference = useCallback(() => {
    setStoredPreference(preference === "system" ? "light" : preference === "light" ? "dark" : "system");
  }, [preference]);

  return { preference, setPreference, cyclePreference };
}
