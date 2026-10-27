from datetime import date
from sqlalchemy import Date, Integer, String
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base

class Movimentacao(Base):
    __tablename__ = "movimentacoes"

    id: Mapped[int] = mapped_column(primary_key=True)
    area: Mapped[str] = mapped_column(String(60))
    categoria: Mapped[str] = mapped_column(String(80))
    data: Mapped[date] = mapped_column(Date)
    valor_centavos: Mapped[int] = mapped_column(Integer)
    tipo: Mapped[str] = mapped_column(String(10))
    descricao: Mapped[str] = mapped_column(String(500))
    responsavel: Mapped[str] = mapped_column(String(120))
    tipo_pagamento: Mapped[str] = mapped_column(String(15))
