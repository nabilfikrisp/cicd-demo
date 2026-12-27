export const COLOR_MODE_KEY = "cicd-demo-theme";
export const APPEARANCE_KEY = "cicd-demo-appearance";

export type ColorMode = "dark" | "light";
export type Appearance = "retro" | "modern";

function readPreference(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function readColorMode(): ColorMode {
  return readPreference(COLOR_MODE_KEY) === "dark" ? "dark" : "light";
}

export function readAppearance(): Appearance {
  return readPreference(APPEARANCE_KEY) === "modern" ? "modern" : "retro";
}

export function applyTheme(appearance: Appearance, theme: ColorMode) {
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
}
