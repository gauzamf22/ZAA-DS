"""Router Kompetisi dan Papan Peringkat Lokal (Simulasi Lomba DS)."""
from __future__ import annotations

import io
import sys
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import SOURCE_ROOT
from app.services.progress_store import add_leaderboard_entry, list_leaderboard

router = APIRouter(prefix="/api/competitions", tags=["competitions"])

if str(SOURCE_ROOT) not in sys.path:
    sys.path.insert(0, str(SOURCE_ROOT))


class SubmitReq(BaseModel):
    competition_id: str = "ara-its-8-churn"
    label: str = "Eksperimen Baseline"
    notes: str = ""
    csv_text: str | None = None
    use_reports_file: bool = True


@router.get("/{competition_id}/leaderboard")
def get_leaderboard(competition_id: str = "ara-its-8-churn") -> dict[str, Any]:
    entries = list_leaderboard(competition_id)
    return {"competition_id": competition_id, "entries": entries}


@router.post("/{competition_id}/submit")
def submit_prediction(competition_id: str, req: SubmitReq) -> dict[str, Any]:
    from src.ara import score_submission, validate_submission
    from src.data import load_ara_labels, load_ara_test

    if req.csv_text and req.csv_text.strip():
        if len(req.csv_text.encode("utf-8")) > 2_000_000:
            raise HTTPException(status_code=413, detail="Ukuran CSV submission melebihi batas aman 2 MB.")
        sub = pd.read_csv(io.StringIO(req.csv_text))
    elif req.use_reports_file:
        sub_path = SOURCE_ROOT / "reports" / "submission_ara.csv"
        if not sub_path.exists():
            raise HTTPException(
                status_code=404,
                detail="File reports/submission_ara.csv belum ada. Jalankan kode starter kompetisi terlebih dahulu.",
            )
        sub = pd.read_csv(sub_path)
    else:
        raise HTTPException(status_code=400, detail="Berikan csv_text atau aktifkan use_reports_file.")

    test_df = load_ara_test()
    validation = validate_submission(sub, test_df)
    if not validation["valid"]:
        return {"ok": False, "validation": validation, "metrics": None}

    labels_df = load_ara_labels()
    metrics = score_submission(sub, labels_df)
    entry = add_leaderboard_entry(competition_id, req.label, req.notes, metrics)
    return {
        "ok": True,
        "validation": validation,
        "metrics": metrics,
        "entry": entry,
        "leaderboard": list_leaderboard(competition_id),
    }
