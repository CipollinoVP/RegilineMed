import { useEffect, useRef, useState } from "react";
import {
  api,
  extractVideoUrl,
  normalizeOrderUrl,
  mediaUrl,
  LABELS,
  MULTILINE,
  SHORT_TITLE_PLACEHOLDER,
  TABLE_FIELDS,
  TEXT_FIELDS,
  TYPE_LABELS,
  API_URL,
} from "./api.js";
import TableEditor from "./TableEditor.jsx";

const PHOTO_ACCEPT = "image/png,image/jpeg,image/webp,image/gif";

const SESSION_KEY = "rm_admin_auth";

function loadAuth() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [auth, setAuth] = useState(loadAuth);
  // editing: null — список; { type, id } — редактирование; { type, id: null } — новый товар
  const [editing, setEditing] = useState(null);

  const logout = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ничего
    }
    setAuth(null);
    setEditing(null);
  };

  if (!auth) {
    return (
      <Login
        onLogin={(a) => {
          try {
            // только на время вкладки, после закрытия нужно войти снова
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(a));
          } catch {
            // хранилище недоступно — просто держим в памяти
          }
          setAuth(a);
        }}
      />
    );
  }

  return (
    <div className="layout">
      <header className="topbar">
        <strong>Ridgeline Med · товары</strong>
        <span className="muted small">{API_URL}</span>
        <button type="button" onClick={logout}>Выйти</button>
      </header>
      <main>
        {editing ? (
          <ProductForm
            key={`${editing.type}-${editing.id ?? "new"}`}
            auth={auth}
            type={editing.type}
            id={editing.id}
            onDone={() => setEditing(null)}
            onAuthError={logout}
            onCreated={(type, id) => setEditing({ type, id })}
          />
        ) : (
          <ProductList auth={auth} onEdit={setEditing} onAuthError={logout} />
        )}
      </main>
    </div>
  );
}

/* ----------------------------- Вход ----------------------------- */

function Login({ onLogin }) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.checkAccess({ login, password });
      onLogin({ login, password });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="login card" onSubmit={submit}>
      <h1>Вход в админку</h1>
      {error && <div className="error">{error}</div>}
      <label>
        Логин
        <input value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        Пароль
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>
      <button type="submit" className="primary" disabled={busy}>
        {busy ? "Проверка..." : "Войти"}
      </button>
    </form>
  );
}

/* ----------------------------- Список ----------------------------- */

function ProductList({ auth, onEdit, onAuthError }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const load = async () => {
    setError("");
    try {
      setItems(await api.list());
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (p) => {
    if (!confirm(`Удалить «${p.name}»? Это нельзя отменить.`)) return;
    try {
      await api.remove(auth, p.type_product, p.id);
      setItems((list) => list.filter((x) => !(x.id === p.id && x.type_product === p.type_product)));
    } catch (err) {
      if (err.status === 403) return onAuthError();
      alert(err.message);
    }
  };

  const q = query.trim().toLowerCase();
  const visible = (items || []).filter(
    (p) =>
      (filter === "all" || p.type_product === filter) &&
      (!q || p.name.toLowerCase().includes(q) || (p.announce || "").toLowerCase().includes(q))
  );

  return (
    <section>
      <div className="list-head">
        <h1>Товары</h1>
        <div className="toolbar">
          <button type="button" className="primary" onClick={() => onEdit({ type: "analyzer", id: null })}>
            + Анализатор
          </button>
          <button type="button" className="primary" onClick={() => onEdit({ type: "reagent", id: null })}>
            + Реагент
          </button>
        </div>
      </div>

      <div className="toolbar filters">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Все</option>
          <option value="analyzer">Анализаторы</option>
          <option value="reagent">Реагенты</option>
        </select>
        <input placeholder="Поиск по названию" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button type="button" onClick={load}>Обновить</button>
      </div>

      {error && <div className="error">{error}</div>}
      {items === null && !error && <p className="muted">Загрузка...</p>}
      {items && visible.length === 0 && <p className="muted">Ничего нет.</p>}

      {visible.length > 0 && (
        <table className="list">
          <thead>
            <tr>
              <th>Фото</th>
              <th>Тип</th>
              <th>ID</th>
              <th>Название</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={`${p.type_product}-${p.id}`}>
                <td>{p.photo && <img src={mediaUrl(p.photo)} alt="" className="thumb" />}</td>
                <td>{TYPE_LABELS[p.type_product]}</td>
                <td>{p.id}</td>
                <td>
                  <div>{p.name}</div>
                  {p.announce && <div className="muted small">{p.announce}</div>}
                </td>
                <td className="actions">
                  <button type="button" onClick={() => onEdit({ type: p.type_product, id: p.id })}>
                    Изменить
                  </button>
                  <button type="button" className="danger" onClick={() => remove(p)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/* ----------------------------- Форма товара ----------------------------- */

function emptyProduct(type) {
  const data = Object.fromEntries(TEXT_FIELDS[type].map((f) => [f, ""]));
  const tables = Object.fromEntries(TABLE_FIELDS[type].map((f) => [f, []]));
  return { data, tables, photo: "", video: "", order_url: "", order_title: "", extra: [] };
}

function fromApi(type, d) {
  return {
    data: Object.fromEntries(TEXT_FIELDS[type].map((f) => [f, d[f] ?? ""])),
    tables: Object.fromEntries(TABLE_FIELDS[type].map((f) => [f, Array.isArray(d[f]) ? d[f] : []])),
    photo: d.photo,
    video: d.video || "",
    order_url: d.order_url || "",
    order_title: d.order_title || "",
    // доп. фото: уже загруженные ({path}) и новые ({file, url}) в одном списке, порядок = порядок показа
    extra: (d.add_photo || []).map((path) => ({ key: path, path })),
  };
}

let newKey = 0;

function ProductForm({ auth, type, id, onDone, onAuthError, onCreated }) {
  const isNew = id == null;
  const [product, setProduct] = useState(isNew ? emptyProduct(type) : null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const objectUrls = useRef(new Set());

  useEffect(() => {
    if (isNew) return;
    api
      .get(type, id)
      .then((d) => setProduct(fromApi(type, d)))
      .catch((err) => setError(err.message));
  }, [type, id, isNew]);

  // освобождаем превью выбранных файлов при уходе со страницы
  useEffect(() => () => objectUrls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const preview = (file) => {
    const url = URL.createObjectURL(file);
    objectUrls.current.add(url);
    return url;
  };
  const touch = () => setDirty(true);

  const setField = (field, value) => {
    setProduct((p) => ({ ...p, data: { ...p.data, [field]: value } }));
    touch();
  };
  const setTable = (field, rows) => {
    setProduct((p) => ({ ...p, tables: { ...p.tables, [field]: rows } }));
    touch();
  };
  const setVideo = (value) => {
    setProduct((p) => ({ ...p, video: value }));
    touch();
  };
  const setOrder = (field, value) => {
    setProduct((p) => ({ ...p, [field]: value }));
    touch();
  };
  const pickPhoto = (e) => {
    const file = e.target.files?.[0] || null;
    setPhotoFile(file);
    setPhotoPreview(file ? preview(file) : "");
    touch();
  };
  const addExtra = (files) => {
    const items = [...files].map((file) => ({ key: `new-${++newKey}`, file, url: preview(file) }));
    if (!items.length) return;
    setProduct((p) => ({ ...p, extra: [...p.extra, ...items] }));
    touch();
  };
  const removeExtra = (key) => {
    setProduct((p) => ({ ...p, extra: p.extra.filter((x) => x.key !== key) }));
    touch();
  };
  const moveExtra = (key, dir) => {
    setProduct((p) => {
      const list = [...p.extra];
      const i = list.findIndex((x) => x.key === key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return p;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...p, extra: list };
    });
    touch();
  };

  const back = () => {
    if (dirty && !confirm("Есть несохранённые изменения. Выйти без сохранения?")) return;
    onDone();
  };

  const save = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!product.data.name.trim()) return setError("Укажите название");
    if (isNew && !photoFile) return setError("Выберите титульное фото");

    const videoUrl = extractVideoUrl(product.video);
    if (product.video.trim() && !videoUrl) {
      return setError("Ссылка на видео должна вести на плеер Yandex Cloud Video (https://runtime.video.cloud.yandex.net/player/...)");
    }
    const orderUrl = normalizeOrderUrl(product.order_url);
    if (orderUrl === false) return setError("Ссылка на приказ должна начинаться с http:// или https://");
    const data = {
      ...product.data,
      video: videoUrl,
      order_url: orderUrl,
      order_title: product.order_title.trim() || null,
    };

    // Сервер добавляет новые фото в конец списка, поэтому после сохранения
    // восстанавливаем нужный порядок вторым запросом, если новые стоят не в конце.
    const existing = product.extra.filter((x) => x.path).map((x) => x.path);
    const newOnes = product.extra.filter((x) => x.file);
    const newOnlyAtEnd = product.extra.findIndex((x) => x.file) === -1 ||
      product.extra.slice(product.extra.findIndex((x) => x.file)).every((x) => x.file);

    setSaving(true);
    try {
      let productId = id;
      if (isNew) {
        const res = await api.create(auth, type, data, product.tables, photoFile, newOnes.map((x) => x.file));
        productId = res.id;
      } else {
        await api.update(auth, type, id, data, product.tables, photoFile, existing, newOnes.map((x) => x.file));
      }

      if (!newOnlyAtEnd && newOnes.length) {
        const saved = await api.get(type, productId);
        const uploaded = saved.add_photo.slice(saved.add_photo.length - newOnes.length);
        const byKey = new Map(newOnes.map((x, i) => [x.key, uploaded[i]]));
        const order = product.extra.map((x) => x.path || byKey.get(x.key)).filter(Boolean);
        await api.reorderExtra(auth, type, productId, order);
      }

      setDirty(false);
      if (isNew) {
        onCreated(type, productId);
      } else {
        const fresh = await api.get(type, id);
        setProduct(fromApi(type, fresh));
        setPhotoFile(null);
        setPhotoPreview("");
        setMessage("Сохранено");
      }
    } catch (err) {
      if (err.status === 403) return onAuthError();
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!product) {
    return (
      <section>
        <button type="button" onClick={onDone}>← К списку</button>
        {error ? <div className="error">{error}</div> : <p className="muted">Загрузка...</p>}
      </section>
    );
  }

  const photoSrc = photoPreview || mediaUrl(product.photo);
  const videoUrl = extractVideoUrl(product.video);

  return (
    <form onSubmit={save} className="product-form">
      <div className="list-head">
        <button type="button" onClick={back}>← К списку</button>
        <h1>
          {isNew ? `Новый товар: ${TYPE_LABELS[type].toLowerCase()}` : `${TYPE_LABELS[type]} #${id}`}
        </h1>
      </div>

      <section className="card">
        <h2>Основное</h2>
        {TEXT_FIELDS[type].map((field) => (
          <label key={field}>
            {LABELS[field]}
            {field === "name" && <span className="req"> *</span>}
            {MULTILINE.has(field) ? (
              <textarea
                rows={field === "short_description" ? 3 : 6}
                value={product.data[field]}
                onChange={(e) => setField(field, e.target.value)}
              />
            ) : (
              <input
                value={product.data[field]}
                placeholder={field === "short_title" ? SHORT_TITLE_PLACEHOLDER[type] : undefined}
                onChange={(e) => setField(field, e.target.value)}
              />
            )}
          </label>
        ))}
      </section>

      <section className="card">
        <h2>
          Титульное фото{isNew && <span className="req"> *</span>}
        </h2>
        <div className="photo-row">
          {photoSrc ? <img src={photoSrc} alt="" className="photo" /> : <div className="photo empty">нет фото</div>}
          <div>
            <input type="file" accept={PHOTO_ACCEPT} onChange={pickPhoto} />
            <p className="hint">jpg, png, webp или gif. {!isNew && "Старое фото будет заменено."}</p>
          </div>
        </div>
      </section>

      <ExtraPhotos items={product.extra} onAdd={addExtra} onRemove={removeExtra} onMove={moveExtra} />

      <section className="card">
        <h2>Видео «Пример работы»</h2>
        <label>
          Ссылка на плеер Yandex Cloud Video
          <textarea
            rows={2}
            value={product.video}
            placeholder="https://runtime.video.cloud.yandex.net/player/video/..."
            onChange={(e) => setVideo(e.target.value)}
          />
        </label>
        <p className="hint">
          Можно вставить ссылку или целиком код вставки iframe из Cloud Video. Пустое поле — блока видео на сайте не будет.
        </p>
        {product.video.trim() && !videoUrl && (
          <div className="error">Это не ссылка на плеер Yandex Cloud Video</div>
        )}
        {videoUrl && (
          <div className="video-preview">
            <iframe
              src={videoUrl}
              title="Превью видео"
              frameBorder="0"
              scrolling="no"
              allowFullScreen
              allow="autoplay; fullscreen; encrypted-media; accelerometer; gyroscope; picture-in-picture; clipboard-write; web-share; screen-wake-lock"
            />
          </div>
        )}
      </section>

      <section className="card">
        <h2>Приказ</h2>
        <label>
          Ссылка на приказ
          <input
            type="url"
            value={product.order_url}
            placeholder="https://..."
            onChange={(e) => setOrder("order_url", e.target.value)}
          />
        </label>
        <label>
          Название приказа (текст ссылки)
          <input value={product.order_title} onChange={(e) => setOrder("order_title", e.target.value)} />
        </label>
        <p className="hint">
          Пустая ссылка — карточки приказа на сайте не будет. Без названия ссылка подпишется «Открыть приказ».
        </p>
        {product.order_url.trim() && normalizeOrderUrl(product.order_url) === false && (
          <div className="error">Ссылка должна начинаться с http:// или https://</div>
        )}
      </section>

      <section className="card">
        <h2>Таблицы</h2>
        {TABLE_FIELDS[type].map((field) => (
          <TableEditor
            key={field}
            label={LABELS[field]}
            rows={product.tables[field]}
            onChange={(rows) => setTable(field, rows)}
          />
        ))}
      </section>

      <div className="savebar">
        {error && <span className="error inline">{error}</span>}
        {message && !dirty && <span className="ok">{message}</span>}
        {dirty && <span className="muted small">Есть несохранённые изменения</span>}
        <button type="submit" className="primary" disabled={saving}>
          {saving ? "Сохранение..." : isNew ? "Создать" : "Сохранить"}
        </button>
      </div>
    </form>
  );
}

/* ----------------------------- Дополнительные фото ----------------------------- */

function ExtraPhotos({ items, onAdd, onRemove, onMove }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    const files = [...(e.dataTransfer?.files || [])].filter((f) => f.type.startsWith("image/"));
    onAdd(files);
  };

  return (
    <section className="card">
      <h2>Дополнительные фото {items.length > 0 && <span className="muted small">({items.length})</span>}</h2>
      <p className="hint" style={{ marginTop: "-0.6rem", marginBottom: "0.9rem" }}>
        На сайте листаются вместе с титульным, в этом порядке.
      </p>

      {items.length > 0 && (
        <div className="extra-grid">
          {items.map((x, i) => (
            <div key={x.key} className={`extra-item${x.file ? " is-new" : ""}`}>
              <img src={x.url || mediaUrl(x.path)} alt="" />
              {x.file && <span className="badge">новое</span>}
              <div className="extra-tools">
                <button type="button" className="icon" title="Левее" disabled={i === 0} onClick={() => onMove(x.key, -1)}>←</button>
                <button type="button" className="icon" title="Правее" disabled={i === items.length - 1} onClick={() => onMove(x.key, 1)}>→</button>
                <button type="button" className="icon danger" title="Убрать" onClick={() => onRemove(x.key)}>×</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        className={`dropzone${over ? " over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <button type="button" onClick={() => inputRef.current?.click()}>+ Добавить фото</button>
        <span className="muted small">или перетащите файлы сюда. Можно выбрать сразу несколько.</span>
        <input
          ref={inputRef}
          type="file"
          accept={PHOTO_ACCEPT}
          multiple
          hidden
          onChange={(e) => {
            onAdd(e.target.files || []);
            e.target.value = "";
          }}
        />
      </div>
      <p className="hint">Убранные фото удалятся с сервера после сохранения.</p>
    </section>
  );
}
