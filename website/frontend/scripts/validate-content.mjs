import fs from "node:fs";
import path from "node:path";

const FRONTEND_DIR = path.resolve(import.meta.dirname, "..");
const WEBSITE_DIR = path.resolve(FRONTEND_DIR, "..");
const SHARED_DIR = path.join(WEBSITE_DIR, "shared");

const errors = [];

function checkProseNoHyphen(text, label) {
  if (typeof text !== "string" || !text.trim()) return;
  if (/[—–]/.test(text)) {
    errors.push(`Em atau en dash ditemukan di ${label}: ${text.slice(0, 120)}`);
    return;
  }
  const stripped = text
    .replace(/`[^`]+`/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\b[\w./]+(?:\/[\w.-]+)+\b/g, " ");
  if (/\s-\s/.test(stripped) || /[A-Za-z]-[A-Za-z]/.test(stripped)) {
    errors.push(`Tanda hubung prosa ditemukan di ${label}: ${stripped.slice(0, 140)}`);
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

// 1. Validasi 57 x 5 = 285 kuis pertemuan
const meetingDir = path.join(SHARED_DIR, "quizzes", "meetings");
const meetingFiles = fs.readdirSync(meetingDir).filter((f) => f.endsWith(".json")).sort();
if (meetingFiles.length !== 57) {
  errors.push(`Harus ada 57 file kuis pertemuan, ditemukan ${meetingFiles.length}`);
}
let totalMeetingQ = 0;
for (const file of meetingFiles) {
  const data = readJson(path.join(meetingDir, file));
  if (!Array.isArray(data.questions) || data.questions.length !== 5) {
    errors.push(`Kuis pertemuan ${file} harus punya tepat 5 soal`);
    continue;
  }
  totalMeetingQ += data.questions.length;
  data.questions.forEach((q, idx) => {
    if (!q.question || !Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`${file} Q${idx + 1} skema opsi tidak valid`);
    }
    if (typeof q.correctIndex !== "number" || q.correctIndex < 0 || q.correctIndex > 3) {
      errors.push(`${file} Q${idx + 1} correctIndex tidak valid`);
    }
    checkProseNoHyphen(q.question, `${file} Q${idx + 1} question`);
    checkProseNoHyphen(q.explanation, `${file} Q${idx + 1} explanation`);
    (q.options || []).forEach((opt, oi) => checkProseNoHyphen(opt, `${file} Q${idx + 1} opt${oi}`));
  });
}

// 2. Validasi 28 x 5 = 140 kuis notebook
const nbDir = path.join(SHARED_DIR, "quizzes", "notebooks");
const nbFiles = fs.readdirSync(nbDir).filter((f) => f.endsWith(".json")).sort();
if (nbFiles.length !== 28) {
  errors.push(`Harus ada 28 file kuis notebook, ditemukan ${nbFiles.length}`);
}
let totalNbQ = 0;
for (const file of nbFiles) {
  const data = readJson(path.join(nbDir, file));
  if (!Array.isArray(data.questions) || data.questions.length !== 5) {
    errors.push(`Kuis notebook ${file} harus punya tepat 5 soal`);
    continue;
  }
  totalNbQ += data.questions.length;
  data.questions.forEach((q, idx) => {
    checkProseNoHyphen(q.question, `${file} Q${idx + 1} question`);
    checkProseNoHyphen(q.explanation, `${file} Q${idx + 1} explanation`);
    (q.options || []).forEach((opt, oi) => checkProseNoHyphen(opt, `${file} Q${idx + 1} opt${oi}`));
  });
}

// 3. Validasi 9 x 5 = 45 kuis AI/ML mastery (termasuk PCD & CV Klasik)
const masteryDir = path.join(SHARED_DIR, "quizzes", "mastery");
const masteryFiles = fs.readdirSync(masteryDir).filter((f) => f.endsWith(".json")).sort();
if (masteryFiles.length !== 9) {
  errors.push(`Harus ada 9 file kuis mastery, ditemukan ${masteryFiles.length}`);
}
let totalMasteryQ = 0;
for (const file of masteryFiles) {
  const data = readJson(path.join(masteryDir, file));
  if (!Array.isArray(data.questions) || data.questions.length !== 5) {
    errors.push(`Kuis mastery ${file} harus punya tepat 5 soal`);
    continue;
  }
  totalMasteryQ += data.questions.length;
  data.questions.forEach((q, idx) => {
    checkProseNoHyphen(q.question, `${file} Q${idx + 1} question`);
    checkProseNoHyphen(q.explanation, `${file} Q${idx + 1} explanation`);
    (q.options || []).forEach((opt, oi) => checkProseNoHyphen(opt, `${file} Q${idx + 1} opt${oi}`));
  });
}

// 4. Validasi SQL challenges (30), Case Studies (12), Algorithms, MLOps, BigData, Mastery, GitHub (55), Datasets (19)
const sqlData = readJson(path.join(SHARED_DIR, "sql-challenges.json"));
if (sqlData.challenges.length !== 30) errors.push(`SQL challenges harus 30, ditemukan ${sqlData.challenges.length}`);
sqlData.challenges.forEach((c) => {
  checkProseNoHyphen(c.title, `sql ${c.id} title`);
  checkProseNoHyphen(c.prompt, `sql ${c.id} prompt`);
  checkProseNoHyphen(c.hint1, `sql ${c.id} hint1`);
  checkProseNoHyphen(c.hint2, `sql ${c.id} hint2`);
});

const caseData = readJson(path.join(SHARED_DIR, "case-studies.json"));
if (caseData.cases.length < 18) errors.push(`Studi kasus minimal 18, ditemukan ${caseData.cases.length}`);
caseData.cases.forEach((c) => {
  checkProseNoHyphen(c.title, `case ${c.id} title`);
  checkProseNoHyphen(c.business_context, `case ${c.id} context`);
  checkProseNoHyphen(c.objective, `case ${c.id} objective`);
});

const algoData = readJson(path.join(SHARED_DIR, "algorithms-catalog.json"));
algoData.algorithms.forEach((a) => {
  checkProseNoHyphen(a.name, `algo ${a.id} name`);
  checkProseNoHyphen(a.definition, `algo ${a.id} def`);
  checkProseNoHyphen(a.analogy, `algo ${a.id} analogy`);
});

const mlopsData = readJson(path.join(SHARED_DIR, "mlops-guides.json"));
mlopsData.modules.forEach((m) => {
  checkProseNoHyphen(m.title, `mlops ${m.id}`);
  checkProseNoHyphen(m.definition, `mlops ${m.id} def`);
  checkProseNoHyphen(m.analogy, `mlops ${m.id} analogy`);
});

const bigData = readJson(path.join(SHARED_DIR, "bigdata-guides.json"));
bigData.modules.forEach((m) => {
  checkProseNoHyphen(m.title, `bigdata ${m.id}`);
  checkProseNoHyphen(m.definition, `bigdata ${m.id} def`);
  checkProseNoHyphen(m.analogy, `bigdata ${m.id} analogy`);
});

const masteryGuide = readJson(path.join(SHARED_DIR, "ai-ml-mastery.json"));
if (masteryGuide.phases.length !== 9) errors.push(`AI/ML mastery harus 9 fase, ditemukan ${masteryGuide.phases.length}`);
masteryGuide.phases.forEach((p) => {
  checkProseNoHyphen(p.title, `mastery ${p.id}`);
  checkProseNoHyphen(p.summary, `mastery ${p.id} summary`);
});

const ghData = readJson(path.join(SHARED_DIR, "github-ai-ml-catalog.json"));
if (ghData.repos.length < 100) errors.push(`Katalog Referensi (GitHub/HF/Kaggle) minimal 100 item, ditemukan ${ghData.repos.length}`);

const dsData = readJson(path.join(SHARED_DIR, "datasets-catalog.json"));
if (dsData.datasets.length < 35) errors.push(`Katalog dataset minimal 35, ditemukan ${dsData.datasets.length}`);

if (!Array.isArray(caseData.competitions) || caseData.competitions.length < 5) {
  errors.push(`Kompetisi nasional minimal 5, ditemukan ${(caseData.competitions || []).length}`);
}

const advNbs = fs.readdirSync(path.join(SHARED_DIR, "advanced-notebooks")).filter((f) => f.endsWith(".ipynb"));
if (advNbs.length < 16) errors.push(`Notebook lanjutan & praktik minimal 16, ditemukan ${advNbs.length}`);

if (errors.length > 0) {
  console.error(`VALIDASI GAGAL (${errors.length} temuan):`);
  for (const err of errors.slice(0, 30)) console.error("  *", err);
  process.exit(1);
}

console.log(
  `VALIDASI LULUS 100%: kuis=${totalMeetingQ + totalNbQ + totalMasteryQ} (${totalMeetingQ} pertemuan + ${totalNbQ} notebook + ${totalMasteryQ} mastery), sql=${sqlData.challenges.length}, kasus=${caseData.cases.length}, algoritma=${algoData.algorithms.length}, mlops=${mlopsData.modules.length}, bigdata=${bigData.modules.length}, github=${ghData.repos.length}, dataset=${dsData.datasets.length}, adv_nb=${advNbs.length}, anti_hyphen=0 pelanggaran.`
);
