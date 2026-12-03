import { createContext, useContext, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";

const STORAGE_KEY = "cicd-demo-theme";

type Theme = "dark" | "light";

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, updateTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");

    const themeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    const background = getComputedStyle(root)
      .getPropertyValue("--background")
      .trim();
    if (themeColor && background) themeColor.content = background;
  }, [theme]);

  function setTheme(value: Theme) {
    updateTheme(value);
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // The theme can still change for the current page.
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const state = useContext(ThemeContext);
  if (!state) throw new Error("useTheme must be used within a ThemeProvider");
  return state;
}
