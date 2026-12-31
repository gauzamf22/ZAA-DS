"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Save,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import {
  AuthUser,
  changeOwnPassword,
  getStoredUser,
  refreshAuthMe,
  updateOwnProfile,
} from "@/lib/auth-client";

/** Kompres foto profil ke 256x256 WebP/JPEG ringan di browser sebelum dikirim ke server */
async function compressAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error("Browser tidak mendukung canvas kompresi gambar."));
          return;
        }
        // Center square crop
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        URL.revokeObjectURL(url);
        let dataUrl = canvas.toDataURL("image/webp", 0.82);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        }
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Gagal membaca berkas gambar. Gunakan PNG, JPG, atau WebP."));
    };
    img.src = url;
  });
}

export default function SettingsPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [name, setName] = useState("");
  const [institution, setInstitution] = useState("");
  const [bio, setBio] = useState("");
  const [avatarData, setAvatarData] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showOldPw, setShowOldPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const hydrate = (u: AuthUser | null) => {
      if (!u) return;
      setUser(u);
      setName(u.name || "");
      setInstitution(u.institution || "");
      setBio(u.bio || "");
      setAvatarData(u.avatar_data || "");
    };
    hydrate(getStoredUser());
    void refreshAuthMe().then(hydrate);
  }, []);

  const handleSelectAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setProfileErr("Ukuran gambar maksimal 8 MB sebelum kompresi.");
      return;
    }
    setProfileErr("");
    setProfileMsg("");
    try {
      const compressed = await compressAvatarToDataUrl(file);
      setAvatarData(compressed);
      setProfileMsg("Foto siap disimpan. Klik 'Simpan Perubahan Profil' untuk menerapkannya.");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Gagal memproses foto profil.");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr("");
    setProfileMsg("");
    if (name.trim().length < 2) {
      setProfileErr("Nama lengkap minimal 2 karakter.");
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateOwnProfile({
        name: name.trim(),
        institution: institution.trim(),
        bio: bio.trim(),
        avatar_data: avatarData,
      });
      setUser(updated);
      setProfileMsg("Profil & foto berhasil disimpan! Nama baru otomatis dipakai pada submission kompetisi & papan peringkat.");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Gagal menyimpan profil.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    if (newPw.length < 8) {
      setPwErr("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPw !== confirmPw) {
      setPwErr("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }
    setSavingPw(true);
    try {
      await changeOwnPassword(oldPw, newPw);
      setOldPw("");
      setNewPw("");
      setConfirmPw("");
      setPwMsg("Kata sandi berhasil diperbarui.");
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : "Gagal memperbarui kata sandi.");
    } finally {
      setSavingPw(false);
    }
  };

  const initials = (name || user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            Pengaturan Akun &amp; Profil
          </h1>
          {user?.role === "owner" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
          Perbarui foto profil, nama tampilan (digunakan pada seluruh submission kompetisi &amp; leaderboard), bio, serta kata sandi akunmu.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kartu Profil & Foto Profil */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <User className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold">Profil Publik &amp; Foto</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4 text-xs">
            {/* Avatar Picker */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[var(--accent)]/40 bg-[var(--bg-canvas)]">
                {avatarData ? (
                  <img
                    src={avatarData}
                    alt="Foto Profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[var(--accent)]/12 font-mono text-xl font-extrabold text-[var(--accent)]">
                    {initials}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-semibold hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Unggah Foto Profil</span>
                  </button>
                  {avatarData && (
                    <button
                      type="button"
                      onClick={() => setAvatarData("")}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  PNG, JPG, atau WebP. Otomatis dipotong persegi &amp; dikompresi ringan (256x256).
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleSelectAvatar}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Nama Lengkap (tampil di Leaderboard &amp; Submission) *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap kamu"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Email Akun
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 font-mono text-xs text-[var(--text-secondary)]"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Institusi / Kampus / Komunitas
              </label>
              <input
                type="text"
                maxLength={100}
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Contoh: Universitas Gadjah Mada / Ilmu Komputer"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Bio Singkat
              </label>
              <textarea
                rows={3}
                maxLength={240}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Minat belajar Data Science, ML Tabular, Computer Vision, atau LLM..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>

            {profileErr && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                {profileErr}
              </div>
            )}
            {profileMsg && (
              <div className="flex items-start gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-2 text-xs text-[var(--accent)]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{profileMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{savingProfile ? "Menyimpan..." : "Simpan Perubahan Profil"}</span>
            </button>
          </form>
        </section>

        {/* Kartu Keamanan & Ubah Kata Sandi */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <KeyRound className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-sm font-bold">Keamanan &amp; Kata Sandi</h2>
          </div>

          <form onSubmit={handleSavePassword} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Kata Sandi Lama
              </label>
              <div className="relative">
                <input
                  type={showOldPw ? "text" : "password"}
                  required
                  value={oldPw}
                  onChange={(e) => setOldPw(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pl-3 pr-9 text-xs outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPw((v) => !v)}
                  className="absolute right-2.5 top-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showOldPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Kata Sandi Baru (min. 8 karakter)
              </label>
              <div className="relative">
                <input
                  type={showNewPw ? "text" : "password"}
                  required
                  minLength={8}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pl-3 pr-9 text-xs outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw((v) => !v)}
                  className="absolute right-2.5 top-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                Konfirmasi Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  type={showConfirmPw ? "text" : "password"}
                  required
                  minLength={8}
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pl-3 pr-9 text-xs outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((v) => !v)}
                  className="absolute right-2.5 top-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {pwErr && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                {pwErr}
              </div>
            )}
            {pwMsg && (
              <div className="flex items-start gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-2 text-xs text-[var(--accent)]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{pwMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingPw}
              className="w-full rounded-lg bg-[var(--accent)] py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {savingPw ? "Memperbarui..." : "Perbarui Kata Sandi"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
