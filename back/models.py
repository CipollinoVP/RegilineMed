from typing import Optional

from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Analyzer(Base):
    __tablename__ = "analyzer"

    id: Mapped[int] = mapped_column(primary_key=True)
    short_title: Mapped[str] = mapped_column(String(1023), default="Анализатор")
    photo_path: Mapped[str] = mapped_column(String(1023))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    announce: Mapped[str] = mapped_column(String(1023))
    short_description: Mapped[str] = mapped_column(String(2047))
    register_number: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    preferences: Mapped[str] = mapped_column(Text)
    characteristics: Mapped[str] = mapped_column(Text)
    tasks: Mapped[str] = mapped_column(Text)
    ranges: Mapped[str] = mapped_column(Text)
    tech_characteristics: Mapped[str] = mapped_column(Text)
    # Ссылка на плеер Yandex Cloud Video (https://runtime.video.cloud.yandex.net/player/...)
    video: Mapped[Optional[str]] = mapped_column(String(1023), nullable=True)
    # JSON-список путей к дополнительным фото: ["media/....webp", ...]
    add_photo: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    # Приказ: ссылка (http/https) и название; карточка на сайте показывается, только если есть ссылка
    order_url: Mapped[Optional[str]] = mapped_column(String(1023), nullable=True)
    order_title: Mapped[Optional[str]] = mapped_column(String(1023), nullable=True)

class Reagent(Base):
    __tablename__ = "reagent"

    id: Mapped[int] = mapped_column(primary_key=True)
    short_title: Mapped[str] = mapped_column(String(1023), nullable=True)
    photo_path: Mapped[str] = mapped_column(String(1023))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    announce: Mapped[str] = mapped_column(String(1023))
    short_description: Mapped[str] = mapped_column(String(2047))
    register_number: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    preferences: Mapped[str] = mapped_column(Text)
    characteristics: Mapped[str] = mapped_column(Text)
    principle: Mapped[str] = mapped_column(Text)
    tasks: Mapped[str] = mapped_column(Text)
    # Ссылка на плеер Yandex Cloud Video (https://runtime.video.cloud.yandex.net/player/...)
    video: Mapped[Optional[str]] = mapped_column(String(1023), nullable=True)
    # JSON-список путей к дополнительным фото: ["media/....webp", ...]
    add_photo: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    # Приказ: ссылка (http/https) и название; карточка на сайте показывается, только если есть ссылка
    order_url: Mapped[Optional[str]] = mapped_column(String(1023), nullable=True)
    order_title: Mapped[Optional[str]] = mapped_column(String(1023), nullable=True)
