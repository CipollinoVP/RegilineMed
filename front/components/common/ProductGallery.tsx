import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  /** Полные адреса картинок, первая — титульная. */
  images: string[];
  alt: string;
  className?: string;
}

/**
 * Галерея товара: большое фото, стрелки, счётчик и лента миниатюр.
 * Листается стрелками, клавишами ← → (когда галерея в фокусе) и свайпом на телефоне.
 */
export default function ProductGallery({ images, alt, className }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const thumbsRef = useRef<HTMLDivElement | null>(null);
  const count = images.length;

  // при смене товара начинаем с титульного фото
  useEffect(() => setIndex(0), [images.join("|")]);

  // держим активную миниатюру в зоне видимости
  useEffect(() => {
    const thumb = thumbsRef.current?.querySelector<HTMLElement>(`[data-thumb="${index}"]`);
    thumb?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [index]);

  if (count === 0) return null;

  const go = (i: number) => setIndex(((i % count) + count) % count);
  const prev = () => go(index - 1);
  const next = () => go(index + 1);

  const onKeyDown = (e: KeyboardEvent) => {
    if (count < 2) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null || count < 2) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
  };

  return (
    <div
      className={cn("bg-card rounded-[50px] border border-border p-3 sm:p-5 shadow-sm", className)}
      role="region"
      aria-roledescription="галерея"
      aria-label={`Фото: ${alt}`}
      tabIndex={count > 1 ? 0 : -1}
      onKeyDown={onKeyDown}
    >
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-[34px] bg-background select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {images.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={count > 1 ? `${alt} — фото ${i + 1} из ${count}` : alt}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 h-full w-full object-contain transition-opacity duration-300",
              i === index ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
          />
        ))}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Предыдущее фото"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex size-10 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm border border-border/60 transition hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Следующее фото"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex size-10 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm border border-border/60 transition hover:bg-background hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <span
              className="absolute bottom-4 right-6 rounded-full bg-background/85 px-2.5 py-0.5 text-xs font-medium text-foreground tabular-nums border border-border/60"
              aria-live="polite"
            >
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div ref={thumbsRef} className="mt-3 flex gap-2 overflow-x-auto px-3 pb-1" role="tablist" aria-label="Миниатюры">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              data-thumb={i}
              aria-selected={i === index}
              aria-label={`Фото ${i + 1}`}
              onClick={() => go(i)}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border bg-background transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i === index ? "border-primary ring-1 ring-primary" : "border-border opacity-70 hover:opacity-100"
              )}
            >
              <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
