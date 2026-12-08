import { createContext, useContext, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";

const COLOR_MODE_KEY = "cicd-demo-theme";
const APPEARANCE_KEY = "cicd-demo-appearance";

type ColorMode = "dark" | "light";
type Appearance = "retro" | "modern";

interface ThemeState {
  theme: ColorMode;
  setTheme: (theme: ColorMode) => void;
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preference still applies on the current page.
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, updateTheme] = useState<ColorMode>(() =>
    readPreference(COLOR_MODE_KEY) === "dark" ? "dark" : "light",
  );
  const [appearance, updateAppearance] = useState<Appearance>(() =>
    readPreference(APPEARANCE_KEY) === "modern" ? "modern" : "retro",
  );

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.appearance = appearance;
    root.classList.toggle("dark", theme === "dark");

    const themeColor = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    const background = getComputedStyle(root)
      .getPropertyValue("--background")
      .trim();
    if (themeColor && background) themeColor.content = background;
  }, [appearance, theme]);

  function setTheme(value: ColorMode) {
    updateTheme(value);
    savePreference(COLOR_MODE_KEY, value);
  }

  function setAppearance(value: Appearance) {
    updateAppearance(value);
    savePreference(APPEARANCE_KEY, value);
  }

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, appearance, setAppearance }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const state = useContext(ThemeContext);
  if (!state) throw new Error("useTheme must be used within a ThemeProvider");
  return state;
}
