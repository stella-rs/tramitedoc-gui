import { useCallback, useEffect, useState } from "react";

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

/**
 * Tracks the user's theme preference (system / light / dark), applies it as
 * the `.dark` class Tailwind's `dark:` variant expects, and — while set to
 * "system" — follows the OS theme live if the user changes it without
 * touching the app.
 */
export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStoredPreference);

  useEffect(() => {
    applyTheme(preference);

    if (preference !== "system") return;
    const mql = window.matchMedia(MEDIA_QUERY);
    const onChange = () => applyTheme("system");
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore — worst case the choice doesn't persist across restarts.
    }
  }, []);

  const cyclePreference = useCallback(() => {
    setPreference(preference === "system" ? "light" : preference === "light" ? "dark" : "system");
  }, [preference, setPreference]);

  return { preference, setPreference, cyclePreference };
}
