// Работа с бэкендом. Логин и пароль передаются в каждом изменяющем запросе.

export const API_URL = "https://vadimcipollino.ru";

export const TEXT_FIELDS = {
  analyzer: ["name", "announce", "short_description", "register_number", "description"],
  reagent: ["name", "announce", "short_description", "register_number", "description", "principle"],
};

export const TABLE_FIELDS = {
  analyzer: ["preferences", "characteristics", "tasks", "ranges", "tech_characteristics"],
  reagent: ["preferences", "characteristics", "tasks"],
};

export const LABELS = {
  name: "Название",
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

  create(auth, type, data, tables, photo) {
    const fd = authForm(auth);
    fd.append("type_product", type);
    fd.append("data", JSON.stringify(data));
    fd.append("photo", photo);
    appendTables(fd, type, tables);
    return request("/api/add_product/", { method: "POST", body: fd });
  },

  update(auth, type, id, data, tables, photo) {
    const fd = authForm(auth);
    fd.append("data", JSON.stringify(data));
    if (photo) fd.append("photo", photo);
    appendTables(fd, type, tables);
    return request(`/api/edit_product/${type}/${id}`, { method: "PUT", body: fd });
  },

  remove: (auth, type, id) =>
    request(`/api/delete_product/${type}/${id}`, { method: "DELETE", body: authForm(auth) }),
};
