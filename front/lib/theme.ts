import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";

const STORAGE_KEY = "rlm-theme";
const THEME_COLOR: Record<Theme, string> = { dark: "#1d170f", light: "#f4e9d8" };

/** Тема, которая сейчас стоит на <html> (её выставляет скрипт в index.html ещё до отрисовки). */
export function currentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme, animate: boolean) {
  const root = document.documentElement;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (animate && !reduce) {
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 350);
  }
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* приватный режим и т. п. — тема просто не запомнится */
  }
}

/** Текущая тема и её переключение; все переключатели на странице синхронны. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(currentTheme);

  useEffect(() => {
    // другие переключатели (шапка / мобильное меню) и другие вкладки
    const sync = () => setThemeState(currentTheme());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === "dark" || e.newValue === "light")) {
        applyTheme(e.newValue, false);
        sync();
      }
    };
    window.addEventListener("rlm-themechange", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("rlm-themechange", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next, true);
    setThemeState(next);
    window.dispatchEvent(new Event("rlm-themechange"));
  }, []);

  const toggle = useCallback(() => setTheme(currentTheme() === "dark" ? "light" : "dark"), [setTheme]);

  return { theme, setTheme, toggle };
}
