import axios, { AxiosError } from "axios";

/**
 * Адрес бэкенда. Задаётся переменной VITE_API_URL в front/.env,
 * по умолчанию — локальный сервер на порту 1106.
 */
export const API_URL: string = (
  import.meta.env.VITE_API_URL || "http://localhost:1106"
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { "Content-Type": "application/json" },
});

export type ProductType = "analyzer" | "reagent";

/** Строки таблицы: первая строка — заголовок. */
export type TableData = string[][];

export interface ProductListItem {
  id: number;
  type_product: ProductType;
  name: string;
  short_title?: string | null;
  photo: string;
  announce: string;
}

export interface ProductDetail {
  id: number;
  type_product: ProductType;
  photo: string;
  /** Дополнительные фото (пути media/...), в порядке показа. */
  add_photo: string[];
  /** Ссылка на плеер Yandex Cloud Video или null. */
  video: string | null;
  /** Приказ: ссылка (http/https) и её текст; оба могут быть null. */
  order_url: string | null;
  order_title: string | null;
  name: string;
  short_title?: string | null;
  announce: string;
  short_description: string;
  register_number: string;
  description: string;
  principle?: string;
  preferences: TableData;
  characteristics: TableData;
  tasks: TableData;
  ranges?: TableData;
  tech_characteristics?: TableData;
}

/** Полный адрес фото товара (бэкенд хранит относительный путь media/...). */
export function mediaUrl(path?: string | null): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_URL}/${path.replace(/^\/+/, "")}`;
}

const VIDEO_HOST = "runtime.video.cloud.yandex.net";

/** Ссылка на плеер Yandex Cloud Video, если она корректна, иначе null. */
export function safeVideoUrl(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || u.hostname !== VIDEO_HOST || !u.pathname.startsWith("/player/")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Внешняя ссылка, если это http(s), иначе null — в href не попадёт javascript: и подобное. */
export function safeExternalUrl(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Ссылка на страницу товара. */
export function productUrl(type: ProductType, id: number): string {
  return `/страница-товара?type=${type}&id=${id}`;
}

export async function getProducts(): Promise<ProductListItem[]> {
  const { data } = await api.get<ProductListItem[]>("/api/get_products/all");
  return Array.isArray(data) ? data : [];
}

export async function getProduct(type: ProductType, id: number): Promise<ProductDetail> {
  const { data } = await api.get<ProductDetail>(`/api/get_product/${type}/${id}`);
  return data;
}

export type MailSource = "main" | "contacts" | "product" | "callback";

export interface MailPayload {
  name: string;
  phone: string;
  email?: string;
  organization?: string;
  commentary?: string;
  product?: string;
  /** Скрытое поле-ловушка для ботов, у людей всегда пустое. */
  website?: string;
  /** Ознакомлен с политикой обработки персональных данных. */
  agree_policy?: boolean;
  /** Дал согласие на обработку персональных данных. */
  agree_terms?: boolean;
}

export async function sendMail(source: MailSource, payload: MailPayload): Promise<void> {
  await api.post(`/api/send_mail_from_${source}`, payload);
}

/** Понятный текст ошибки для пользователя. */
export function errorMessage(err: unknown): string {
  const e = err as AxiosError<any>;
  const status = e?.response?.status;
  if (status === 429) return "Слишком много заявок. Пожалуйста, попробуйте позже.";
  if (status === 422) {
    const detail = e.response?.data?.detail;
    const loc: string | undefined = Array.isArray(detail) ? detail[0]?.loc?.slice(-1)[0] : undefined;
    const fields: Record<string, string> = {
      name: "имя",
      phone: "телефон",
      email: "email",
      organization: "организацию",
      commentary: "комментарий",
    };
    return loc && fields[loc]
      ? `Проверьте поле «${fields[loc]}».`
      : "Проверьте правильность заполнения полей.";
  }
  if (typeof e?.response?.data?.error === "string") return e.response.data.error;
  if (!e?.response) return "Нет связи с сервером. Проверьте подключение и попробуйте ещё раз.";
  return "Не удалось отправить заявку. Пожалуйста, попробуйте позже.";
}
