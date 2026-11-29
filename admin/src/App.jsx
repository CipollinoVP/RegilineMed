import { useEffect, useState } from "react";
import {
  api,
  mediaUrl,
  LABELS,
  MULTILINE,
  TABLE_FIELDS,
  TEXT_FIELDS,
  TYPE_LABELS,
  API_URL,
} from "./api.js";
import TableEditor from "./TableEditor.jsx";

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
  return { data, tables, photo: "" };
}

function ProductForm({ auth, type, id, onDone, onAuthError, onCreated }) {
  const isNew = id == null;
  const [product, setProduct] = useState(isNew ? emptyProduct(type) : null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api
      .get(type, id)
      .then((d) =>
        setProduct({
          data: Object.fromEntries(TEXT_FIELDS[type].map((f) => [f, d[f] ?? ""])),
          tables: Object.fromEntries(TABLE_FIELDS[type].map((f) => [f, Array.isArray(d[f]) ? d[f] : []])),
          photo: d.photo,
        })
      )
      .catch((err) => setError(err.message));
  }, [type, id, isNew]);

  useEffect(() => () => photoPreview && URL.revokeObjectURL(photoPreview), [photoPreview]);

  const setField = (field, value) => {
    setProduct((p) => ({ ...p, data: { ...p.data, [field]: value } }));
    setDirty(true);
  };
  const setTable = (field, rows) => {
    setProduct((p) => ({ ...p, tables: { ...p.tables, [field]: rows } }));
    setDirty(true);
  };
  const pickPhoto = (e) => {
    const file = e.target.files?.[0] || null;
    setPhotoFile(file);
    setPhotoPreview(file ? URL.createObjectURL(file) : "");
    setDirty(true);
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
    if (isNew && !photoFile) return setError("Выберите фото");

    setSaving(true);
    try {
      if (isNew) {
        const res = await api.create(auth, type, product.data, product.tables, photoFile);
        setDirty(false);
        onCreated(type, res.id);
      } else {
        await api.update(auth, type, id, product.data, product.tables, photoFile);
        const fresh = await api.get(type, id);
        setProduct((p) => ({ ...p, photo: fresh.photo }));
        setPhotoFile(null);
        setPhotoPreview("");
        setDirty(false);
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
              <input value={product.data[field]} onChange={(e) => setField(field, e.target.value)} />
            )}
          </label>
        ))}
      </section>

      <section className="card">
        <h2>
          Фото{isNew && <span className="req"> *</span>}
        </h2>
        <div className="photo-row">
          {photoSrc ? <img src={photoSrc} alt="" className="photo" /> : <div className="photo empty">нет фото</div>}
          <div>
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pickPhoto} />
            <p className="hint">jpg, png, webp или gif. {!isNew && "Старое фото будет заменено."}</p>
          </div>
        </div>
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
