import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";

/** Круглая кнопка смены темы: солнце в тёмной теме (включить светлую), луна — в светлой. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const toLight = theme === "dark";
  const label = toLight ? "Включить светлую тему" : "Включить тёмную тему";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border/70 bg-background/40 text-foreground transition-colors duration-200 hover:text-primary hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {/* обе иконки в одном месте: одна плавно сменяет другую */}
      <Sun
        aria-hidden="true"
        className={cn(
          "absolute size-5 transition-[opacity,transform] duration-300 motion-reduce:transition-none",
          toLight ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-50"
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          "absolute size-5 transition-[opacity,transform] duration-300 motion-reduce:transition-none",
          toLight ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
        )}
      />
    </button>
  );
}

export default ThemeToggle;
