import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logo}
      alt="Ridgeline Med"
      className={cn(
        "h-12 w-auto origin-center motion-safe:transition-transform motion-safe:duration-200",
        "motion-safe:group-hover/logo:scale-[1.035] motion-safe:group-focus-visible/logo:scale-[1.035]",
        className,
      )}
    />
  );
}

export default Logo;
