"""Helper tampilan notebook dan informasi versi."""
import sys
import pandas as pd
import numpy as np
import matplotlib
import seaborn
import scipy
import sklearn
import lightgbm
from IPython.display import display, HTML


def show_versions():
    """Kembalikan DataFrame versi library utama."""
    libs = {
        "python": sys.version.split()[0],
        "numpy": np.__version__,
        "pandas": pd.__version__,
        "matplotlib": matplotlib.__version__,
        "seaborn": seaborn.__version__,
        "scipy": scipy.__version__,
        "scikit-learn": sklearn.__version__,
        "lightgbm": lightgbm.__version__,
    }
    return pd.DataFrame({"library": list(libs.keys()), "versi": list(libs.values())})


def print_section(title):
    """Cetak judul bagian yang rapi di notebook."""
    print("=" * 70)
    print(title)
    print("=" * 70)


def display_side_by_side(*dfs, titles=None):
    """Tampilkan beberapa DataFrame berdampingan di notebook."""
    n = len(dfs)
    titles = titles or [""] * n
    html = "<div style='display:flex;gap:16px;overflow-x:auto'>"
    for df, title in zip(dfs, titles):
        html += f"<div><b>{title}</b>{df.to_html(index=False)}</div>"
    html += "</div>"
    display(HTML(html))
