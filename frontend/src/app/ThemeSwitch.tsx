import { useTheme } from "@/components/theme-provider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();

  return (
    <Label
      htmlFor="dark-mode"
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-window-title-foreground"
    >
      Dark mode
      <Switch
        id="dark-mode"
        checked={theme === "dark"}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        className="data-[state=unchecked]:border-window-title-foreground/70 data-[state=unchecked]:bg-window-title focus-visible:border-window-title-foreground focus-visible:ring-window-title-foreground"
      />
    </Label>
  );
}
