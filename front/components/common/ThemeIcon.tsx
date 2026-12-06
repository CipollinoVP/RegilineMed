import { useEffect, useId, useRef, useState } from "react";
import { Rive, RuntimeLoader } from "@rive-app/canvas-lite";
import wasmUrl from "@rive-app/canvas-lite/rive.wasm?url";
import fallbackWasmUrl from "@rive-app/canvas-lite/rive_fallback.wasm?url";
import { Moon, Sun } from "lucide-react";
import animationUrl from "@/assets/theme-toggle/theme-toggle.riv?url";

RuntimeLoader.setWasmUrl(wasmUrl);
RuntimeLoader.setWasmFallbackUrl(fallbackWasmUrl);

const animation = "Morph";
const duration = 420;

export function ThemeIcon({ showSun }: { showSun: boolean }) {
  const tintId = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const position = useRef(showSun ? 0 : 1);
  const [rive, setRive] = useState<Rive | null>(null);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;

    let active = true;
    let observer: ResizeObserver | undefined;
    const instance = new Rive({
      src: animationUrl,
      canvas: surface,
      animations: animation,
      autoplay: false,
      shouldDisableRiveListeners: true,
      onLoad: () => {
        if (!active || !instance.animationNames.includes(animation)) return;
        instance.resizeDrawingSurfaceToCanvas();
        instance.scrub(animation, position.current);
        observer = new ResizeObserver(() => instance.resizeDrawingSurfaceToCanvas());
        observer.observe(surface);
        setRive(instance);
      },
    });

    return () => {
      active = false;
      observer?.disconnect();
      instance.cleanup();
    };
  }, []);

  useEffect(() => {
    const target = showSun ? 0 : 1;
    if (!rive || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      position.current = target;
      rive?.scrub(animation, target);
      return;
    }

    const from = position.current;
    rive.scrub(animation, from);
    if (from === target) return;

    const start = performance.now();
    const travelDuration = duration * Math.abs(target - from);
    let frame: number;
    const draw = (now: number) => {
      const progress = Math.min((now - start) / travelDuration, 1);
      const eased = progress * progress * (3 - 2 * progress);
      position.current = from + (target - from) * eased;
      rive.scrub(animation, position.current);
      if (progress < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [rive, showSun]);

  const FallbackIcon = showSun ? Sun : Moon;
  return (
    <span aria-hidden="true" className="pointer-events-none relative grid size-6 place-items-center">
      <svg className="absolute size-0">
        <defs>
          <filter id={tintId} colorInterpolationFilters="sRGB">
            <feFlood floodColor="currentColor" />
            <feComposite in2="SourceAlpha" operator="in" />
          </filter>
        </defs>
      </svg>
      {!rive && <FallbackIcon className="absolute size-5" />}
      <canvas
        ref={canvas}
        width={24}
        height={24}
        className="absolute size-6"
        style={{ filter: `url(#${tintId})`, visibility: rive ? "visible" : "hidden" }}
      />
    </span>
  );
}
