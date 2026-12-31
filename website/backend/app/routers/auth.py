"""Router Autentikasi (Sign Up, Sign In, Me), Validasi CORS/RBAC, Telemetri Aktivitas, dan Panel Admin Owner."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel, Field

from app.services.auth_store import (
    OWNER_EMAIL,
    authenticate_user,
    change_user_password,
    delete_member_user,
    get_owner_monitoring_overview,
    get_user_by_id,
    issue_token,
    record_telemetry,
    register_user,
    update_user_profile,
    verify_token,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])

CORS_POLICY_SUMMARY = [
    "https://zaa-ds.vercel.app",
    "https://gauzads-learning.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]


class SignUpReq(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., min_length=5, max_length=140)
    password: str = Field(..., min_length=8, max_length=128)


class SignInReq(BaseModel):
    email: str = Field(..., min_length=3, max_length=140)
    password: str = Field(..., min_length=1, max_length=128)


class ChangePasswordReq(BaseModel):
    old_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=8, max_length=128)


class UpdateProfileReq(BaseModel):
    name: str | None = Field(default=None, max_length=80)
    avatar_data: str | None = Field(default=None, max_length=500_000)
    bio: str | None = Field(default=None, max_length=240)
    institution: str | None = Field(default=None, max_length=100)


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


def _require_owner(authorization: str | None) -> dict[str, Any]:
    user = _bearer_user(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Silakan login dengan akun Admin terlebih dahulu.")
    db_user = get_user_by_id(user["id"])
    if not db_user:
        raise HTTPException(status_code=401, detail="Sesi akun tidak ditemukan di database.")
    if db_user.get("role") != "owner":
        raise HTTPException(status_code=403, detail="Akses ditolak: endpoint ini khusus Admin ZAA'DS.")
    return db_user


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
        raise HTTPException(status_code=401, detail="Sesi login tidak valid atau sudah kedaluwarsa (7 hari tidak aktif).")
    db_user = get_user_by_id(user["id"])
    if not db_user:
        raise HTTPException(status_code=401, detail="Akun sudah tidak aktif atau dihapus.")
    # Sliding session 7 hari: perpanjang token otomatis selama user aktif
    fresh_token = issue_token(db_user)
    return {"ok": True, "user": db_user, "token": fresh_token}


@router.put("/profile")
def update_profile(req: UpdateProfileReq, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    user = _bearer_user(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Silakan login terlebih dahulu.")
    try:
        updated = update_user_profile(
            user["id"],
            name=req.name,
            avatar_data=req.avatar_data,
            bio=req.bio,
            institution=req.institution,
        )
        fresh_token = issue_token(updated)
        return {"ok": True, "user": updated, "token": fresh_token}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/change-password")
def update_password(req: ChangePasswordReq, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    user = _bearer_user(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Silakan login terlebih dahulu.")
    try:
        return change_user_password(user["id"], req.old_password, req.new_password)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc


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
def admin_overview(request: Request, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    _require_owner(authorization)
    data = get_owner_monitoring_overview()
    data["security"] = {
        "cors_enforced": True,
        "rbac_enforced": True,
        "request_origin": request.headers.get("origin", "") or "direct",
        "allowed_origins": CORS_POLICY_SUMMARY,
        "admin_email": OWNER_EMAIL,
    }
    return data


@router.delete("/admin/users/{target_user_id}")
def admin_delete_user(target_user_id: str, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    _require_owner(authorization)
    try:
        return delete_member_user(target_user_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
