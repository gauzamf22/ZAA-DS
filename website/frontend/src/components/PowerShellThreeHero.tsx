"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal } from "lucide-react";

type SceneMode = "lattice" | "wave" | "grid" | "matrix";

interface TermLine {
  kind: "cmd" | "out" | "accent";
  text: string;
}

const INITIAL_LINES: TermLine[] = [
  { kind: "accent", text: "ZAA'DS PowerShell Workbench [v1.1 | Interactive 3D Preview]" },
  { kind: "out", text: "Ketik 'help' atau klik perintah cepat di bawah untuk menggerakkan model 3D." },
];

const QUICK_CMDS = [
  { cmd: "start", label: "start" },
  { cmd: "run ml", label: "run ml" },
  { cmd: "sql", label: "sql" },
  { cmd: "cv", label: "cv" },
  { cmd: "status", label: "status" },
  { cmd: "help", label: "help" },
];

export function PowerShellThreeHero() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<SceneMode>("lattice");
  const pulseRef = useRef<number>(0);

  const [sceneMode, setSceneMode] = useState<SceneMode>("lattice");
  const [lines, setLines] = useState<TermLine[]>(INITIAL_LINES);
  const [cmdInput, setCmdInput] = useState("");
  const [webglOk, setWebglOk] = useState(true);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    modeRef.current = sceneMode;
    pulseRef.current = 1.0;
  }, [sceneMode]);

  useEffect(() => {
    const el = logContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [lines.length]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let rafId = 0;
    let cleanup = () => {};

    (async () => {
      try {
        const THREE = await import("three");
        const width = Math.max(260, host.clientWidth);
        const height = Math.max(210, host.clientHeight);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(0, 0.4, 5.2);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const rootGroup = new THREE.Group();
        scene.add(rootGroup);

        // 1. Wireframe Core (Icosahedron)
        const coreGeo = new THREE.IcosahedronGeometry(1.35, 1);
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0x2f7d57,
          wireframe: true,
          transparent: true,
          opacity: 0.55,
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        rootGroup.add(coreMesh);

        // 2. Interactive Data Point Cloud (320 points that morph smoothly between modes)
        const count = 320;
        const positions = new Float32Array(count * 3);
        const targets = new Float32Array(count * 3);

        const computeTargets = (mode: SceneMode) => {
          for (let i = 0; i < count; i++) {
            const idx = i * 3;
            if (mode === "lattice") {
              const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
              const theta = Math.PI * (1 + Math.sqrt(5)) * i;
              const r = 1.95 + (i % 5) * 0.12;
              targets[idx] = r * Math.sin(phi) * Math.cos(theta);
              targets[idx + 1] = r * Math.sin(phi) * Math.sin(theta);
              targets[idx + 2] = r * Math.cos(phi);
            } else if (mode === "wave") {
              const cols = 20;
              const row = Math.floor(i / cols);
              const col = i % cols;
              const x = (col - cols / 2) * 0.24;
              const z = (row - count / cols / 2) * 0.24;
              const y = Math.sin(x * 1.4) * Math.cos(z * 1.4) * 0.85;
              targets[idx] = x;
              targets[idx + 1] = y;
              targets[idx + 2] = z;
            } else if (mode === "grid") {
              const side = 7;
              const gx = i % side;
              const gy = Math.floor(i / side) % side;
              const gz = Math.floor(i / (side * side)) % side;
              targets[idx] = (gx - 3) * 0.45;
              targets[idx + 1] = (gy - 3) * 0.45;
              targets[idx + 2] = (gz - 3) * 0.45;
            } else {
              // matrix (CV image pixel plane)
              const cols = 20;
              const row = Math.floor(i / cols);
              const col = i % cols;
              targets[idx] = (col - 9.5) * 0.22;
              targets[idx + 1] = (row - 7.5) * 0.22;
              targets[idx + 2] = ((row + col) % 3) * 0.18 - 0.18;
            }
          }
        };

        computeTargets("lattice");
        positions.set(targets);

        const ptGeo = new THREE.BufferGeometry();
        ptGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const ptMat = new THREE.PointsMaterial({
          color: 0x7ad3a4,
          size: 0.075,
          transparent: true,
          opacity: 0.92,
        });
        const points = new THREE.Points(ptGeo, ptMat);
        rootGroup.add(points);

        // 3. Subtle Orbit Ring
        const ringGeo = new THREE.RingGeometry(2.15, 2.18, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x3f996c,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.35,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2.6;
        rootGroup.add(ring);

        let pointerX = 0;
        let pointerY = 0;
        let lastMode: SceneMode = "lattice";

        const onPointerMove = (e: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        host.addEventListener("pointermove", onPointerMove);

        const ro = new ResizeObserver(() => {
          const w = Math.max(260, host.clientWidth);
          const h = Math.max(210, host.clientHeight);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
        ro.observe(host);

        const clock = new THREE.Clock();
        const animate = () => {
          rafId = requestAnimationFrame(animate);
          const t = clock.getElapsedTime();

          if (modeRef.current !== lastMode) {
            lastMode = modeRef.current;
            computeTargets(lastMode);
          }

          const posAttr = ptGeo.getAttribute("position") as import("three").BufferAttribute;
          const arr = posAttr.array as Float32Array;
          for (let i = 0; i < arr.length; i++) {
            arr[i] += (targets[i] - arr[i]) * 0.08;
          }
          posAttr.needsUpdate = true;

          if (pulseRef.current > 0.01) {
            pulseRef.current *= 0.94;
          }
          const scale = 1 + pulseRef.current * 0.12;
          coreMesh.scale.setScalar(modeRef.current === "lattice" ? scale : scale * 0.65);
          coreMat.opacity = modeRef.current === "lattice" ? 0.55 : 0.22;

          rootGroup.rotation.y += 0.0045 + pointerX * 0.008;
          rootGroup.rotation.x += (pointerY * 0.35 - rootGroup.rotation.x) * 0.04;
          ring.rotation.z = t * 0.25;

          renderer.render(scene, camera);
        };
        animate();

        cleanup = () => {
          cancelAnimationFrame(rafId);
          ro.disconnect();
          host.removeEventListener("pointermove", onPointerMove);
          coreGeo.dispose();
          coreMat.dispose();
          ptGeo.dispose();
          ptMat.dispose();
          ringGeo.dispose();
          ringMat.dispose();
          renderer.dispose();
        };
      } catch {
        setWebglOk(false);
      }
    })();

    return () => cleanup();
  }, []);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();

    if (lower === "clear" || lower === "cls") {
      setLines(INITIAL_LINES);
      return;
    }

    const next: TermLine[] = [{ kind: "cmd", text: `PS C:\\ZAA-DS> ${cmd}` }];
    if (lower === "help") {
      next.push(
        { kind: "accent", text: "Perintah Interaktif ZAA'DS:" },
        { kind: "out", text: "  start   -> Tampilkan arsitektur neural 3D + ringkasan jalur belajar" },
        { kind: "out", text: "  run ml  -> Simulasi gelombang Gradient Boosting & OOF CV" },
        { kind: "out", text: "  sql     -> Mode kubus relasional SQLite & DuckDB OLAP" },
        { kind: "out", text: "  cv      -> Mode matriks piksel Pengolahan Citra Digital & CNN" },
        { kind: "out", text: "  status  -> Cek status klaster 2 Node Round Robin + Browser WASM" },
        { kind: "out", text: "  clear   -> Bersihkan layar terminal" }
      );
    } else if (lower === "start") {
      setSceneMode("lattice");
      next.push(
        { kind: "accent", text: "[OK] Mode Neural Lattice aktif." },
        { kind: "out", text: "57 minggu kurikulum | 38 notebook | 470 kuis instan | 21 dataset." }
      );
    } else if (lower === "run ml" || lower === "ml") {
      setSceneMode("wave");
      next.push(
        { kind: "accent", text: "[RUN] Menjalankan simulasi OOF GroupKFold (GBDT + Neural MLP)..." },
        { kind: "out", text: "HistGradientBoosting ROC AUC: 0.894 | Rank Blend: 0.912 | Leakage: 0" }
      );
    } else if (lower === "sql") {
      setSceneMode("grid");
      next.push(
        { kind: "accent", text: "[SQL] DuckDB OLAP & SQLite Read Only aktif." },
        { kind: "out", text: "20 query referensi Q01 s.d. Q20 | 30 tantangan Auto Grader siap." }
      );
    } else if (lower === "cv" || lower === "pcd") {
      setSceneMode("matrix");
      next.push(
        { kind: "accent", text: "[CV] Matriks piksel citra RGB/Grayscale + HOG/CNN aktif." },
        { kind: "out", text: "106 dataset gambar ringan (102,6 KB) siap dijalankan di notebook a08 & a09." }
      );
    } else if (lower === "status") {
      setSceneMode("lattice");
      next.push(
        { kind: "accent", text: "[HA] Klaster 2 Node Railway Round Robin + Browser WASM aktif." },
        { kind: "out", text: "Keamanan: 7 lapisan Cloudflare Audit | AI Tutor: 5 lapis anti macet." }
      );
    } else {
      next.push({ kind: "out", text: `Perintah '${cmd}' tidak dikenal. Ketik 'help' untuk daftar perintah.` });
    }

    setLines((prev) => [...prev.slice(-14), ...next]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;
    runCommand(cmdInput);
    setCmdInput("");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#26332d] bg-[#0c1016] text-zinc-100 shadow-lg">
      {/* PowerShell Window Titlebar */}
      <div className="flex items-center justify-between border-b border-zinc-800 bg-[#121720] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-[#58c08a]" />
          <span className="font-mono text-[11px] font-semibold text-zinc-200">
            Windows PowerShell | ZAA&apos;DS 3D Shell
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded bg-[#1a382a] px-1.5 py-0.5 font-mono text-[10px] text-[#7ad3a4]">
            mode: {sceneMode}
          </span>
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#2f7d57]" />
        </div>
      </div>

      {/* Three.js Interactive 3D Viewport */}
      <div className="relative h-56 w-full border-b border-zinc-800/80 bg-[radial-gradient(circle_at_center,_rgba(47,125,87,0.16),_rgba(12,16,22,1)_72%)] sm:h-60">
        {webglOk ? (
          <div ref={canvasHostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-zinc-400">
            ZAA&apos;DS 3D Lattice Preview
          </div>
        )}
        <div className="pointer-events-none absolute bottom-2 right-3 rounded bg-black/50 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
          Geser kursor untuk memutar objek 3D
        </div>
      </div>

      {/* Interactive PowerShell Console */}
      <div className="p-3.5 font-mono text-[11px]">
        <div ref={logContainerRef} className="h-28 space-y-1 overflow-y-auto pr-1">
          {lines.map((ln, idx) => (
            <p
              key={idx}
              className={
                ln.kind === "cmd"
                  ? "text-zinc-100"
                  : ln.kind === "accent"
                  ? "text-[#7ad3a4]"
                  : "text-zinc-400"
              }
            >
              {ln.text}
            </p>
          ))}
        </div>

        {/* Quick Command Pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-zinc-800/90 pt-2.5">
          {QUICK_CMDS.map((q) => (
            <button
              key={q.cmd}
              type="button"
              onClick={() => runCommand(q.cmd)}
              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-300 transition hover:border-[#2f7d57] hover:text-[#7ad3a4] cursor-pointer"
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Real PowerShell Input Line */}
        <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5">
          <span className="shrink-0 text-[#58c08a]">PS ZAA&apos;DS&gt;</span>
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            placeholder="Ketik help, run ml, sql, cv..."
            className="w-full bg-transparent text-xs text-zinc-100 outline-none placeholder:text-zinc-600"
          />
        </form>
      </div>
    </div>
  );
}
