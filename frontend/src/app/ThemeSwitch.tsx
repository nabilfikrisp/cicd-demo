import { useTheme } from "@/components/theme-provider";
import { Label } from "@/components/ui/label";

export function ThemeSwitch() {
  const { theme, setTheme, appearance, setAppearance } = useTheme();

  return (
    <div className="flex flex-wrap items-center gap-x-4">
      <Label
        htmlFor="theme"
        className="inline-flex min-h-11 items-center gap-2 theme-title-option"
      >
        Theme
        <select
          id="theme"
          name="theme"
          value={appearance}
          onChange={(event) =>
            setAppearance(event.target.value === "modern" ? "modern" : "retro")
          }
          className="min-h-8 cursor-pointer theme-title-select ps-2 pe-1"
        >
          <option value="retro">Retro</option>
          <option value="modern">Modern</option>
        </select>
      </Label>

      <Label
        htmlFor="dark-mode"
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 theme-title-option"
      >
        <input
          id="dark-mode"
          name="dark-mode"
          type="checkbox"
          checked={theme === "dark"}
          onChange={(event) =>
            setTheme(event.target.checked ? "dark" : "light")
          }
          className="size-4 shrink-0 cursor-pointer theme-title-checkbox"
        />
        Dark mode
      </Label>
    </div>
  );
}
