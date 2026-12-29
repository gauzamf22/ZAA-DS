"""Router FastAPI untuk SQL Studio (SQLite & DuckDB Big Data) dan Auto Grader."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel

from app.services.sql_engine import execute_sql, get_schema, grade_challenge

router = APIRouter(prefix="/api/sql", tags=["sql"])


class SqlExecuteReq(BaseModel):
    sql: str
    engine: str = "sqlite"
    database: str = "belajar.db"
    limit: int = 500


class SqlGradeReq(BaseModel):
    challenge_id: str
    sql: str


@router.get("/schema")
def sql_schema(engine: str = "sqlite", database: str = "belajar.db") -> dict[str, Any]:
    return get_schema(engine=engine, database=database)


@router.post("/execute")
def sql_exec(req: SqlExecuteReq) -> dict[str, Any]:
    return execute_sql(sql=req.sql, engine=req.engine, database=req.database, limit=req.limit)


@router.post("/grade")
def sql_grade(req: SqlGradeReq) -> dict[str, Any]:
    return grade_challenge(challenge_id=req.challenge_id, user_sql=req.sql)
