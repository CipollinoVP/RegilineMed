import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "@/components/common/Link";
import { cn } from "@/lib/utils";

interface ProductThumbLinkProps {
  to: string;
  src: string;
  alt: string;
  /** Анализаторы крупнее, реагенты заметно меньше — анализаторы главнее. */
  variant?: "analyzer" | "reagent";
  className?: string;
}

/** Внутренний отступ рамки фото по типу товара. */
export const THUMB_PADDING = {
  analyzer: "p-[4%]",
  reagent: "p-[16%]",
} as const;

/** Сколько длится эффект на фото перед переходом, мс. */
const PRESS_DELAY = 250;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Фото товара-ссылка на страницу товара. При клике сначала отрабатывает
 * эффект приближения (на телефоне тоже — по касанию), затем переход.
 * Ctrl/Cmd/Shift-клик и средняя кнопка открывают ссылку как обычно.
 */
export default function ProductThumbLink({ to, src, alt, variant = "analyzer", className }: ProductThumbLinkProps) {
  const navigate = useNavigate();
  const [pressed, setPressed] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (prefersReducedMotion()) {
      navigate(to);
      return;
    }
    if (pressed) return;
    setPressed(true);
    timer.current = window.setTimeout(() => navigate(to), PRESS_DELAY);
  };

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label={`Подробнее: ${alt}`}
      data-pressed={pressed}
      className={cn(
        "product-thumb relative block aspect-[4/3] w-full overflow-hidden rounded-[26px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--pc-ink)/70",
        THUMB_PADDING[variant],
        className
      )}
    >
      <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-contain" />
    </Link>
  );
}
