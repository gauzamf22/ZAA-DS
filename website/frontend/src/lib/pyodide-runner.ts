"use client";

/**
 * Fallback Browser Python Kernel (Pyodide WASM) saat dibuka di Vercel tanpa Docker lokal.
 * Memuat /ds-runtime/ ke virtual FS /workspace/belajar-data-science sehingga notebook tetap jalan.
 */

export interface CellOutput {
  output_type: "stream" | "display_data" | "execute_result" | "error";
  name?: string;
  text?: string;
  data?: Record<string, string>;
  ename?: string;
  evalue?: string;
  traceback?: string[];
}

interface PyodideInstance {
  loadPackage: (pkgs: string[]) => Promise<void>;
  runPythonAsync: (code: string) => Promise<unknown>;
  FS: {
    mkdirTree: (path: string) => void;
    writeFile: (path: string, data: Uint8Array) => void;
    readFile: (path: string, opts?: { encoding: "utf8" }) => string | Uint8Array;
    analyzePath: (path: string) => { exists: boolean };
  };
}

let pyodidePromise: Promise<PyodideInstance> | null = null;
let pyodideInstance: PyodideInstance | null = null;
let pyExecCount = 0;

export function isPyodideLoaded(): boolean {
  return pyodideInstance !== null;
}

export function readPyodideTextFile(relPath: string): string | null {
  if (!pyodideInstance) return null;
  const clean = relPath.replace(/^\/+/, "");
  const full = `/workspace/belajar-data-science/${clean}`;
  try {
    if (!pyodideInstance.FS.analyzePath(full).exists) return null;
    const content = pyodideInstance.FS.readFile(full, { encoding: "utf8" });
    return typeof content === "string" ? content : new TextDecoder().decode(content);
  } catch {
    return null;
  }
}

async function ensurePyodide(onStatus?: (msg: string) => void): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;
  pyodidePromise = (async () => {
    onStatus?.("Memuat Pyodide Python WASM untuk mode Vercel...");
    const win = window as unknown as { loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance> };
    if (!win.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Gagal memuat script Pyodide dari CDN."));
        document.head.appendChild(script);
      });
    }
    const py = await win.loadPyodide!({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/" });
    onStatus?.("Memuat NumPy, Pandas, Matplotlib, SciPy, dan Scikit Learn...");
    await py.loadPackage(["numpy", "pandas", "matplotlib", "scipy", "scikit-learn", "pillow"]);

    // Mount file ds-runtime secara paralel (batch 16) agar 10x lebih cepat
    onStatus?.("Menyiapkan dataset lokal secara paralel...");
    const rootFs = "/workspace/belajar-data-science";
    py.FS.mkdirTree(rootFs);
    py.FS.mkdirTree(`${rootFs}/reports`);
    try {
      const manRes = await fetch("/ds-runtime/manifest.json");
      if (manRes.ok) {
        const { files } = (await manRes.json()) as { files: string[] };
        const essential = files.filter((rel) => {
          if (rel.endsWith(".db") && rel.includes("kaggle_lab")) return false;
          if (rel.startsWith("docs/assets/")) return false;
          return true;
        });
        const BATCH = 16;
        for (let i = 0; i < essential.length; i += BATCH) {
          const slice = essential.slice(i, i + BATCH);
          await Promise.all(
            slice.map(async (rel) => {
              try {
                const r = await fetch(`/ds-runtime/${rel}`);
                if (!r.ok) return;
                const buf = new Uint8Array(await r.arrayBuffer());
                const full = `${rootFs}/${rel}`;
                const dir = full.slice(0, full.lastIndexOf("/"));
                py.FS.mkdirTree(dir);
                py.FS.writeFile(full, buf);
              } catch {
                // abaikan berkas gagal
              }
            })
          );
        }
      }
    } catch {
      // tetap lanjut jika sebagian aset belum terunduh
    }

    await py.runPythonAsync(`
import os, sys, io, base64, traceback, json, types
os.chdir("${rootFs}")
if "${rootFs}" not in sys.path:
    sys.path.insert(0, "${rootFs}")
os.environ["MPLBACKEND"] = "Agg"

# Shim kompatibilitas ringan untuk lightgbm / seaborn di Pyodide browser
if "seaborn" not in sys.modules:
    import matplotlib.pyplot as _plt
    _sns = types.ModuleType("seaborn")
    _sns.set_theme = lambda *a, **k: None
    _sns.histplot = lambda data=None, x=None, ax=None, **k: (ax or _plt.gca()).hist(data[x].dropna() if hasattr(data, "__getitem__") and x else data, bins=20)
    _sns.boxplot = lambda data=None, x=None, y=None, ax=None, **k: (ax or _plt.gca()).boxplot((data[y] if y else data[x]).dropna() if hasattr(data, "__getitem__") else x)
    _sns.countplot = lambda data=None, x=None, ax=None, **k: data[x].value_counts().plot(kind="bar", ax=ax or _plt.gca())
    _sns.heatmap = lambda data, ax=None, **k: (ax or _plt.gca()).imshow(data)
    _sns.scatterplot = lambda data=None, x=None, y=None, ax=None, **k: (ax or _plt.gca()).scatter(data[x], data[y])
    sys.modules["seaborn"] = _sns

if "lightgbm" not in sys.modules:
    from sklearn.ensemble import HistGradientBoostingClassifier, HistGradientBoostingRegressor
    _lgb = types.ModuleType("lightgbm")
    class LGBMClassifier(HistGradientBoostingClassifier):
        def __init__(self, n_estimators=100, learning_rate=0.1, num_leaves=31, random_state=42, **kw):
            super().__init__(max_iter=n_estimators, learning_rate=learning_rate, max_leaf_nodes=num_leaves, random_state=random_state)
    class LGBMRegressor(HistGradientBoostingRegressor):
        def __init__(self, n_estimators=100, learning_rate=0.1, num_leaves=31, random_state=42, **kw):
            super().__init__(max_iter=n_estimators, learning_rate=learning_rate, max_leaf_nodes=num_leaves, random_state=random_state)
    _lgb.LGBMClassifier = LGBMClassifier
    _lgb.LGBMRegressor = LGBMRegressor
    sys.modules["lightgbm"] = _lgb

_ip = types.ModuleType("IPython.display")
_PY_OUTPUTS = []
class Image:
    def __init__(self, filename=None, width=None, **kw):
        self.filename = filename
def HTML(s): return ("__HTML__", s)
def display(*objs):
    for o in objs:
        if isinstance(o, Image) and o.filename and os.path.exists(o.filename):
            with open(o.filename, "rb") as f:
                _PY_OUTPUTS.append({"output_type": "display_data", "data": {"image/png": base64.b64encode(f.read()).decode("ascii")}})
        elif isinstance(o, tuple) and len(o) == 2 and o[0] == "__HTML__":
            _PY_OUTPUTS.append({"output_type": "display_data", "data": {"text/html": o[1]}})
        elif hasattr(o, "to_html"):
            _PY_OUTPUTS.append({"output_type": "display_data", "data": {"text/html": o.head(25).to_html(), "text/plain": str(o.head(10))}})
        else:
            _PY_OUTPUTS.append({"output_type": "display_data", "data": {"text/plain": repr(o)}})
_ip.Image = Image
_ip.HTML = HTML
_ip.display = display
_ip_root = types.ModuleType("IPython")
_ip_root.display = _ip
sys.modules["IPython"] = _ip_root
sys.modules["IPython.display"] = _ip
_USER_NS = {"display": display, "Image": Image, "HTML": HTML}
`);
    onStatus?.("Pyodide WASM siap.");
    pyodideInstance = py;
    return py;
  })();
  return pyodidePromise;
}

export async function runPyodideCell(
  code: string,
  onStatus?: (msg: string) => void
): Promise<{ status: "ok" | "error"; execution_count: number; elapsed_ms: number; outputs: CellOutput[] }> {
  const py = await ensurePyodide(onStatus);
  const t0 = performance.now();
  pyExecCount += 1;

  const runner = `
import io, sys, json, base64, traceback
import matplotlib.pyplot as _plt
_PY_OUTPUTS.clear()
_buf = io.StringIO()
_err = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _buf, _err
_status = "ok"
try:
    exec(${JSON.stringify(code)}, _USER_NS)
    for _fn in _plt.get_fignums():
        _fig = _plt.figure(_fn)
        _img = io.BytesIO()
        _fig.savefig(_img, format="png", bbox_inches="tight", dpi=110)
        _PY_OUTPUTS.append({"output_type": "display_data", "data": {"image/png": base64.b64encode(_img.getvalue()).decode("ascii")}})
    _plt.close("all")
except Exception as _e:
    _status = "error"
    _PY_OUTPUTS.append({"output_type": "error", "ename": type(_e).__name__, "evalue": str(_e), "traceback": traceback.format_exc().splitlines()})
finally:
    sys.stdout, sys.stderr = _old_out, _old_err
_outs = []
if _buf.getvalue():
    _outs.append({"output_type": "stream", "name": "stdout", "text": _buf.getvalue()})
if _err.getvalue():
    _outs.append({"output_type": "stream", "name": "stderr", "text": _err.getvalue()})
_outs.extend(_PY_OUTPUTS)
json.dumps({"status": _status, "outputs": _outs})
`;
  const raw = (await py.runPythonAsync(runner)) as string;
  const parsed = JSON.parse(raw) as { status: "ok" | "error"; outputs: CellOutput[] };
  return {
    status: parsed.status,
    execution_count: pyExecCount,
    elapsed_ms: Math.round(performance.now() - t0),
    outputs: parsed.outputs,
  };
}
