"""Sistem Autentikasi Proper (PBKDF2-SHA256 + Signed Token) & Telemetri Live Owner (Postgres / SQLite)."""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import re
import sqlite3
import time
import uuid
from typing import Any

from app.config import PROGRESS_DB_PATH

DATABASE_URL: str = os.environ.get("DATABASE_URL", "").strip()
AUTH_SECRET: str = os.environ.get("AUTH_SECRET", "zaads-local-dev-secret-change-in-prod-9f81c2").strip()
OWNER_EMAIL: str = os.environ.get("OWNER_EMAIL", "gauzamf22@gmail.com").strip().lower()
TOKEN_TTL_SEC: int = 7 * 24 * 3600

EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")
_SCHEMA_READY = False


def _use_pg() -> bool:
    return DATABASE_URL.startswith(("postgres://", "postgresql://"))


def _open_db():
    if _use_pg():
        import psycopg2
        import psycopg2.extras

        url = DATABASE_URL
        if url.startswith("postgres://"):
            url = "postgresql://" + url[len("postgres://") :]
        conn = psycopg2.connect(url, connect_timeout=8)
        return conn, True
    conn = sqlite3.connect(PROGRESS_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn, False


def _q(sql: str, is_pg: bool) -> str:
    return sql.replace("?", "%s") if is_pg else sql


def _fetchall_dicts(cur, is_pg: bool) -> list[dict[str, Any]]:
    rows = cur.fetchall()
    if not is_pg:
        return [dict(r) for r in rows]
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, r)) for r in rows]


def _fetchone_dict(cur, is_pg: bool) -> dict[str, Any] | None:
    row = cur.fetchone()
    if row is None:
        return None
    if not is_pg:
        return dict(row)
    cols = [d[0] for d in cur.description]
    return dict(zip(cols, row))


def init_auth_db() -> None:
    global _SCHEMA_READY
    if _SCHEMA_READY:
        return
    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        if is_pg:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    name TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'member',
                    created_at BIGINT NOT NULL,
                    last_login_at BIGINT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS user_presence (
                    actor_key TEXT PRIMARY KEY,
                    user_id TEXT,
                    email TEXT,
                    name TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'guest',
                    is_guest INTEGER NOT NULL DEFAULT 1,
                    current_path TEXT NOT NULL DEFAULT '/',
                    current_action TEXT NOT NULL DEFAULT 'Membuka halaman',
                    device TEXT NOT NULL DEFAULT '',
                    ip_masked TEXT NOT NULL DEFAULT '',
                    first_seen_at BIGINT NOT NULL,
                    last_seen_at BIGINT NOT NULL,
                    total_events INTEGER NOT NULL DEFAULT 1
                );
                CREATE TABLE IF NOT EXISTS user_events (
                    id BIGSERIAL PRIMARY KEY,
                    actor_key TEXT NOT NULL,
                    user_id TEXT,
                    email TEXT,
                    name TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'guest',
                    event_type TEXT NOT NULL,
                    path TEXT NOT NULL DEFAULT '/',
                    detail TEXT NOT NULL DEFAULT '',
                    device TEXT NOT NULL DEFAULT '',
                    ip_masked TEXT NOT NULL DEFAULT '',
                    created_at BIGINT NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_user_events_created ON user_events (created_at DESC);
                CREATE INDEX IF NOT EXISTS idx_user_presence_seen ON user_presence (last_seen_at DESC);
                """
            )
        else:
            cur.executescript(
                """
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    name TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'member',
                    created_at INTEGER NOT NULL,
                    last_login_at INTEGER NOT NULL
                );
                CREATE TABLE IF NOT EXISTS user_presence (
                    actor_key TEXT PRIMARY KEY,
                    user_id TEXT,
                    email TEXT,
                    name TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'guest',
                    is_guest INTEGER NOT NULL DEFAULT 1,
                    current_path TEXT NOT NULL DEFAULT '/',
                    current_action TEXT NOT NULL DEFAULT 'Membuka halaman',
                    device TEXT NOT NULL DEFAULT '',
                    ip_masked TEXT NOT NULL DEFAULT '',
                    first_seen_at INTEGER NOT NULL,
                    last_seen_at INTEGER NOT NULL,
                    total_events INTEGER NOT NULL DEFAULT 1
                );
                CREATE TABLE IF NOT EXISTS user_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    actor_key TEXT NOT NULL,
                    user_id TEXT,
                    email TEXT,
                    name TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'guest',
                    event_type TEXT NOT NULL,
                    path TEXT NOT NULL DEFAULT '/',
                    detail TEXT NOT NULL DEFAULT '',
                    device TEXT NOT NULL DEFAULT '',
                    ip_masked TEXT NOT NULL DEFAULT '',
                    created_at INTEGER NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_user_events_created ON user_events (created_at DESC);
                CREATE INDEX IF NOT EXISTS idx_user_presence_seen ON user_presence (last_seen_at DESC);
                """
            )
        conn.commit()
        # Migrasi kolom profil opsional (avatar_data, bio, institution) secara idempoten
        if is_pg:
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_data TEXT NOT NULL DEFAULT ''")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT NOT NULL DEFAULT ''")
            cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS institution TEXT NOT NULL DEFAULT ''")
        else:
            cur.execute("PRAGMA table_info(users)")
            existing_cols = {row[1] for row in cur.fetchall()}
            if "avatar_data" not in existing_cols:
                cur.execute("ALTER TABLE users ADD COLUMN avatar_data TEXT NOT NULL DEFAULT ''")
            if "bio" not in existing_cols:
                cur.execute("ALTER TABLE users ADD COLUMN bio TEXT NOT NULL DEFAULT ''")
            if "institution" not in existing_cols:
                cur.execute("ALTER TABLE users ADD COLUMN institution TEXT NOT NULL DEFAULT ''")
        conn.commit()
        _SCHEMA_READY = True
    finally:
        conn.close()


def _hash_password(password: str) -> str:
    salt = os.urandom(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 260_000)
    return f"pbkdf2_sha256$260000${salt.hex()}${dk.hex()}"


def _verify_password(password: str, stored: str) -> bool:
    try:
        alg, iters_s, salt_hex, dk_hex = stored.split("$", 3)
        if alg != "pbkdf2_sha256":
            return False
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), bytes.fromhex(salt_hex), int(iters_s))
        return hmac.compare_digest(dk.hex(), dk_hex)
    except Exception:
        return False


def _b64u(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64u_dec(s: str) -> bytes:
    pad = "=" * ((4 - len(s) % 4) % 4)
    return base64.urlsafe_b64decode(s + pad)


def issue_token(user: dict[str, Any]) -> str:
    now = int(time.time())
    header = _b64u(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = _b64u(
        json.dumps(
            {
                "sub": user["id"],
                "email": user["email"],
                "name": user["name"],
                "role": user["role"],
                "iat": now,
                "exp": now + TOKEN_TTL_SEC,
            },
            separators=(",", ":"),
        ).encode()
    )
    sig = _b64u(hmac.new(AUTH_SECRET.encode("utf-8"), f"{header}.{payload}".encode("ascii"), hashlib.sha256).digest())
    return f"{header}.{payload}.{sig}"


def verify_token(token: str | None) -> dict[str, Any] | None:
    if not token:
        return None
    parts = token.strip().split(".")
    if len(parts) != 3:
        return None
    header, payload, sig = parts
    expected = _b64u(hmac.new(AUTH_SECRET.encode("utf-8"), f"{header}.{payload}".encode("ascii"), hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expected):
        return None
    try:
        data = json.loads(_b64u_dec(payload).decode("utf-8"))
        if int(data.get("exp", 0)) < int(time.time()):
            return None
        # Selalu sinkronkan status owner jika email cocok OWNER_EMAIL
        if str(data.get("email", "")).lower() == OWNER_EMAIL:
            data["role"] = "owner"
        return data
    except Exception:
        return None


def mask_ip(ip: str) -> str:
    clean = (ip or "").strip()
    if not clean:
        return "unknown"
    if "." in clean:
        parts = clean.split(".")
        if len(parts) == 4:
            return f"{parts[0]}.{parts[1]}.{parts[2]}.x"
    if ":" in clean:
        parts = clean.split(":")
        return ":".join(parts[:3]) + ":x"
    return clean[:24]


def register_user(name: str, email: str, password: str, ip: str = "", device: str = "") -> dict[str, Any]:
    init_auth_db()
    clean_name = re.sub(r"\s+", " ", (name or "").strip())[:80]
    clean_email = (email or "").strip().lower()[:140]
    if len(clean_name) < 2:
        raise ValueError("Nama minimal 2 karakter.")
    if not EMAIL_RE.match(clean_email):
        raise ValueError("Format email tidak valid.")
    if len(password or "") < 8:
        raise ValueError("Kata sandi minimal 8 karakter.")

    role = "owner" if clean_email == OWNER_EMAIL else "member"
    uid = f"usr_{uuid.uuid4().hex[:14]}"
    now_ms = int(time.time() * 1000)
    pw_hash = _hash_password(password)

    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        cur.execute(_q("SELECT id FROM users WHERE email = ?", is_pg), (clean_email,))
        if cur.fetchone():
            raise FileExistsError("Email sudah terdaftar. Silakan masuk (Sign In).")
        cur.execute(
            _q(
                "INSERT INTO users (id, email, name, password_hash, role, created_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                is_pg,
            ),
            (uid, clean_email, clean_name, pw_hash, role, now_ms, now_ms),
        )
        conn.commit()
    finally:
        conn.close()

    user = {
        "id": uid,
        "email": clean_email,
        "name": clean_name,
        "role": role,
        "created_at": now_ms,
        "avatar_data": "",
        "bio": "",
        "institution": "",
    }
    record_telemetry(
        actor_key=uid,
        user=user,
        event_type="signup",
        path="/auth",
        detail="Mendaftar akun baru",
        device=device,
        ip=ip,
    )
    return {"user": user, "token": issue_token(user)}


def authenticate_user(email: str, password: str, ip: str = "", device: str = "") -> dict[str, Any]:
    init_auth_db()
    raw_ident = (email or "").strip().lower()[:140]
    clean_email = OWNER_EMAIL if raw_ident in ("admin", "owner") else raw_ident
    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                "SELECT id, email, name, password_hash, role, created_at, avatar_data, bio, institution FROM users WHERE email = ?",
                is_pg,
            ),
            (clean_email,),
        )
        row = _fetchone_dict(cur, is_pg)
        if not row or not _verify_password(password or "", row["password_hash"]):
            raise PermissionError("Username, email, atau kata sandi salah.")

        role = "owner" if clean_email == OWNER_EMAIL else row["role"]
        now_ms = int(time.time() * 1000)
        cur.execute(_q("UPDATE users SET last_login_at = ?, role = ? WHERE id = ?", is_pg), (now_ms, role, row["id"]))
        conn.commit()
    finally:
        conn.close()

    user = {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"],
        "role": role,
        "created_at": row["created_at"],
        "avatar_data": row.get("avatar_data") or "",
        "bio": row.get("bio") or "",
        "institution": row.get("institution") or "",
    }
    record_telemetry(
        actor_key=user["id"],
        user=user,
        event_type="signin",
        path="/auth",
        detail="Masuk ke akun",
        device=device,
        ip=ip,
    )
    return {"user": user, "token": issue_token(user)}


def get_user_by_id(user_id: str) -> dict[str, Any] | None:
    init_auth_db()
    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                "SELECT id, email, name, role, created_at, last_login_at, avatar_data, bio, institution FROM users WHERE id = ?",
                is_pg,
            ),
            (user_id,),
        )
        row = _fetchone_dict(cur, is_pg)
        if not row:
            return None
        if str(row.get("email", "")).lower() == OWNER_EMAIL:
            row["role"] = "owner"
        row["avatar_data"] = row.get("avatar_data") or ""
        row["bio"] = row.get("bio") or ""
        row["institution"] = row.get("institution") or ""
        return row
    finally:
        conn.close()


def update_user_profile(
    user_id: str,
    name: str | None = None,
    avatar_data: str | None = None,
    bio: str | None = None,
    institution: str | None = None,
) -> dict[str, Any]:
    init_auth_db()
    existing = get_user_by_id(user_id)
    if not existing:
        raise KeyError("Akun pengguna tidak ditemukan.")

    new_name = existing["name"]
    if name is not None:
        cleaned = re.sub(r"\s+", " ", name.strip())[:80]
        if len(cleaned) < 2:
            raise ValueError("Nama lengkap minimal 2 karakter.")
        new_name = cleaned

    new_avatar = existing.get("avatar_data", "")
    if avatar_data is not None:
        av = avatar_data.strip()
        if av:
            if not re.match(r"^data:image/(webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$", av):
                raise ValueError("Format foto profil harus berupa gambar WebP, JPEG, atau PNG.")
            if len(av) > 480_000:
                raise ValueError("Ukuran foto profil terlalu besar (maksimal ~350 KB setelah kompresi).")
        new_avatar = av

    new_bio = existing.get("bio", "")
    if bio is not None:
        new_bio = bio.strip()[:240]

    new_inst = existing.get("institution", "")
    if institution is not None:
        new_inst = re.sub(r"\s+", " ", institution.strip())[:100]

    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                "UPDATE users SET name = ?, avatar_data = ?, bio = ?, institution = ? WHERE id = ?",
                is_pg,
            ),
            (new_name, new_avatar, new_bio, new_inst, user_id),
        )
        cur.execute(
            _q("UPDATE user_presence SET name = ? WHERE user_id = ? OR actor_key = ?", is_pg),
            (new_name, user_id, user_id),
        )
        try:
            cur.execute(
                _q("UPDATE user_streaks SET display_name = ? WHERE user_id = ?", is_pg),
                (new_name, user_id),
            )
        except Exception:
            pass
        conn.commit()
    finally:
        conn.close()

    updated = get_user_by_id(user_id)
    assert updated is not None
    return updated


def change_user_password(user_id: str, old_password: str, new_password: str) -> dict[str, Any]:
    init_auth_db()
    if len(new_password or "") < 8:
        raise ValueError("Kata sandi baru minimal 8 karakter.")
    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        cur.execute(_q("SELECT id, password_hash FROM users WHERE id = ?", is_pg), (user_id,))
        row = _fetchone_dict(cur, is_pg)
        if not row or not _verify_password(old_password or "", row["password_hash"]):
            raise PermissionError("Kata sandi lama tidak sesuai.")
        new_hash = _hash_password(new_password)
        cur.execute(_q("UPDATE users SET password_hash = ? WHERE id = ?", is_pg), (new_hash, user_id))
        conn.commit()
        return {"ok": True}
    finally:
        conn.close()


def delete_member_user(target_user_id: str) -> dict[str, Any]:
    init_auth_db()
    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        cur.execute(_q("SELECT id, email, role FROM users WHERE id = ?", is_pg), (target_user_id,))
        row = _fetchone_dict(cur, is_pg)
        if not row:
            raise KeyError("Akun pengguna tidak ditemukan.")
        if row["role"] == "owner" or str(row["email"]).lower() == OWNER_EMAIL:
            raise PermissionError("Akun Admin/Owner utama tidak dapat dihapus.")
        cur.execute(_q("DELETE FROM user_presence WHERE actor_key = ? OR user_id = ?", is_pg), (target_user_id, target_user_id))
        cur.execute(_q("DELETE FROM users WHERE id = ?", is_pg), (target_user_id,))
        conn.commit()
        return {"ok": True, "deleted_user_id": target_user_id, "deleted_email": row["email"]}
    finally:
        conn.close()


def record_telemetry(
    actor_key: str,
    user: dict[str, Any] | None,
    event_type: str,
    path: str,
    detail: str = "",
    device: str = "",
    ip: str = "",
) -> dict[str, Any]:
    init_auth_db()
    now_ms = int(time.time() * 1000)
    clean_actor = (user["id"] if user else actor_key or f"guest_{uuid.uuid4().hex[:8]}")[:100]
    uid = user["id"] if user else None
    email = user["email"] if user else None
    name = (user["name"] if user else f"Tamu #{clean_actor[-5:].upper()}")[:80]
    role = user["role"] if user else "guest"
    is_guest = 0 if user else 1
    clean_path = (path or "/")[:180]
    clean_type = (event_type or "page_view")[:40]
    clean_detail = (detail or clean_type)[:220]
    clean_device = (device or "")[:120]
    ip_m = mask_ip(ip)

    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                """
                INSERT INTO user_presence
                    (actor_key, user_id, email, name, role, is_guest, current_path, current_action, device, ip_masked, first_seen_at, last_seen_at, total_events)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
                ON CONFLICT(actor_key) DO UPDATE SET
                    user_id = COALESCE(excluded.user_id, user_presence.user_id),
                    email = COALESCE(excluded.email, user_presence.email),
                    name = excluded.name,
                    role = excluded.role,
                    is_guest = excluded.is_guest,
                    current_path = excluded.current_path,
                    current_action = excluded.current_action,
                    device = CASE WHEN excluded.device <> '' THEN excluded.device ELSE user_presence.device END,
                    ip_masked = CASE WHEN excluded.ip_masked <> '' THEN excluded.ip_masked ELSE user_presence.ip_masked END,
                    last_seen_at = excluded.last_seen_at,
                    total_events = user_presence.total_events + 1
                """,
                is_pg,
            ),
            (clean_actor, uid, email, name, role, is_guest, clean_path, clean_detail, clean_device, ip_m, now_ms, now_ms),
        )
        # Jangan spam log event untuk heartbeat rutin; cukup simpan aksi nyata & page_view
        if clean_type != "heartbeat":
            cur.execute(
                _q(
                    """
                    INSERT INTO user_events
                        (actor_key, user_id, email, name, role, event_type, path, detail, device, ip_masked, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    is_pg,
                ),
                (clean_actor, uid, email, name, role, clean_type, clean_path, clean_detail, clean_device, ip_m, now_ms),
            )
        conn.commit()
        return {"ok": True, "ts": now_ms}
    finally:
        conn.close()


def get_owner_monitoring_overview() -> dict[str, Any]:
    init_auth_db()
    now_ms = int(time.time() * 1000)
    online_cutoff = now_ms - (3 * 60 * 1000)  # aktif dalam 3 menit terakhir
    day_cutoff = now_ms - (24 * 3600 * 1000)

    conn, is_pg = _open_db()
    try:
        cur = conn.cursor()

        cur.execute("SELECT COUNT(*) FROM users")
        total_users = int(cur.fetchone()[0])

        cur.execute(_q("SELECT COUNT(*) FROM user_presence WHERE last_seen_at >= ?", is_pg), (online_cutoff,))
        online_now = int(cur.fetchone()[0])

        cur.execute(_q("SELECT COUNT(*) FROM user_presence WHERE last_seen_at >= ? AND is_guest = 0", is_pg), (online_cutoff,))
        online_members = int(cur.fetchone()[0])

        cur.execute(_q("SELECT COUNT(*) FROM user_events WHERE created_at >= ?", is_pg), (day_cutoff,))
        events_24h = int(cur.fetchone()[0])

        cur.execute("SELECT COUNT(*) FROM user_events")
        total_events = int(cur.fetchone()[0])

        cur.execute(
            _q(
                """
                SELECT actor_key, user_id, email, name, role, is_guest, current_path, current_action, device, ip_masked, first_seen_at, last_seen_at, total_events
                FROM user_presence
                WHERE last_seen_at >= ?
                ORDER BY last_seen_at DESC
                LIMIT 60
                """,
                is_pg,
            ),
            (online_cutoff,),
        )
        online_users = _fetchall_dicts(cur, is_pg)

        cur.execute(
            """
            SELECT u.id, u.email, u.name, u.role, u.created_at, u.last_login_at,
                   p.current_path, p.current_action, p.device, p.ip_masked, p.last_seen_at, p.total_events
            FROM users u
            LEFT JOIN user_presence p ON p.actor_key = u.id
            ORDER BY COALESCE(p.last_seen_at, u.last_login_at) DESC
            LIMIT 200
            """
        )
        users_list = _fetchall_dicts(cur, is_pg)
        for u in users_list:
            u["is_online"] = bool(u.get("last_seen_at") and int(u["last_seen_at"]) >= online_cutoff)

        cur.execute(
            """
            SELECT id, actor_key, user_id, email, name, role, event_type, path, detail, device, ip_masked, created_at
            FROM user_events
            ORDER BY created_at DESC
            LIMIT 80
            """
        )
        recent_events = _fetchall_dicts(cur, is_pg)

        cur.execute(
            _q(
                """
                SELECT path, COUNT(*) AS hits
                FROM user_events
                WHERE created_at >= ?
                GROUP BY path
                ORDER BY hits DESC
                LIMIT 12
                """,
                is_pg,
            ),
            (day_cutoff,),
        )
        top_pages = _fetchall_dicts(cur, is_pg)

        return {
            "ok": True,
            "storage": "postgresql" if is_pg else "sqlite",
            "server_time_ms": now_ms,
            "summary": {
                "total_users": total_users,
                "online_now": online_now,
                "online_members": online_members,
                "online_guests": max(0, online_now - online_members),
                "events_24h": events_24h,
                "total_events": total_events,
            },
            "online_users": online_users,
            "users": users_list,
            "recent_events": recent_events,
            "top_pages": top_pages,
        }
    finally:
        conn.close()
