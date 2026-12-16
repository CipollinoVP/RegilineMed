// Работа с бэкендом. Логин и пароль передаются в каждом изменяющем запросе.

export const API_URL = "https://ridgelinemed.ru";

export const TEXT_FIELDS = {
  analyzer: ["name", "short_title", "announce", "short_description", "register_number", "description"],
  reagent: ["name", "short_title", "announce", "short_description", "register_number", "description", "principle"],
};

export const TABLE_FIELDS = {
  analyzer: ["preferences", "characteristics", "tasks", "ranges", "tech_characteristics"],
  reagent: ["preferences", "characteristics", "tasks"],
};

export const LABELS = {
  name: "Название",
  short_title: "Короткий заголовок (подпись типа на карточке)",
  announce: "Анонс (в списке товаров)",
  short_description: "Краткое описание",
  register_number: "Регистрационное удостоверение",
  description: "Описание",
  principle: "Принцип метода",
  preferences: "Преимущества",
  characteristics: "Характеристики",
  tasks: "Решаемые задачи",
  ranges: "Диапазоны измерений",
  tech_characteristics: "Технические характеристики",
};

export const MULTILINE = new Set(["short_description", "description", "principle"]);

export const TYPE_LABELS = { analyzer: "Анализатор", reagent: "Реагент" };

/** Что бэкенд подставит в short_title, если оставить поле пустым. */
export const SHORT_TITLE_PLACEHOLDER = { analyzer: "Пусто — «Анализатор»", reagent: "Пусто — не задан" };

export const VIDEO_HOST = "runtime.video.cloud.yandex.net";

/**
 * Ссылка на плеер Yandex Cloud Video из того, что вставил пользователь:
 * сама ссылка или код iframe из консоли Cloud Video. Некорректное — null.
 */
export function extractVideoUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  const m = raw.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
  const candidate = (m ? m[1] : raw).replace(/&amp;/g, "&");
  try {
    const u = new URL(candidate);
    if (u.protocol !== "https:" || u.hostname !== VIDEO_HOST || !u.pathname.startsWith("/player/")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Ссылка на приказ: пусто -> null, иначе только http(s); некорректное -> false. */
export function normalizeOrderUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:" ? raw : false;
  } catch {
    return false;
  }
}

export function mediaUrl(path) {
  if (!path) return "";
  return `${API_URL}/${String(path).replace(/^\/+/, "")}`;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(API_URL + path, options);
  } catch {
    // Сюда же попадает блокировка CORS: сервер ответил, но браузер не отдал ответ странице
    throw new ApiError(
      `Не удалось получить ответ от ${API_URL}. Сервер недоступен или не разрешает запросы ` +
        `с ${window.location.origin} (проверьте ADMIN_ORIGINS / FRONTEND_ORIGINS на бэкенде).`,
      0
    );
  }
  let body = null;
  try {
    body = await res.json();
  } catch {
    // пустой или не-json ответ
  }
  if (!res.ok) {
    const msg =
      (body && typeof body.error === "string" && body.error) ||
      (res.status === 403 ? "Неверный логин или пароль" : `Ошибка сервера (${res.status})`);
    throw new ApiError(msg === "No access" ? "Неверный логин или пароль" : msg, res.status);
  }
  return body;
}

function authForm(auth) {
  const fd = new FormData();
  fd.append("login", auth.login);
  fd.append("password", auth.password);
  return fd;
}

/** Таблица -> csv (разделитель ;, все ячейки в кавычках). */
export function tableToCsv(rows) {
  return rows
    .map((r) => r.map((c) => '"' + String(c ?? "").replace(/"/g, '""') + '"').join(";"))
    .join("\r\n");
}

function appendTables(fd, type, tables) {
  for (const field of TABLE_FIELDS[type]) {
    // пустые строки отбрасываем; пустая таблица отправляется пустым файлом и очищает поле
    const rows = (tables[field] || []).filter((r) => r.some((c) => String(c).trim()));
    fd.append(field, new File([tableToCsv(rows)], `${field}.csv`, { type: "text/csv" }));
  }
}

export const api = {
  checkAccess: (auth) => request("/api/check_access", { method: "POST", body: authForm(auth) }),

  list: () => request("/api/get_products/all"),

  get: (type, id) => request(`/api/get_product/${type}/${id}`),

  /** extraFiles — новые дополнительные фото (File[]). */
  create(auth, type, data, tables, photo, extraFiles = []) {
    const fd = authForm(auth);
    fd.append("type_product", type);
    fd.append("data", JSON.stringify(data));
    fd.append("photo", photo);
    for (const f of extraFiles) fd.append("add_photos", f);
    appendTables(fd, type, tables);
    return request("/api/add_product/", { method: "POST", body: fd });
  },

  /**
   * keepExtra — уже загруженные доп. фото, которые остаются (в нужном порядке),
   * extraFiles — новые доп. фото, добавляются в конец.
   */
  update(auth, type, id, data, tables, photo, keepExtra = [], extraFiles = []) {
    const fd = authForm(auth);
    fd.append("data", JSON.stringify(data));
    if (photo) fd.append("photo", photo);
    fd.append("add_photo_keep", JSON.stringify(keepExtra));
    for (const f of extraFiles) fd.append("add_photos", f);
    appendTables(fd, type, tables);
    return request(`/api/edit_product/${type}/${id}`, { method: "PUT", body: fd });
  },

  /** Задать порядок доп. фото (только уже загруженные пути). */
  reorderExtra(auth, type, id, order) {
    const fd = authForm(auth);
    fd.append("add_photo_keep", JSON.stringify(order));
    return request(`/api/edit_product/${type}/${id}`, { method: "PUT", body: fd });
  },

  remove: (auth, type, id) =>
    request(`/api/delete_product/${type}/${id}`, { method: "DELETE", body: authForm(auth) }),
};
