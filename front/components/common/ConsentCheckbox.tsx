import type { MouseEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Адреса документов по персональным данным.
 * Пока документов нет — "#": ссылки видны, но никуда не ведут.
 * Когда тексты появятся, достаточно поменять адреса здесь.
 */
export const PD_POLICY_URL = "#";
export const PD_CONSENT_URL = "#";

/** Ссылка на документ внутри подписи чекбокса: другим цветом, без подчёркивания. */
export function ConsentLink({ href, children }: { href: string; children: ReactNode }) {
  const isPlaceholder = !href || href === "#";
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // пока документа нет — не прыгаем наверх страницы и не переключаем чекбокс
    if (isPlaceholder) e.preventDefault();
  };
  return (
    <a
      href={href || "#"}
      onClick={onClick}
      target={isPlaceholder ? undefined : "_blank"}
      rel={isPlaceholder ? undefined : "noopener noreferrer"}
      className="text-primary no-underline transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
    >
      {children}
    </a>
  );
}

interface ConsentCheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Подсветить как незаполненный (после попытки отправки). */
  invalid?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Чекбокс в стиле сайта: внутри — настоящий input (клавиатура, экранные дикторы),
 * снаружи — золотая заливка и плавно прорисовывающаяся галочка.
 */
export default function ConsentCheckbox({ id, checked, onChange, invalid, children, className }: ConsentCheckboxProps) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <span className="consent-box relative mt-0.5 inline-flex size-5 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={invalid || undefined}
          className="absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-md border border-input bg-background/40 transition-[background-color,border-color,box-shadow] duration-300 ease-out checked:border-primary checked:bg-primary hover:border-primary/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-[invalid=true]:border-destructive aria-[invalid=true]:shadow-[0_0_0_3px_hsl(12_60%_62%/0.25)]"
        />
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="consent-check pointer-events-none absolute inset-0 m-auto size-3.5 text-primary-foreground"
        >
          <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <label htmlFor={id} className="cursor-pointer select-none text-sm leading-snug text-foreground/90">
        {children}
      </label>
    </div>
  );
}
