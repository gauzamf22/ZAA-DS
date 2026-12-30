import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const OWNER = "gauzamf22";
const REPO = "ZAA-DS";

interface StarRecord {
  starred_at?: string;
}

interface RepoMeta {
  stargazers_count?: number;
  subscribers_count?: number;
  forks_count?: number;
  created_at?: string;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]}`;
}

export async function GET(req: NextRequest) {
  const theme = req.nextUrl.searchParams.get("theme") === "light" ? "light" : "dark";
  const headers: Record<string, string> = {
    "User-Agent": "ZAADS-Live-Star-Chart/1.0",
    Accept: "application/vnd.github+json",
  };
  const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  if (ghToken) headers.Authorization = `Bearer ${ghToken}`;

  let stars = 0;
  let watchers = 0;
  let forks = 0;
  let createdAt = new Date(Date.now() - 86400_000 * 7).toISOString();
  let starTimestamps: string[] = [];

  try {
    const [repoRes, starRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${OWNER}/${REPO}`, { headers, cache: "no-store" }),
      fetch(`https://api.github.com/repos/${OWNER}/${REPO}/stargazers?per_page=100`, {
        headers: { ...headers, Accept: "application/vnd.github.star+json" },
        cache: "no-store",
      }),
    ]);

    if (repoRes.ok) {
      const meta = (await repoRes.json()) as RepoMeta;
      stars = Number(meta.stargazers_count ?? 0);
      watchers = Number(meta.subscribers_count ?? 0);
      forks = Number(meta.forks_count ?? 0);
      if (meta.created_at) createdAt = meta.created_at;
    }

    if (starRes.ok) {
      const list = (await starRes.json()) as StarRecord[];
      if (Array.isArray(list)) {
        starTimestamps = list
          .map((item) => item.starred_at || "")
          .filter(Boolean)
          .sort();
      }
    }
  } catch {
    // Fallback aman jika rate limit sesaat
  }

  const nowIso = new Date().toISOString();
  const points: Array<{ t: number; y: number; label: string }> = [];
  const startTs = new Date(createdAt).getTime();
  points.push({ t: Number.isNaN(startTs) ? Date.now() - 86400_000 : startTs, y: 0, label: formatDateShort(createdAt) });

  if (starTimestamps.length > 0) {
    // Jika total star > 100, skalakan halaman pertama proporsional ke total stars aktual
    const scale = stars > starTimestamps.length ? stars / starTimestamps.length : 1;
    starTimestamps.forEach((iso, idx) => {
      const ts = new Date(iso).getTime();
      if (!Number.isNaN(ts)) {
        const val = idx === starTimestamps.length - 1 ? Math.max(stars, starTimestamps.length) : Math.round((idx + 1) * scale);
        points.push({ t: ts, y: val, label: formatDateShort(iso) });
      }
    });
  } else if (stars > 0) {
    points.push({ t: Date.now(), y: stars, label: formatDateShort(nowIso) });
  }

  const lastPoint = points[points.length - 1];
  const nowMs = Date.now();
  if (nowMs > lastPoint.t + 60_000 || points.length === 1) {
    points.push({ t: nowMs, y: Math.max(stars, lastPoint.y), label: "Sekarang" });
  }

  const W = 820;
  const H = 310;
  const padL = 62;
  const padR = 32;
  const padT = 76;
  const padB = 48;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const minT = points[0].t;
  const maxT = Math.max(points[points.length - 1].t, minT + 1000);
  const maxY = Math.max(5, Math.ceil((Math.max(stars, ...points.map((p) => p.y)) * 1.2) / 5) * 5);

  const mapX = (t: number) => padL + ((t - minT) / (maxT - minT)) * plotW;
  const mapY = (y: number) => padT + plotH - (y / maxY) * plotH;

  const coords = points.map((p) => ({
    x: Number(mapX(p.t).toFixed(1)),
    y: Number(mapY(p.y).toFixed(1)),
    val: p.y,
    label: p.label,
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x},${padT + plotH} L${coords[0].x},${padT + plotH} Z`;

  const isDark = theme === "dark";
  const bg = isDark ? "#0d1117" : "#ffffff";
  const border = isDark ? "#23302a" : "#dce5df";
  const grid = isDark ? "#1c2621" : "#eef3f0";
  const textMain = isDark ? "#eef6f1" : "#111827";
  const textMuted = isDark ? "#8ea69a" : "#4b5563";
  const accent = isDark ? "#34d399" : "#1f6f4a";
  const pillBg = isDark ? "#14221b" : "#ecfdf5";

  const yTicks = [0, Math.round(maxY * 0.25), Math.round(maxY * 0.5), Math.round(maxY * 0.75), maxY];
  const yGridSvg = yTicks
    .map((tick) => {
      const yy = Number(mapY(tick).toFixed(1));
      return `
        <line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="${grid}" stroke-width="1" stroke-dasharray="3 3" />
        <text x="${padL - 10}" y="${yy + 4}" text-anchor="end" fill="${textMuted}" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${tick}</text>
      `;
    })
    .join("");

  const xLabelIdx = Array.from(new Set([0, Math.floor((coords.length - 1) / 2), coords.length - 1]));
  const xLabelsSvg = xLabelIdx
    .map((idx) => {
      const c = coords[idx];
      return `<text x="${c.x}" y="${H - 18}" text-anchor="${idx === 0 ? "start" : idx === coords.length - 1 ? "end" : "middle"}" fill="${textMuted}" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${escapeXml(c.label)}</text>`;
    })
    .join("");

  const dotsSvg = coords
    .filter((_, i) => i === coords.length - 1 || coords.length <= 25 || i % Math.ceil(coords.length / 20) === 0)
    .map(
      (c, idx, arr) =>
        `<circle cx="${c.x}" cy="${c.y}" r="${idx === arr.length - 1 ? 5 : 3}" fill="${accent}" stroke="${bg}" stroke-width="2" />`
    )
    .join("");

  const finalPt = coords[coords.length - 1];
  const updatedStr = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="ZAA'DS Live GitHub Star History">
  <defs>
    <linearGradient id="zaadsArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.32" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0.02" />
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${bg}" stroke="${border}" />

  <text x="${padL}" y="30" fill="${textMain}" font-size="16" font-weight="700" font-family="system-ui, -apple-system, Segoe UI, sans-serif">ZAA'DS Live Star History (Real Time)</text>
  <text x="${padL}" y="48" fill="${textMuted}" font-size="11" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${OWNER}/${REPO} • Synced ${escapeXml(updatedStr)}</text>

  <rect x="${W - 280}" y="16" width="80" height="36" rx="8" fill="${pillBg}" stroke="${border}" />
  <text x="${W - 240}" y="31" text-anchor="middle" fill="${textMuted}" font-size="9.5" font-family="system-ui, sans-serif">STARS</text>
  <text x="${W - 240}" y="46" text-anchor="middle" fill="${accent}" font-size="13" font-weight="700" font-family="ui-monospace, monospace">${stars}</text>

  <rect x="${W - 192}" y="16" width="80" height="36" rx="8" fill="${pillBg}" stroke="${border}" />
  <text x="${W - 152}" y="31" text-anchor="middle" fill="${textMuted}" font-size="9.5" font-family="system-ui, sans-serif">WATCHERS</text>
  <text x="${W - 152}" y="46" text-anchor="middle" fill="${textMain}" font-size="13" font-weight="700" font-family="ui-monospace, monospace">${watchers}</text>

  <rect x="${W - 104}" y="16" width="72" height="36" rx="8" fill="${pillBg}" stroke="${border}" />
  <text x="${W - 68}" y="31" text-anchor="middle" fill="${textMuted}" font-size="9.5" font-family="system-ui, sans-serif">FORKS</text>
  <text x="${W - 68}" y="46" text-anchor="middle" fill="${textMain}" font-size="13" font-weight="700" font-family="ui-monospace, monospace">${forks}</text>

  ${yGridSvg}
  <path d="${areaPath}" fill="url(#zaadsArea)" />
  <path d="${linePath}" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  ${dotsSvg}

  <rect x="${Math.max(padL, finalPt.x - 42)}" y="${Math.max(padT, finalPt.y - 28)}" width="54" height="20" rx="6" fill="${accent}" />
  <text x="${Math.max(padL, finalPt.x - 42) + 27}" y="${Math.max(padT, finalPt.y - 28) + 14}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700" font-family="ui-monospace, monospace">${stars} ★</text>

  ${xLabelsSvg}
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-cache, no-store, max-age=0, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
