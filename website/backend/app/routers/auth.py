"""Router Autentikasi (Sign Up, Sign In, Me), Telemetri Aktivitas, dan Dashboard Pemantauan Owner."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, Field

from app.services.auth_store import (
    authenticate_user,
    get_owner_monitoring_overview,
    record_telemetry,
    register_user,
    verify_token,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


class SignUpReq(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., min_length=5, max_length=140)
    password: str = Field(..., min_length=8, max_length=128)


class SignInReq(BaseModel):
    email: str = Field(..., min_length=5, max_length=140)
    password: str = Field(..., min_length=1, max_length=128)


class TelemetryReq(BaseModel):
    visitor_id: str = Field(default="", max_length=100)
    event_type: str = Field(default="page_view", max_length=40)
    path: str = Field(default="/", max_length=180)
    detail: str = Field(default="", max_length=220)
    device: str = Field(default="", max_length=120)


def _client_ip(request: Request) -> str:
    xff = request.headers.get("x-forwarded-for", "")
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else ""


def _bearer_user(authorization: str | None) -> dict[str, Any] | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization[7:].strip()
    claims = verify_token(token)
    if not claims:
        return None
    return {
        "id": claims["sub"],
        "email": claims["email"],
        "name": claims["name"],
        "role": claims["role"],
    }


@router.post("/signup")
def signup(req: SignUpReq, request: Request) -> dict[str, Any]:
    ua = request.headers.get("user-agent", "")[:120]
    try:
        data = register_user(req.name, req.email, req.password, ip=_client_ip(request), device=ua)
        return {"ok": True, **data}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except FileExistsError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@router.post("/signin")
def signin(req: SignInReq, request: Request) -> dict[str, Any]:
    ua = request.headers.get("user-agent", "")[:120]
    try:
        data = authenticate_user(req.email, req.password, ip=_client_ip(request), device=ua)
        return {"ok": True, **data}
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc


@router.get("/me")
def me(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    user = _bearer_user(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Sesi login tidak valid atau sudah kedaluwarsa.")
    return {"ok": True, "user": user}


@router.post("/telemetry")
def ingest_telemetry(
    req: TelemetryReq,
    request: Request,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    user = _bearer_user(authorization)
    device = req.device or request.headers.get("user-agent", "")[:120]
    return record_telemetry(
        actor_key=req.visitor_id,
        user=user,
        event_type=req.event_type,
        path=req.path,
        detail=req.detail,
        device=device,
        ip=_client_ip(request),
    )


@router.get("/admin/overview")
def admin_overview(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    user = _bearer_user(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Silakan login dengan akun pemilik (owner) terlebih dahulu.")
    if user.get("role") != "owner":
        raise HTTPException(status_code=403, detail="Akses ditolak: halaman pantauan ini khusus pemilik ZAA'DS.")
    return get_owner_monitoring_overview()
