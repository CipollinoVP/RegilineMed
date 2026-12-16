from fastapi import FastAPI, Form, UploadFile, File, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, field_validator
from database import SessionLocal
from models import Analyzer, Reagent
from pathlib import Path
from typing import Optional
import os
from dotenv import load_dotenv
import hashlib
import hmac
import shutil
import json
import csv
import io
import uuid
import re
import time
import logging
import threading
from collections import defaultdict, deque
from html import escape
from urllib.parse import urlsplit, urlunsplit
import aiosmtplib
from email.utils import formataddr, make_msgid, formatdate
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

load_dotenv(Path(__file__).resolve().parent / ".env")
admin_login = os.getenv("ADMIN_NAME") or ""
password_hash = (os.getenv("ADMIN_KEY") or "").lower()
if not admin_login or not password_hash:
    logging.getLogger("ridgelinemed").warning(
        "ADMIN_NAME/ADMIN_KEY не заданы в back/.env — админские ручки будут отвечать 403"
    )

app = FastAPI()

# Фронт ходит на API с другого origin. Список разрешённых адресов — через запятую в .env
FRONTEND_ORIGINS = [
    o.strip() for o in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174"
    ).split(",") if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)

UPLOAD_DIR = Path("media")
UPLOAD_DIR.mkdir(exist_ok=True)
# Фото товаров отдаются по /media/<файл>
app.mount("/media", StaticFiles(directory=UPLOAD_DIR), name="media")

# svg не принимаем: он может содержать скрипты и раздаётся с домена API
ALLOWED_PHOTO_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}

# Текстовые поля, которые берутся из json `data`
TEXT_FIELDS = {
    "reagent": ["name", "announce", "short_description", "register_number", "description", "principle"],
    "analyzer": ["name", "announce", "short_description", "register_number", "description"],
}

# Поля, которые приходят csv-таблицами
CSV_FIELDS = {
    "reagent": ["preferences", "characteristics", "tasks"],
    "analyzer": ["preferences", "characteristics", "tasks", "ranges", "tech_characteristics"],
}

MODELS = {
    "reagent": Reagent,
    "analyzer": Analyzer,
}


class BadRequest(Exception):
    pass


@app.get("/api/get_products/all")
def get_products():
    db = SessionLocal()
    analyzers = db.query(Analyzer).all()
    reagents = db.query(Reagent).all()
    response = []
    for analyzer in analyzers:
        response.append({
            "name": analyzer.name,
            "photo": analyzer.photo_path,
            "announce": analyzer.announce,
            "short_title": analyzer.short_title or SHORT_TITLE_DEFAULT["analyzer"],
            "id": analyzer.id,
            "type_product": "analyzer",
        })
    for reagent in reagents:
        response.append({
            "name": reagent.name,
            "photo": reagent.photo_path,
            "announce": reagent.announce,
            "short_title": reagent.short_title or SHORT_TITLE_DEFAULT["reagent"],
            "id": reagent.id,
            "type_product": "reagent",
        })
    db.close()
    return JSONResponse(content=response, status_code=200)


def parse_json_field(value: Optional[str]) -> list:
    """Превращает сохранённую json-строку таблицы обратно в список."""
    if not value:
        return []
    try:
        return json.loads(value)
    except json.JSONDecodeError:
        return []


def parse_photo_list(value: Optional[str]) -> list[str]:
    """add_photo хранится json-списком путей; всё некорректное отбрасываем."""
    if not value:
        return []
    try:
        data = json.loads(value)
    except json.JSONDecodeError:
        return []
    return [p for p in data if isinstance(p, str) and p] if isinstance(data, list) else []


def dump_photo_list(paths: list[str]) -> Optional[str]:
    return json.dumps(paths, ensure_ascii=False) if paths else None


def product_detail(product, type_product: str) -> dict:
    result = {
        "id": product.id,
        "type_product": type_product,
        "photo": product.photo_path,
        "add_photo": parse_photo_list(product.add_photo),
        "video": product.video or None,
        "order_url": product.order_url or None,
        "order_title": product.order_title or None,
        "short_title": product.short_title or SHORT_TITLE_DEFAULT[type_product],
    }
    for field in TEXT_FIELDS[type_product]:
        result[field] = getattr(product, field)
    for field in CSV_FIELDS[type_product]:
        result[field] = parse_json_field(getattr(product, field))
    return result


def get_product_detail(type_product: str, product_id: int):
    db = SessionLocal()
    try:
        product = db.get(MODELS[type_product], product_id)
        if product is None:
            return JSONResponse(content={"error": "Product not found"}, status_code=404)
        return JSONResponse(content=product_detail(product, type_product), status_code=200)
    finally:
        db.close()


@app.get("/api/get_product/reagent/{product_id}")
def get_reagent(product_id: int):
    return get_product_detail("reagent", product_id)


@app.get("/api/get_product/analyzer/{product_id}")
def get_analyzer(product_id: int):
    return get_product_detail("analyzer", product_id)


def check_access(login: str, password: str) -> bool:
    if not admin_login or not password_hash:
        return False
    if not hmac.compare_digest(login, admin_login):
        return False
    local_password_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
    return hmac.compare_digest(local_password_hash, password_hash)


def csv_to_json(file: Optional[UploadFile], field: str) -> str:
    """Читает csv-таблицу и возвращает json-строку: список строк, первая строка — заголовок."""
    if file is None or not file.filename:
        return "[]"
    raw = file.file.read()
    if not raw.strip():
        return "[]"

    # Excel в русской локали обычно сохраняет csv в cp1251 и с разделителем ";"
    for encoding in ("utf-8-sig", "cp1251"):
        try:
            text = raw.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    else:
        raise BadRequest(f"Не удалось прочитать кодировку файла '{field}'")

    try:
        dialect = csv.Sniffer().sniff(text[:4096], delimiters=";,\t")
    except csv.Error:
        dialect = csv.excel

    rows = []
    for row in csv.reader(io.StringIO(text), dialect):
        cells = [cell.strip() for cell in row]
        if any(cells):  # пропускаем пустые строки
            rows.append(cells)
    return json.dumps(rows, ensure_ascii=False)


def save_photo(photo: UploadFile) -> Path:
    suffix = Path(photo.filename or "").suffix.lower()
    if suffix not in ALLOWED_PHOTO_EXTENSIONS:
        raise BadRequest("Недопустимый формат фото")
    photo_path = UPLOAD_DIR / f"{uuid.uuid4().hex}{suffix}"
    with photo_path.open("wb") as buffer:
        shutil.copyfileobj(photo.file, buffer)
    return photo_path


# --- Видео: только плеер Yandex Cloud Video -----------------------------------

VIDEO_HOST = "runtime.video.cloud.yandex.net"
IFRAME_SRC_RE = re.compile(r"""<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']""", re.IGNORECASE)
MAX_ADD_PHOTOS = int(os.getenv("MAX_ADD_PHOTOS", "30"))


def normalize_video(value) -> Optional[str]:
    """
    Пустое значение -> None. Принимает ссылку на плеер или целиком код iframe
    из консоли Cloud Video (ссылка достаётся из src). Ссылка попадает в src
    iframe на сайте, поэтому пускаем только https://runtime.video.cloud.yandex.net/player/...
    """
    if value is None:
        return None
    value = str(value).strip()
    if not value:
        return None
    m = IFRAME_SRC_RE.search(value)
    if m:
        value = m.group(1).strip()
    value = value.replace("&amp;", "&")
    try:
        url = urlsplit(value)
    except ValueError:
        raise BadRequest("Некорректная ссылка на видео")
    if (
        url.scheme != "https"
        or (url.hostname or "").lower() != VIDEO_HOST
        or url.port not in (None, 443)
        or url.username or url.password
        or not url.path.startswith("/player/")
        or len(value) > 1000
    ):
        raise BadRequest(
            f"Ссылка на видео должна вести на плеер Yandex Cloud Video: https://{VIDEO_HOST}/player/..."
        )
    return urlunsplit(("https", VIDEO_HOST, url.path, url.query, ""))


# --- Приказ: ссылка и название, оба необязательные -----------------------------

ORDER_FIELDS = ("order_url", "order_title")
MAX_ORDER_LEN = 1000


def normalize_order_url(value) -> Optional[str]:
    """Пустое значение -> None. Ссылка попадает в href на сайте, поэтому только http(s)."""
    if value is None:
        return None
    value = str(value).strip()
    if not value:
        return None
    try:
        url = urlsplit(value)
    except ValueError:
        raise BadRequest("Некорректная ссылка на приказ")
    if url.scheme not in ("http", "https") or not url.hostname or len(value) > MAX_ORDER_LEN:
        raise BadRequest("Ссылка на приказ должна начинаться с http:// или https://")
    return value


def normalize_order_title(value) -> Optional[str]:
    if value is None:
        return None
    value = str(value).strip()
    if len(value) > MAX_ORDER_LEN:
        raise BadRequest(f"Название приказа длиннее {MAX_ORDER_LEN} символов")
    return value or None


ORDER_NORMALIZERS = {"order_url": normalize_order_url, "order_title": normalize_order_title}


# --- Короткий заголовок (подпись типа на карточке товара) -----------------------

# Пустое значение -> значение по умолчанию: у анализатора колонка обязательная
# (по умолчанию «Анализатор»), у реагента может быть NULL.
SHORT_TITLE_DEFAULT = {"analyzer": "Анализатор", "reagent": None}
MAX_SHORT_TITLE_LEN = 1023


def normalize_short_title(value, type_product: str) -> Optional[str]:
    value = "" if value is None else str(value).strip()
    if len(value) > MAX_SHORT_TITLE_LEN:
        raise BadRequest(f"Короткий заголовок длиннее {MAX_SHORT_TITLE_LEN} символов")
    return value or SHORT_TITLE_DEFAULT[type_product]


def real_files(files: Optional[list[UploadFile]]) -> list[UploadFile]:
    return [f for f in (files or []) if f is not None and f.filename]


def save_photos(files: list[UploadFile]) -> list[Path]:
    """Сохраняет все фото; если какое-то не подошло — удаляет уже сохранённые."""
    saved: list[Path] = []
    try:
        for f in files:
            saved.append(save_photo(f))
    except Exception:
        for path in saved:
            path.unlink(missing_ok=True)
        raise
    return saved


@app.post("/api/add_product/")
def add_product(
        request: Request,
        login: str = Form(...),
        password: str = Form(...),
        type_product: str = Form(...),
        data: str = Form(...),
        photo: UploadFile = File(...),
        add_photos: Optional[list[UploadFile]] = File(None),
        preferences: Optional[UploadFile] = File(None),
        characteristics: Optional[UploadFile] = File(None),
        tasks: Optional[UploadFile] = File(None),
        ranges: Optional[UploadFile] = File(None),
        tech_characteristics: Optional[UploadFile] = File(None),
    ):
    """
    - data: json с текстовыми полями и необязательными "video", "order_url", "order_title",
      "short_title" (пусто — «Анализатор» у анализатора, null у реагента);
    - photo: титульное фото;
    - add_photos: любое количество дополнительных фото (поле повторяется).
    """
    denied = authorize(request, login, password)
    if denied:
        return denied

    if type_product not in MODELS:
        return JSONResponse(content={"error": "Unknown type_product"}, status_code=400)

    csv_files = {
        "preferences": preferences,
        "characteristics": characteristics,
        "tasks": tasks,
        "ranges": ranges,
        "tech_characteristics": tech_characteristics,
    }
    extra_files = real_files(add_photos)

    try:
        try:
            data_lib = json.loads(data)
        except json.JSONDecodeError:
            raise BadRequest("Поле data не является корректным json")
        if not isinstance(data_lib, dict):
            raise BadRequest("Поле data должно быть json-объектом")

        fields = {}
        for field in TEXT_FIELDS[type_product]:
            value = data_lib.get(field) or ""
            fields[field] = str(value).strip()
        if not fields["name"]:
            raise BadRequest("Поле name обязательно")
        fields["video"] = normalize_video(data_lib.get("video"))
        for field in ORDER_FIELDS:
            fields[field] = ORDER_NORMALIZERS[field](data_lib.get(field))
        fields["short_title"] = normalize_short_title(data_lib.get("short_title"), type_product)

        for field in CSV_FIELDS[type_product]:
            fields[field] = csv_to_json(csv_files[field], field)

        if len(extra_files) > MAX_ADD_PHOTOS:
            raise BadRequest(f"Не больше {MAX_ADD_PHOTOS} дополнительных фото")
    except BadRequest as e:
        return JSONResponse(content={"error": str(e)}, status_code=400)

    try:
        photo_path = save_photo(photo)
    except BadRequest as e:
        return JSONResponse(content={"error": str(e)}, status_code=400)
    try:
        extra_paths = save_photos(extra_files)
    except BadRequest as e:
        photo_path.unlink(missing_ok=True)
        return JSONResponse(content={"error": f"Дополнительное фото: {e}"}, status_code=400)

    db = SessionLocal()
    try:
        product = MODELS[type_product](
            photo_path=photo_path.as_posix(),
            add_photo=dump_photo_list([p.as_posix() for p in extra_paths]),
            **fields,
        )
        db.add(product)
        db.commit()
        db.refresh(product)
        return JSONResponse(content={"id": product.id, "type_product": type_product}, status_code=201)
    except Exception:
        db.rollback()
        for path in [photo_path, *extra_paths]:
            path.unlink(missing_ok=True)
        return JSONResponse(content={"error": "Не удалось сохранить товар"}, status_code=500)
    finally:
        db.close()


def delete_photo(path: Optional[str]) -> None:
    """Удаляет фото, только если оно лежит в папке media."""
    if not path:
        return
    try:
        file = Path(path).resolve()
        if file.parent == UPLOAD_DIR.resolve():
            file.unlink(missing_ok=True)
    except OSError:
        logging.getLogger("ridgelinemed").warning("Не удалось удалить фото %s", path)


@app.put("/api/edit_product/{type_product}/{product_id}")
def edit_product(
        request: Request,
        type_product: str,
        product_id: int,
        login: str = Form(...),
        password: str = Form(...),
        data: Optional[str] = Form(None),
        photo: Optional[UploadFile] = File(None),
        add_photo_keep: Optional[str] = Form(None),
        add_photos: Optional[list[UploadFile]] = File(None),
        preferences: Optional[UploadFile] = File(None),
        characteristics: Optional[UploadFile] = File(None),
        tasks: Optional[UploadFile] = File(None),
        ranges: Optional[UploadFile] = File(None),
        tech_characteristics: Optional[UploadFile] = File(None),
    ):
    """
    Частичное редактирование товара. Меняется только то, что передано:
    - data: json с любыми текстовыми полями товара, "video", "order_url", "order_title", "short_title"
      (null или "" — убрать значение);
    - photo: новое титульное фото (старое удаляется);
    - add_photo_keep: json-список уже загруженных доп. фото, которые нужно оставить,
      в нужном порядке; не вошедшие удаляются. Не передан — оставить все как есть;
    - add_photos: новые доп. фото, добавляются в конец списка;
    - csv-файлы: таблица целиком заменяется новой, пустой файл очищает таблицу.
    """
    denied = authorize(request, login, password)
    if denied:
        return denied

    if type_product not in MODELS:
        return JSONResponse(content={"error": "Unknown type_product"}, status_code=400)

    csv_files = {
        "preferences": preferences,
        "characteristics": characteristics,
        "tasks": tasks,
        "ranges": ranges,
        "tech_characteristics": tech_characteristics,
    }
    extra_files = real_files(add_photos)

    updates = {}
    keep: Optional[list[str]] = None
    try:
        if data is not None and data.strip():
            try:
                data_lib = json.loads(data)
            except json.JSONDecodeError:
                raise BadRequest("Поле data не является корректным json")
            if not isinstance(data_lib, dict):
                raise BadRequest("Поле data должно быть json-объектом")

            unknown = set(data_lib) - set(TEXT_FIELDS[type_product]) - {"video", "short_title", *ORDER_FIELDS}
            if unknown:
                raise BadRequest(f"Неизвестные поля для {type_product}: {', '.join(sorted(unknown))}")

            for field, value in data_lib.items():
                if field == "video":
                    updates["video"] = normalize_video(value)
                elif field in ORDER_NORMALIZERS:
                    updates[field] = ORDER_NORMALIZERS[field](value)
                elif field == "short_title":
                    updates["short_title"] = normalize_short_title(value, type_product)
                else:
                    updates[field] = "" if value is None else str(value).strip()
            if "name" in updates and not updates["name"]:
                raise BadRequest("Поле name не может быть пустым")

        if add_photo_keep is not None:
            try:
                keep = json.loads(add_photo_keep) if add_photo_keep.strip() else []
            except json.JSONDecodeError:
                raise BadRequest("Поле add_photo_keep не является корректным json")
            if not isinstance(keep, list) or not all(isinstance(p, str) for p in keep):
                raise BadRequest("add_photo_keep должен быть списком путей")

        for field, file in csv_files.items():
            if file is None or not file.filename:
                continue
            if field not in CSV_FIELDS[type_product]:
                raise BadRequest(f"Таблица {field} не используется для {type_product}")
            updates[field] = csv_to_json(file, field)
    except BadRequest as e:
        return JSONResponse(content={"error": str(e)}, status_code=400)

    has_photo = photo is not None and bool(photo.filename)
    if not updates and not has_photo and keep is None and not extra_files:
        return JSONResponse(content={"error": "Нечего менять"}, status_code=400)

    db = SessionLocal()
    new_photo_path: Optional[Path] = None
    new_extra: list[Path] = []
    try:
        product = db.get(MODELS[type_product], product_id)
        if product is None:
            return JSONResponse(content={"error": "Product not found"}, status_code=404)

        current_extra = parse_photo_list(product.add_photo)
        changed_extra = keep is not None or bool(extra_files)
        if changed_extra:
            # оставить можно только то, что действительно принадлежит товару
            kept = current_extra if keep is None else list(dict.fromkeys(p for p in keep if p in current_extra))
            if len(kept) + len(extra_files) > MAX_ADD_PHOTOS:
                return JSONResponse(
                    content={"error": f"Не больше {MAX_ADD_PHOTOS} дополнительных фото"}, status_code=400
                )

        try:
            if has_photo:
                new_photo_path = save_photo(photo)
            new_extra = save_photos(extra_files)
        except BadRequest as e:
            if new_photo_path is not None:
                new_photo_path.unlink(missing_ok=True)
            return JSONResponse(content={"error": str(e)}, status_code=400)

        old_photo = product.photo_path
        for field, value in updates.items():
            setattr(product, field, value)
        if new_photo_path is not None:
            product.photo_path = new_photo_path.as_posix()

        removed_extra: list[str] = []
        if changed_extra:
            final_extra = kept + [p.as_posix() for p in new_extra]
            removed_extra = [p for p in current_extra if p not in final_extra]
            product.add_photo = dump_photo_list(final_extra)

        db.commit()

        if new_photo_path is not None and old_photo != product.photo_path:
            delete_photo(old_photo)
        for path in removed_extra:
            delete_photo(path)

        changed = sorted(updates) + (["photo"] if new_photo_path is not None else []) + (
            ["add_photo"] if changed_extra else []
        )
        return JSONResponse(
            content={"id": product.id, "type_product": type_product, "updated": changed},
            status_code=200,
        )
    except Exception:
        db.rollback()
        for path in ([new_photo_path] if new_photo_path else []) + new_extra:
            path.unlink(missing_ok=True)
        return JSONResponse(content={"error": "Не удалось сохранить изменения"}, status_code=500)
    finally:
        db.close()


# ---------------------------------------------------------------------------
# Почта: заявки с сайта
# ---------------------------------------------------------------------------

logger = logging.getLogger("ridgelinemed.mail")

SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM_NAME = os.getenv("SMTP_FROM_NAME", "Ridgeline Med")
# Куда приходят заявки. Адрес держим в .env, а не в коде.
MAIL_TO = os.getenv("MAIL_TO", "yurich2002vadim@gmail.com")
MAIL_TO_1 = os.getenv("MAIL_TO_1", "cipollino.vp@gmail.com")
MAIL_TO_2 = os.getenv("MAIL_TO_2", "badan.chipa@gmail.com")
MAIL_RECIPIENTS = [a for a in (MAIL_TO, MAIL_TO_1, MAIL_TO_2) if a]
# Порт 465 — сразу TLS, остальные (обычно 587) — STARTTLS.
SMTP_USE_TLS = os.getenv("SMTP_USE_TLS", "1" if SMTP_PORT == 465 else "0") == "1"

# Ограничения частоты: не больше N заявок с одного IP и N писем на один адрес за окно.
MAIL_RATE_WINDOW = int(os.getenv("MAIL_RATE_WINDOW", "600"))   # секунд
MAIL_RATE_PER_IP = int(os.getenv("MAIL_RATE_PER_IP", "5"))
MAIL_RATE_PER_EMAIL = int(os.getenv("MAIL_RATE_PER_EMAIL", "3"))

EMAIL_RE = re.compile(r"^[^@\s<>\"',;]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$")
PHONE_RE = re.compile(r"^[0-9+()\-\s.]{5,32}$")
CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def clean_line(value: str) -> str:
    """Однострочное поле: без переводов строк и управляющих символов."""
    value = CONTROL_CHARS_RE.sub("", value)
    return " ".join(value.split())


def clean_text(value: str) -> str:
    """Многострочное поле: переводы строк оставляем, управляющие символы убираем."""
    return CONTROL_CHARS_RE.sub("", value).replace("\r\n", "\n").strip()


class MailRequest(BaseModel):
    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    phone: str = Field(min_length=5, max_length=32)
    email: Optional[str] = Field(default=None, max_length=254)
    commentary: Optional[str] = Field(default="", max_length=3000)
    # Скрытое поле-ловушка: человек его не видит и не заполняет, бот — заполняет.
    website: Optional[str] = Field(default="", max_length=200)
    # Обязательные отметки: ознакомление с политикой конфиденциальности
    # и принятие пользовательского соглашения
    agree_policy: bool = False
    agree_terms: bool = False

    @field_validator("name")
    @classmethod
    def _name(cls, v: str) -> str:
        v = clean_line(v)
        if not v:
            raise ValueError("Укажите имя")
        return v

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        v = clean_line(v)
        if not PHONE_RE.match(v) or sum(c.isdigit() for c in v) < 5:
            raise ValueError("Некорректный телефон")
        return v

    @field_validator("email")
    @classmethod
    def _email(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        v = clean_line(v)
        if not v:
            return None
        if not EMAIL_RE.match(v):
            raise ValueError("Некорректный email")
        return v

    @field_validator("commentary")
    @classmethod
    def _commentary(cls, v: Optional[str]) -> str:
        return clean_text(v or "")


class MainMailRequest(MailRequest):
    organization: Optional[str] = Field(default="", max_length=255)

    @field_validator("organization")
    @classmethod
    def _organization(cls, v: Optional[str]) -> str:
        return clean_line(v or "")


class ProductMailRequest(MainMailRequest):
    product: str = Field(min_length=1, max_length=255)

    @field_validator("product")
    @classmethod
    def _product(cls, v: str) -> str:
        v = clean_line(v)
        if not v:
            raise ValueError("Не указан товар")
        return v


class RateLimiter:
    """Простое ограничение частоты в памяти процесса (для одного воркера uvicorn)."""

    def __init__(self, limit: int, window: int):
        self.limit = limit
        self.window = window
        self.hits: dict[str, deque] = defaultdict(deque)
        self.lock = threading.Lock()

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        with self.lock:
            q = self.hits[key]
            while q and now - q[0] > self.window:
                q.popleft()
            if len(q) >= self.limit:
                return False
            q.append(now)
            # не даём словарю расти бесконечно
            if len(self.hits) > 10000:
                for k in [k for k, v in self.hits.items() if not v]:
                    del self.hits[k]
            return True


ip_limiter = RateLimiter(MAIL_RATE_PER_IP, MAIL_RATE_WINDOW)
email_limiter = RateLimiter(MAIL_RATE_PER_EMAIL, MAIL_RATE_WINDOW)


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def build_message(to: str, subject: str, rows: list[tuple[str, str]], intro: str, reply_to: Optional[str] = None) -> MIMEMultipart:
    msg = MIMEMultipart("alternative")
    msg["From"] = formataddr((SMTP_FROM_NAME, SMTP_USER))
    msg["To"] = to
    msg["Subject"] = subject
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid()
    msg["Reply-To"] = reply_to or SMTP_USER
    msg["X-Mailer"] = "ridgelinemed-mailer"

    text_rows = "\n".join(f"{label}: {value}" for label, value in rows)
    text = f"{intro}\n\n{text_rows}\n"

    # Всё, что пришло от пользователя, экранируем перед вставкой в HTML
    html_rows = "".join(
        f"<tr><td style=\"padding:4px 12px 4px 0;color:#666;vertical-align:top\">{escape(label)}</td>"
        f"<td style=\"padding:4px 0\">{escape(value).replace(chr(10), '<br/>')}</td></tr>"
        for label, value in rows
    )
    html = f"<h3>{escape(intro)}</h3><table>{html_rows}</table>"

    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(html, "html", "utf-8"))
    return msg


def build_user_confirmation(to: str, name: str) -> MIMEMultipart:
    msg = MIMEMultipart("alternative")
    msg["From"] = formataddr((SMTP_FROM_NAME, SMTP_USER))
    msg["To"] = to
    msg["Subject"] = "Спасибо за обращение!"
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid()
    msg["Reply-To"] = SMTP_USER
    msg["X-Mailer"] = "ridgelinemed-mailer"

    text = (
        f"Здравствуйте, {name}!\n\n"
        "Ваше обращение было получено отделом продаж Ridgeline Med.\n"
        "Мы рассмотрим его и свяжемся с вами в ближайшее время.\n\n"
        "С уважением,\nRidgeline Med."
    )
    html = (
        f"<h3>Здравствуйте, {escape(name)}!</h3>"
        "<p>Ваше обращение было получено отделом продаж Ridgeline Med.<br/>"
        "Мы рассмотрим его и свяжемся с вами в ближайшее время.</p>"
        "<p>С уважением,<br/>Ridgeline Med.</p>"
    )
    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(html, "html", "utf-8"))
    return msg


async def smtp_send(msg: MIMEMultipart) -> None:
    await aiosmtplib.send(
        msg,
        hostname=SMTP_HOST,
        port=SMTP_PORT,
        username=SMTP_USER,
        password=SMTP_PASSWORD,
        use_tls=SMTP_USE_TLS,
        start_tls=not SMTP_USE_TLS,
        timeout=20,
    )


async def process_mail(request: Request, data: MailRequest, subject: str, intro: str, rows: list[tuple[str, str]]):
    # Бот заполнил ловушку — делаем вид, что всё хорошо, но ничего не шлём
    if data.website:
        return JSONResponse(content={"message": "OK"}, status_code=200)

    if not (data.agree_policy and data.agree_terms):
        return JSONResponse(
            content={"error": "Необходимо подтвердить ознакомление с политикой конфиденциальности и принять пользовательское соглашение"},
            status_code=400,
        )

    if not ip_limiter.allow(client_ip(request)):
        return JSONResponse(content={"error": "Слишком много заявок, попробуйте позже"}, status_code=429)

    # факт и время согласий — в письмо, чтобы они были зафиксированы
    agreed_at = time.strftime("%d.%m.%Y %H:%M:%S UTC", time.gmtime())
    rows = rows + [
        ("Политика конфиденциальности", f"ознакомлен ({agreed_at})"),
        ("Пользовательское соглашение", f"принято ({agreed_at})"),
    ]

    send_confirmation = bool(data.email) and email_limiter.allow(data.email.lower())

    try:
        await smtp_send(build_message(", ".join(MAIL_RECIPIENTS), subject, rows, intro, reply_to=data.email))
    except Exception:
        logger.exception("Не удалось отправить заявку на %s", MAIL_RECIPIENTS)
        return JSONResponse(content={"error": "Не удалось отправить заявку, попробуйте позже"}, status_code=502)
    # Подтверждение пользователю — не критично: если не ушло, заявка всё равно принята
    if send_confirmation:
        try:
            await smtp_send(build_user_confirmation(data.email, data.name))
        except Exception:
            logger.exception("Не удалось отправить подтверждение пользователю")

    return JSONResponse(content={"message": "OK"}, status_code=200)


def base_rows(data: MailRequest) -> list[tuple[str, str]]:
    return [
        ("Имя", data.name),
        ("Телефон", data.phone),
        ("Email", data.email or "—"),
    ]


@app.post("/api/send_mail_from_main")
async def send_mail_for_main(data: MainMailRequest, request: Request):
    rows = base_rows(data) + [
        ("Организация", data.organization or "—"),
        ("Комментарий", data.commentary or "—"),
    ]
    return await process_mail(
        request, data,
        subject="Сайт: запрошена консультация",
        intro="С главной страницы сайта запрошена консультация.",
        rows=rows,
    )


@app.post("/api/send_mail_from_contacts")
async def send_mail_for_contacts(data: MainMailRequest, request: Request):
    rows = base_rows(data) + [
        ("Организация", data.organization or "—"),
        ("Комментарий", data.commentary or "—"),
    ]
    return await process_mail(
        request, data,
        subject="Сайт: обращение со страницы контактов",
        intro="С сайта отправлено обращение.",
        rows=rows,
    )


@app.post("/api/send_mail_from_callback")
async def send_mail_for_callback(data: MainMailRequest, request: Request):
    rows = base_rows(data) + [
        ("Организация", data.organization or "—"),
        ("Комментарий", data.commentary or "—"),
    ]
    return await process_mail(
        request, data,
        subject="Сайт: заказ обратного звонка",
        intro="С сайта заказан обратный звонок.",
        rows=rows,
    )


@app.post("/api/send_mail_from_product")
async def send_mail_for_product(data: ProductMailRequest, request: Request):
    rows = [("Товар", data.product)] + base_rows(data) + [
        ("Организация", data.organization or "—"),
        ("Комментарий", data.commentary or "—"),
    ]
    return await process_mail(
        request, data,
        subject=f"Сайт: запрос КП — {data.product[:100]}",
        intro="С сайта запрошено коммерческое предложение.",
        rows=rows,
    )


# ---------------------------------------------------------------------------
# Админка: проверка доступа и удаление товара
# ---------------------------------------------------------------------------

AUTH_FAIL_WINDOW = int(os.getenv("AUTH_FAIL_WINDOW", "600"))   # секунд
AUTH_FAIL_LIMIT = int(os.getenv("AUTH_FAIL_LIMIT", "10"))      # неудачных попыток с одного IP


class FailedLoginLimiter:
    """Считает только неудачные попытки входа, чтобы нельзя было подбирать пароль."""

    def __init__(self, limit: int, window: int):
        self.limit = limit
        self.window = window
        self.hits: dict[str, deque] = defaultdict(deque)
        self.lock = threading.Lock()

    def _trim(self, q: deque, now: float) -> None:
        while q and now - q[0] > self.window:
            q.popleft()

    def blocked(self, key: str) -> bool:
        with self.lock:
            q = self.hits[key]
            self._trim(q, time.monotonic())
            return len(q) >= self.limit

    def fail(self, key: str) -> None:
        with self.lock:
            now = time.monotonic()
            q = self.hits[key]
            self._trim(q, now)
            q.append(now)


auth_limiter = FailedLoginLimiter(AUTH_FAIL_LIMIT, AUTH_FAIL_WINDOW)


def authorize(request: Request, login: str, password: str) -> Optional[JSONResponse]:
    """None — доступ есть, иначе готовый ответ с ошибкой (403 или 429)."""
    ip = client_ip(request)
    if auth_limiter.blocked(ip):
        return JSONResponse(content={"error": "Слишком много неудачных попыток, попробуйте позже"}, status_code=429)
    if not check_access(login, password):
        auth_limiter.fail(ip)
        return JSONResponse(content={"error": "No access"}, status_code=403)
    return None


@app.post("/api/check_access")
def check_access_handler(request: Request, login: str = Form(...), password: str = Form(...)):
    denied = authorize(request, login, password)
    if denied:
        return denied
    return JSONResponse(content={"ok": True}, status_code=200)


@app.delete("/api/delete_product/{type_product}/{product_id}")
def delete_product(
        request: Request,
        type_product: str,
        product_id: int,
        login: str = Form(...),
        password: str = Form(...),
    ):
    denied = authorize(request, login, password)
    if denied:
        return denied

    if type_product not in MODELS:
        return JSONResponse(content={"error": "Unknown type_product"}, status_code=400)

    db = SessionLocal()
    try:
        product = db.get(MODELS[type_product], product_id)
        if product is None:
            return JSONResponse(content={"error": "Product not found"}, status_code=404)
        photos = [product.photo_path, *parse_photo_list(product.add_photo)]
        db.delete(product)
        db.commit()
        for path in photos:
            delete_photo(path)
        return JSONResponse(content={"id": product_id, "type_product": type_product, "deleted": True}, status_code=200)
    except Exception:
        db.rollback()
        return JSONResponse(content={"error": "Не удалось удалить товар"}, status_code=500)
    finally:
        db.close()

