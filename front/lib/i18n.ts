/**
 * Простой помощник для переводов. Сайт сейчас одноязычный (ru), поэтому
 * функции возвращают текст из каталога в locales/index.ts, а если его нет —
 * исходный текст.
 */
import { createElement, Fragment, type ReactNode } from "react";
import "./i18n.css";
import { CATALOGS, LANGUAGES, MAIN_LANGUAGE } from "../locales/index";

type Part = (children?: ReactNode) => ReactNode;

const STORAGE_KEY = "site_lang";
const TAG = /<(\/?)(\d+)\s*(\/?)>/g;

function readStored(): string | null {
  try {
    return typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

const stored = readStored();
const ACTIVE_LANGUAGE = stored && LANGUAGES.includes(stored) ? stored : MAIN_LANGUAGE;

function translation(key: string): string | undefined {
  return CATALOGS[ACTIVE_LANGUAGE]?.[key]?.text;
}

/** Код активного языка. */
export function getLanguage(): string {
  return ACTIVE_LANGUAGE;
}

/** Языки сайта, основной первым. */
export function getLanguages(): string[] {
  return [...LANGUAGES];
}

/** Переключить язык (страница перезагружается). */
export function setLanguage(language: string): void {
  if (!LANGUAGES.includes(language) || language === ACTIVE_LANGUAGE) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // хранилище недоступно — переключение не сохранится
  }
  window.location.reload();
}

/** Перевод для `key`, иначе `fallback`. */
export function __t(key: string, fallback: string): string {
  return translation(key) ?? fallback;
}

/** Текст с вложенными элементами: `<1>…</1>` оборачивается в `parts[0]`, `<2/>` — пустой `parts[1]`. */
export function __tr(key: string, fallback: string, parts: Part[]): ReactNode {
  const text = translation(key) ?? fallback;
  const nodes: ReactNode[] = [];
  const stack: { index: number; nodes: ReactNode[] }[] = [];
  let current = nodes;
  let last = 0;

  for (const match of text.matchAll(TAG)) {
    const [tag, closing, digits, selfClosing] = match;
    const index = Number(digits);
    current.push(text.slice(last, match.index));
    last = (match.index ?? 0) + tag.length;
    const part = parts[index - 1];

    if (selfClosing) {
      current.push(typeof part === "function" ? part() : null);
    } else if (!closing) {
      stack.push({ index, nodes: current });
      current = [];
    } else {
      const open = stack.pop();
      if (!open || open.index !== index) return fallback;
      const children = createElement(Fragment, null, ...current);
      current = open.nodes;
      current.push(typeof part === "function" ? part(children) : children);
    }
  }
  if (stack.length) return fallback;
  current.push(text.slice(last));
  return createElement(Fragment, null, ...nodes);
}

/** Текст со значениями: каждый `<n/>` заменяется на `values[n - 1]`. */
export function __ts(key: string, fallback: string, values: unknown[]): string {
  const text = translation(key) ?? fallback;
  return text.replace(TAG, (tag, closing, digits, selfClosing) => {
    const index = Number(digits);
    if (closing || !selfClosing || index < 1 || index > values.length) return tag;
    return String(values[index - 1]);
  });
}
