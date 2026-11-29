from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Analyzer(Base):
    __tablename__ = "analyzer"

    id: Mapped[int] = mapped_column(primary_key=True)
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

class Reagent(Base):
    __tablename__ = "reagent"

    id: Mapped[int] = mapped_column(primary_key=True)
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
