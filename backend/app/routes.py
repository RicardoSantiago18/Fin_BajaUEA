from datetime import date
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from .database import SessionLocal
from .models import Movimentacao

router = APIRouter(prefix="/api/movimentacoes", tags=["Movimentações"])

AREAS = (
    "Powertrain", "Eletrônica", "Freios", "Suspensão e Direção",
    "Estruturas", "Financeiro", "Gestão", "Marketing",
)
CATEGORIAS = (
    "Peça/Componente", "Material Bruto", "Ferramenta",
    "Equipamento de Proteção (EPI)", "Consumível", "Serviço Terceirizado",
    "Inscrição/Taxa", "Viagem/Logística", "Uniforme/Material Gráfico",
    "Patrocínio", "Outro",
)

def get_db():
    with SessionLocal() as db:
        yield db

class MovimentacaoEntrada(BaseModel):
    area: str
    categoria: str
    data: date
    valor_centavos: int = Field(gt=0)
    tipo: Literal["Receita", "Despesa"]
    descricao: str = Field(min_length=1, max_length=500)
    responsavel: str = Field(min_length=1, max_length=120)
    tipo_pagamento: Literal["Crédito", "Pix", "Dinheiro"]

class MovimentacaoSaida(MovimentacaoEntrada):
    model_config = ConfigDict(from_attributes=True)
    id: int

@router.get("", response_model=list[MovimentacaoSaida])
def listar(db: Session = Depends(get_db)):
    return db.scalars(
        select(Movimentacao).order_by(Movimentacao.data.desc(), Movimentacao.id.desc())
    ).all()

@router.post("", response_model=MovimentacaoSaida, status_code=201)
def criar(payload: MovimentacaoEntrada, db: Session = Depends(get_db)):
    if payload.area not in AREAS:
        raise HTTPException(status_code=422, detail="Área inválida")
    if payload.categoria not in CATEGORIAS:
        raise HTTPException(status_code=422, detail="Categoria inválida")
    registro = Movimentacao(**payload.model_dump())
    db.add(registro)
    db.commit()
    db.refresh(registro)
    return registro
