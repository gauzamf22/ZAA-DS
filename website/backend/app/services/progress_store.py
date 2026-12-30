"""Persistensi Dual Driver (PostgreSQL Cloud / SQLite Lokal) untuk progress, leaderboard, & chat sessions."""
from __future__ import annotations

import json
import os
import sqlite3
import time
from typing import Any

from app.config import PROGRESS_DB_PATH

DATABASE_URL: str = os.environ.get("DATABASE_URL", "").strip()
_DB_READY = False


def _use_pg() -> bool:
    return DATABASE_URL.startswith(("postgres://", "postgresql://"))


def _open():
    if _use_pg():
        import psycopg2

        url = DATABASE_URL
        if url.startswith("postgres://"):
            url = "postgresql://" + url[len("postgres://") :]
        return psycopg2.connect(url, connect_timeout=8), True
    conn = sqlite3.connect(PROGRESS_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn, False


def _q(sql: str, is_pg: bool) -> str:
    return sql.replace("?", "%s") if is_pg else sql


def _fetchall(cur, is_pg: bool) -> list[dict[str, Any]]:
    rows = cur.fetchall()
    if not is_pg:
        return [dict(r) for r in rows]
    cols = [d[0] for d in cur.description]
    return [dict(zip(cols, r)) for r in rows]


def init_db() -> None:
    global _DB_READY
    if _DB_READY:
        return
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        if is_pg:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS kv_progress (
                    namespace TEXT NOT NULL,
                    item_key TEXT NOT NULL,
                    payload TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    PRIMARY KEY (namespace, item_key)
                );
                CREATE TABLE IF NOT EXISTS leaderboard (
                    id BIGSERIAL PRIMARY KEY,
                    competition_id TEXT NOT NULL,
                    label TEXT NOT NULL,
                    notes TEXT DEFAULT '',
                    roc_auc DOUBLE PRECISION,
                    pr_auc DOUBLE PRECISION,
                    f1 DOUBLE PRECISION,
                    log_loss DOUBLE PRECISION,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS chat_sessions (
                    client_id TEXT NOT NULL,
                    session_id TEXT NOT NULL,
                    payload TEXT NOT NULL,
                    updated_at BIGINT NOT NULL,
                    PRIMARY KEY (client_id, session_id)
                );
                CREATE INDEX IF NOT EXISTS idx_chat_sessions_client ON chat_sessions (client_id, updated_at DESC);
                """
            )
        else:
            cur.executescript(
                """
                CREATE TABLE IF NOT EXISTS kv_progress (
                    namespace TEXT NOT NULL,
                    item_key TEXT NOT NULL,
                    payload TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    PRIMARY KEY (namespace, item_key)
                );
                CREATE TABLE IF NOT EXISTS leaderboard (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    competition_id TEXT NOT NULL,
                    label TEXT NOT NULL,
                    notes TEXT DEFAULT '',
                    roc_auc REAL,
                    pr_auc REAL,
                    f1 REAL,
                    log_loss REAL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS chat_sessions (
                    client_id TEXT NOT NULL,
                    session_id TEXT NOT NULL,
                    payload TEXT NOT NULL,
                    updated_at INTEGER NOT NULL,
                    PRIMARY KEY (client_id, session_id)
                );
                CREATE INDEX IF NOT EXISTS idx_chat_sessions_client ON chat_sessions (client_id, updated_at DESC);
                """
            )
        conn.commit()
        _DB_READY = True
    finally:
        conn.close()


def get_all_progress() -> dict[str, dict[str, Any]]:
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute("SELECT namespace, item_key, payload, updated_at FROM kv_progress")
        rows = _fetchall(cur, is_pg)
        out: dict[str, dict[str, Any]] = {}
        for r in rows:
            out.setdefault(r["namespace"], {})[r["item_key"]] = {
                "data": json.loads(r["payload"]),
                "updated_at": r["updated_at"],
            }
        return out
    finally:
        conn.close()


def upsert_progress(namespace: str, item_key: str, data: Any) -> dict[str, Any]:
    init_db()
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                """
                INSERT INTO kv_progress (namespace, item_key, payload, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(namespace, item_key) DO UPDATE SET
                    payload = excluded.payload,
                    updated_at = excluded.updated_at
                """,
                is_pg,
            ),
            (namespace, item_key, json.dumps(data, ensure_ascii=False), now),
        )
        conn.commit()
        return {"ok": True, "namespace": namespace, "item_key": item_key, "updated_at": now}
    finally:
        conn.close()


def add_leaderboard_entry(
    competition_id: str,
    label: str,
    notes: str,
    metrics: dict[str, Any],
) -> dict[str, Any]:
    init_db()
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        if is_pg:
            cur.execute(
                """
                INSERT INTO leaderboard (competition_id, label, notes, roc_auc, pr_auc, f1, log_loss, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """,
                (
                    competition_id,
                    label,
                    notes,
                    metrics.get("roc_auc"),
                    metrics.get("pr_auc"),
                    metrics.get("f1"),
                    metrics.get("log_loss"),
                    now,
                ),
            )
            new_id = cur.fetchone()[0]
        else:
            cur.execute(
                """
                INSERT INTO leaderboard (competition_id, label, notes, roc_auc, pr_auc, f1, log_loss, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    competition_id,
                    label,
                    notes,
                    metrics.get("roc_auc"),
                    metrics.get("pr_auc"),
                    metrics.get("f1"),
                    metrics.get("log_loss"),
                    now,
                ),
            )
            new_id = cur.lastrowid
        conn.commit()
        return {"id": new_id, "created_at": now, **metrics}
    finally:
        conn.close()


def list_leaderboard(competition_id: str = "ara-its-8-churn") -> list[dict[str, Any]]:
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                """
                SELECT id, competition_id, label, notes, roc_auc, pr_auc, f1, log_loss, created_at
                FROM leaderboard
                WHERE competition_id = ?
                ORDER BY roc_auc DESC, id DESC
                """,
                is_pg,
            ),
            (competition_id,),
        )
        return _fetchall(cur, is_pg)
    finally:
        conn.close()


def list_chat_sessions(client_id: str, limit: int = 200) -> list[dict[str, Any]]:
    init_db()
    clean_client = (client_id or "default").strip()[:120]
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q("SELECT payload FROM chat_sessions WHERE client_id = ? ORDER BY updated_at DESC LIMIT ?", is_pg),
            (clean_client, max(1, min(limit, 300))),
        )
        rows = _fetchall(cur, is_pg)
        out: list[dict[str, Any]] = []
        for r in rows:
            try:
                out.append(json.loads(r["payload"]))
            except Exception:
                pass
        return out
    finally:
        conn.close()


def sync_chat_sessions(client_id: str, sessions: list[dict[str, Any]]) -> dict[str, Any]:
    init_db()
    clean_client = (client_id or "default").strip()[:120]
    conn, is_pg = _open()
    saved = 0
    try:
        cur = conn.cursor()
        for sess in sessions[:200]:
            sid = str(sess.get("id") or "").strip()[:120]
            if not sid:
                continue
            updated_at = int(sess.get("updatedAt") or int(time.time() * 1000))
            cur.execute(
                _q(
                    """
                    INSERT INTO chat_sessions (client_id, session_id, payload, updated_at)
                    VALUES (?, ?, ?, ?)
                    ON CONFLICT(client_id, session_id) DO UPDATE SET
                        payload = CASE WHEN excluded.updated_at >= chat_sessions.updated_at THEN excluded.payload ELSE chat_sessions.payload END,
                        updated_at = CASE WHEN excluded.updated_at >= chat_sessions.updated_at THEN excluded.updated_at ELSE chat_sessions.updated_at END
                    """,
                    is_pg,
                ),
                (clean_client, sid, json.dumps(sess, ensure_ascii=False), updated_at),
            )
            saved += 1
        conn.commit()
        return {"ok": True, "saved": saved}
    finally:
        conn.close()


def delete_chat_session(client_id: str, session_id: str) -> dict[str, Any]:
    init_db()
    clean_client = (client_id or "default").strip()[:120]
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q("DELETE FROM chat_sessions WHERE client_id = ? AND session_id = ?", is_pg),
            (clean_client, session_id.strip()[:120]),
        )
        conn.commit()
        return {"ok": True, "deleted": session_id}
    finally:
        conn.close()
