"""Eksekusi notebook Kaggle secara lokal dan gagal jika ada error."""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

os.environ.setdefault("MPLBACKEND", "Agg")

import nbformat  # noqa: E402
from nbclient import NotebookClient  # noqa: E402


def main():
    src = ROOT / "kaggle" / "kernel" / "notebook.ipynb"
    out = ROOT / "kaggle" / "output" / "local_executed.ipynb"
    out.parent.mkdir(parents=True, exist_ok=True)
    nb = nbformat.read(src, as_version=4)
    client = NotebookClient(
        nb,
        timeout=600,
        kernel_name="python3",
        allow_errors=True,
        resources={"metadata": {"path": str(ROOT)}},
    )
    client.execute()
    errors = []
    for index, cell in enumerate(nb.cells):
        for output in cell.get("outputs", []):
            if output.output_type == "error":
                errors.append({"cell_index": index, "ename": output.get("ename"), "evalue": output.get("evalue")})
    nbformat.write(nb, str(out))
    if errors:
        print("FAIL notebook Kaggle:", errors[:5])
        raise SystemExit(1)
    print("OK kernel Kaggle lokal:", out)
    print("jumlah cell:", len(nb.cells), "code cell:", sum(1 for c in nb.cells if c.cell_type == "code"))


if __name__ == "__main__":
    main()
