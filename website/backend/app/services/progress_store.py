"""Persistensi SQLite untuk progress belajar, skor kuis, checklist, refleksi, dan leaderboard kompetisi."""
from __future__ import annotations

import json
import sqlite3
import time
from typing import Any

from app.config import PROGRESS_DB_PATH


def _conn() -> sqlite3.Connection:
    conn = sqlite3.connect(PROGRESS_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = _conn()
    try:
        conn.executescript(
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
    finally:
        conn.close()


def get_all_progress() -> dict[str, dict[str, Any]]:
    init_db()
    conn = _conn()
    try:
        rows = conn.execute("SELECT namespace, item_key, payload, updated_at FROM kv_progress").fetchall()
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
    conn = _conn()
    try:
        conn.execute(
            """
            INSERT INTO kv_progress (namespace, item_key, payload, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(namespace, item_key) DO UPDATE SET
                payload = excluded.payload,
                updated_at = excluded.updated_at
            """,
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
    conn = _conn()
    try:
        cur = conn.execute(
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
        conn.commit()
        return {"id": cur.lastrowid, "created_at": now, **metrics}
    finally:
        conn.close()


def list_leaderboard(competition_id: str = "ara-its-8-churn") -> list[dict[str, Any]]:
    init_db()
    conn = _conn()
    try:
        rows = conn.execute(
            """
            SELECT id, competition_id, label, notes, roc_auc, pr_auc, f1, log_loss, created_at
            FROM leaderboard
            WHERE competition_id = ?
            ORDER BY roc_auc DESC, id DESC
            """,
            (competition_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def list_chat_sessions(client_id: str, limit: int = 200) -> list[dict[str, Any]]:
    init_db()
    clean_client = (client_id or "default").strip()[:120]
    conn = _conn()
    try:
        rows = conn.execute(
            "SELECT payload FROM chat_sessions WHERE client_id = ? ORDER BY updated_at DESC LIMIT ?",
            (clean_client, max(1, min(limit, 300))),
        ).fetchall()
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
    conn = _conn()
    saved = 0
    try:
        for sess in sessions[:200]:
            sid = str(sess.get("id") or "").strip()[:120]
            if not sid:
                continue
            updated_at = int(sess.get("updatedAt") or int(time.time() * 1000))
            conn.execute(
                """
                INSERT INTO chat_sessions (client_id, session_id, payload, updated_at)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(client_id, session_id) DO UPDATE SET
                    payload = CASE WHEN excluded.updated_at >= chat_sessions.updated_at THEN excluded.payload ELSE chat_sessions.payload END,
                    updated_at = MAX(chat_sessions.updated_at, excluded.updated_at)
                """,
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
    conn = _conn()
    try:
        conn.execute(
            "DELETE FROM chat_sessions WHERE client_id = ? AND session_id = ?",
            (clean_client, session_id.strip()[:120]),
        )
        conn.commit()
        return {"ok": True, "deleted": session_id}
    finally:
        conn.close()
