import { useEffect, useRef } from "react";

type Options = {
  /** Пауза между соседними карточками, мс. */
  step?: number;
  /** Максимальная задержка, чтобы длинные списки не «тянулись». */
  maxDelay?: number;
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Поочерёдное появление элементов с атрибутом data-reveal внутри контейнера.
 * Элементы, одновременно попавшие в экран, появляются по очереди с шагом `step`;
 * при прокрутке (на телефоне — по одной карточке) каждая появляется, когда до неё доходят.
 *
 * Служебные data-revealed / data-reveal-ready ставятся напрямую в DOM: React их не трогает,
 * поэтому перерисовка не «прячет» уже показанные карточки.
 *
 * `deps` — когда меняется набор карточек (фильтр, загрузка), новые тоже анимируются.
 */
export function useStaggerReveal<T extends HTMLElement = HTMLElement>(
  deps: unknown[] = [],
  { step = 90, maxDelay = 450 }: Options = {}
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])"));
    if (items.length === 0) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      items.forEach((el) => el.setAttribute("data-revealed", ""));
      return;
    }

    root.setAttribute("data-reveal-ready", "");

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          // порядок появления = порядок в разметке
          .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

        visible.forEach((el, i) => {
          el.style.setProperty("--reveal-delay", `${Math.min(i * step, maxDelay)}ms`);
          el.setAttribute("data-revealed", "");
          observer.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
