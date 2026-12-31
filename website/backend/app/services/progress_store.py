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
                CREATE TABLE IF NOT EXISTS hosted_competitions (
                    id TEXT PRIMARY KEY,
                    metadata_json TEXT NOT NULL,
                    train_filename TEXT DEFAULT '',
                    train_blob BYTEA,
                    test_filename TEXT DEFAULT '',
                    test_blob BYTEA,
                    solution_filename TEXT DEFAULT '',
                    solution_blob BYTEA,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS site_announcements (
                    id BIGSERIAL PRIMARY KEY,
                    title TEXT NOT NULL,
                    message TEXT NOT NULL,
                    badge_label TEXT DEFAULT 'Update Baru',
                    cta_href TEXT DEFAULT '/kasus',
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS user_streaks (
                    user_id TEXT PRIMARY KEY,
                    display_name TEXT NOT NULL,
                    streak_count INTEGER NOT NULL DEFAULT 1,
                    best_streak INTEGER NOT NULL DEFAULT 1,
                    updated_at TEXT NOT NULL
                );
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
                CREATE TABLE IF NOT EXISTS hosted_competitions (
                    id TEXT PRIMARY KEY,
                    metadata_json TEXT NOT NULL,
                    train_filename TEXT DEFAULT '',
                    train_blob BLOB,
                    test_filename TEXT DEFAULT '',
                    test_blob BLOB,
                    solution_filename TEXT DEFAULT '',
                    solution_blob BLOB,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS site_announcements (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    message TEXT NOT NULL,
                    badge_label TEXT DEFAULT 'Update Baru',
                    cta_href TEXT DEFAULT '/kasus',
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS user_streaks (
                    user_id TEXT PRIMARY KEY,
                    display_name TEXT NOT NULL,
                    streak_count INTEGER NOT NULL DEFAULT 1,
                    best_streak INTEGER NOT NULL DEFAULT 1,
                    updated_at TEXT NOT NULL
                );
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


# ---- Kaggle-Style Admin-Hosted Competitions & Live Announcements ----

def upsert_hosted_competition(
    comp_id: str,
    metadata: dict[str, Any],
    train_filename: str,
    train_blob: bytes | None,
    test_filename: str,
    test_blob: bytes | None,
    solution_filename: str,
    solution_blob: bytes | None,
) -> dict[str, Any]:
    init_db()
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        if is_pg:
            import psycopg2
            tr_val = psycopg2.Binary(train_blob) if train_blob is not None else None
            te_val = psycopg2.Binary(test_blob) if test_blob is not None else None
            sol_val = psycopg2.Binary(solution_blob) if solution_blob is not None else None
        else:
            tr_val, te_val, sol_val = train_blob, test_blob, solution_blob

        cur.execute(
            _q(
                """
                INSERT INTO hosted_competitions (
                    id, metadata_json, train_filename, train_blob,
                    test_filename, test_blob, solution_filename, solution_blob, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    metadata_json = excluded.metadata_json,
                    train_filename = CASE WHEN excluded.train_blob IS NOT NULL THEN excluded.train_filename ELSE hosted_competitions.train_filename END,
                    train_blob = CASE WHEN excluded.train_blob IS NOT NULL THEN excluded.train_blob ELSE hosted_competitions.train_blob END,
                    test_filename = CASE WHEN excluded.test_blob IS NOT NULL THEN excluded.test_filename ELSE hosted_competitions.test_filename END,
                    test_blob = CASE WHEN excluded.test_blob IS NOT NULL THEN excluded.test_blob ELSE hosted_competitions.test_blob END,
                    solution_filename = CASE WHEN excluded.solution_blob IS NOT NULL THEN excluded.solution_filename ELSE hosted_competitions.solution_filename END,
                    solution_blob = CASE WHEN excluded.solution_blob IS NOT NULL THEN excluded.solution_blob ELSE hosted_competitions.solution_blob END
                """,
                is_pg,
            ),
            (comp_id, json.dumps(metadata, ensure_ascii=False), train_filename, tr_val, test_filename, te_val, solution_filename, sol_val, now),
        )
        conn.commit()
        return {"ok": True, "id": comp_id, "created_at": now}
    finally:
        conn.close()


def list_hosted_competitions() -> list[dict[str, Any]]:
    """Mengembalikan metadata publik kompetisi yang di-host Admin (TIDAK pernah mengirim solution_blob)."""
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT id, metadata_json, train_filename, test_filename,
                   (train_blob IS NOT NULL) AS has_train,
                   (test_blob IS NOT NULL) AS has_test,
                   (solution_blob IS NOT NULL) AS has_solution, created_at
            FROM hosted_competitions
            ORDER BY created_at DESC
            """
        )
        rows = _fetchall(cur, is_pg)
        out: list[dict[str, Any]] = []
        for r in rows:
            try:
                meta = json.loads(r["metadata_json"])
            except Exception:
                meta = {"id": r["id"], "title": r["id"]}
            meta["id"] = r["id"]
            meta["hosted_live"] = True
            meta["train_filename"] = r.get("train_filename") or ""
            meta["test_filename"] = r.get("test_filename") or ""
            meta["has_train"] = bool(r.get("has_train"))
            meta["has_test"] = bool(r.get("has_test"))
            meta["has_solution"] = bool(r.get("has_solution"))
            meta["created_at"] = r.get("created_at") or ""
            out.append(meta)
        return out
    finally:
        conn.close()


def get_hosted_competition_public_file(comp_id: str, kind: str) -> tuple[str, bytes] | None:
    """Hanya mengizinkan unduh 'train' atau 'test' — kunci jawaban 'solution' dilarang keras."""
    if kind not in ("train", "test"):
        return None
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        col_fn = f"{kind}_filename"
        col_blob = f"{kind}_blob"
        cur.execute(
            _q(f"SELECT {col_fn}, {col_blob} FROM hosted_competitions WHERE id = ?", is_pg),
            (comp_id,),
        )
        row = cur.fetchone()
        if not row or row[1] is None:
            return None
        return str(row[0] or f"{kind}.csv"), bytes(row[1])
    finally:
        conn.close()


def get_hosted_competition_for_grading(comp_id: str) -> dict[str, Any] | None:
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q("SELECT id, metadata_json, solution_filename, solution_blob FROM hosted_competitions WHERE id = ?", is_pg),
            (comp_id,),
        )
        row = cur.fetchone()
        if not row:
            return None
        meta = json.loads(row[1]) if row[1] else {}
        return {
            "id": row[0],
            "metadata": meta,
            "solution_filename": str(row[2] or "solution.csv"),
            "solution_blob": bytes(row[3]) if row[3] is not None else None,
        }
    finally:
        conn.close()


def delete_hosted_competition(comp_id: str) -> dict[str, Any]:
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(_q("DELETE FROM hosted_competitions WHERE id = ?", is_pg), (comp_id,))
        conn.commit()
        return {"ok": True, "deleted": comp_id}
    finally:
        conn.close()


def create_site_announcement(title: str, message: str, badge_label: str = "Update Baru", cta_href: str = "/kasus") -> dict[str, Any]:
    init_db()
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        if is_pg:
            cur.execute(
                """
                INSERT INTO site_announcements (title, message, badge_label, cta_href, created_at)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING id
                """,
                (title[:140], message[:500], badge_label[:40], cta_href[:160], now),
            )
            aid = cur.fetchone()[0]
        else:
            cur.execute(
                """
                INSERT INTO site_announcements (title, message, badge_label, cta_href, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (title[:140], message[:500], badge_label[:40], cta_href[:160], now),
            )
            aid = cur.lastrowid
        conn.commit()
        return {"id": aid, "title": title, "message": message, "badge_label": badge_label, "cta_href": cta_href, "created_at": now}
    finally:
        conn.close()


def list_site_announcements(limit: int = 25) -> list[dict[str, Any]]:
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q("SELECT id, title, message, badge_label, cta_href, created_at FROM site_announcements ORDER BY id DESC LIMIT ?", is_pg),
            (limit,),
        )
        return _fetchall(cur, is_pg)
    finally:
        conn.close()


def delete_site_announcement(ann_id: int) -> dict[str, Any]:
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(_q("DELETE FROM site_announcements WHERE id = ?", is_pg), (ann_id,))
        conn.commit()
        return {"ok": True, "deleted": ann_id}
    finally:
        conn.close()


def upsert_user_streak(user_id: str, display_name: str, streak_count: int, best_streak: int) -> dict[str, Any]:
    init_db()
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    clean_uid = str(user_id).strip()[:120]
    clean_name = str(display_name or "Pengguna").strip()[:80]
    sc = max(1, min(int(streak_count), 3650))
    bs = max(sc, min(int(best_streak), 3650))
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                """
                INSERT INTO user_streaks (user_id, display_name, streak_count, best_streak, updated_at)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(user_id) DO UPDATE SET
                    display_name = excluded.display_name,
                    streak_count = excluded.streak_count,
                    best_streak = CASE WHEN excluded.best_streak > user_streaks.best_streak THEN excluded.best_streak ELSE user_streaks.best_streak END,
                    updated_at = excluded.updated_at
                """,
                is_pg,
            ),
            (clean_uid, clean_name, sc, bs, now),
        )
        conn.commit()
        return {"ok": True, "user_id": clean_uid, "display_name": clean_name, "streak_count": sc, "best_streak": bs}
    finally:
        conn.close()


def get_global_user_rankings(limit: int = 50) -> dict[str, Any]:
    """Mengembalikan papan peringkat publik lintas pengguna (tanpa email/data sensitif)."""
    init_db()
    conn, is_pg = _open()
    try:
        cur = conn.cursor()
        cur.execute(
            _q(
                """
                SELECT display_name, streak_count, best_streak, updated_at
                FROM user_streaks
                ORDER BY streak_count DESC, best_streak DESC, updated_at DESC
                LIMIT ?
                """,
                is_pg,
            ),
            (limit,),
        )
        streak_rows = _fetchall(cur, is_pg)

        cur.execute(
            _q(
                """
                SELECT id, competition_id, label, notes, roc_auc, f1, log_loss, created_at
                FROM leaderboard
                ORDER BY roc_auc DESC, id DESC
                LIMIT ?
                """,
                is_pg,
            ),
            (limit * 2,),
        )
        comp_rows = _fetchall(cur, is_pg)
        return {
            "streak_ranking": streak_rows,
            "competition_entries": comp_rows,
        }
    finally:
        conn.close()
