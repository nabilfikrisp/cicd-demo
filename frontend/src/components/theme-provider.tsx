import { createContext, useContext, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  APPEARANCE_KEY,
  COLOR_MODE_KEY,
  applyTheme,
  readAppearance,
  readColorMode,
  type Appearance,
  type ColorMode,
} from "@/shared/theme-preferences";

interface ThemeState {
  theme: ColorMode;
  setTheme: (theme: ColorMode) => void;
  appearance: Appearance;
  setAppearance: (appearance: Appearance) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preference still applies on the current page.
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, updateTheme] = useState(readColorMode);
  const [appearance, updateAppearance] = useState(readAppearance);

  useLayoutEffect(() => {
    applyTheme(appearance, theme);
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
