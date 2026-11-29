import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return <img src={logo} alt="Ridgeline Med" className={cn("h-12 w-auto", className)} />;
}

export default Logo;
