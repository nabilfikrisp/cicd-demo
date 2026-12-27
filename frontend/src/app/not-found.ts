import {
  applyTheme,
  readAppearance,
  readColorMode,
} from "@/shared/theme-preferences";

applyTheme(readAppearance(), readColorMode());
