import { Moon, Sun } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useTheme } from "@/shared/context/theme-provider";
import { useLanguage } from "@/shared/language/language";

export function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  const dark = resolvedTheme === "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="relative scale-95 rounded-full"
      aria-label={t("darkMode")}
      aria-pressed={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      <Sun className="size-[1.2rem] transition-transform motion-reduce:transition-none dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute size-[1.2rem] scale-0 rotate-90 transition-transform motion-reduce:transition-none dark:scale-100 dark:rotate-0" />
    </Button>
  );
}
