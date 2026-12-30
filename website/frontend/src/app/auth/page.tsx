"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import {
  AuthUser,
  getStoredUser,
  refreshAuthMe,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from "@/lib/auth-client";

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return "/workspace";
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/auth")) {
    return raw;
  }
  return "/workspace";
}

function AuthPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "signin";
  const nextPath = sanitizeNextPath(searchParams.get("next"));
  const redirectedFromWorkspace = Boolean(searchParams.get("next"));

  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setUser(getStoredUser());
    void refreshAuthMe().then((u) => {
      if (u) setUser(u);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const signed =
        mode === "signup"
          ? await signUpWithEmail(name, email, password)
          : await signInWithEmail(email, password);
      setUser(signed);
      setNotice(
        mode === "signup"
          ? "Akun berhasil dibuat. Mengarahkan ke Workspace..."
          : "Berhasil masuk. Mengarahkan ke Workspace..."
      );
      setTimeout(() => {
        router.push(nextPath);
      }, 350);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kendala saat autentikasi.");
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="mx-auto max-w-lg py-6 sm:py-10">
        <div className="zaa-rise rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <img src="/logo-zaads.svg" alt="ZAA'DS" className="h-11 w-11 rounded-xl" />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {user.role === "owner" ? "Akun Owner ZAA'DS" : "Akun Member Aktif"}
              </span>
              <h1 className="mt-1 text-lg font-bold">{user.name}</h1>
              <p className="font-mono text-xs text-[var(--text-secondary)]">{user.email}</p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            Sesi login kamu aktif. Seluruh progres kuis, riwayat chat AI Tutor, dan file workspace tersimpan terpisah khusus untuk akun ini.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href={nextPath}
              className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              <span>Masuk ke Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {user.role === "owner" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Pantauan Live Owner</span>
              </Link>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Landing Page</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                signOutUser();
                setUser(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-red-500 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-4 sm:py-8">
      <div className="zaa-rise rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <img src="/logo-zaads.svg" alt="ZAA'DS" className="h-10 w-10 rounded-xl" />
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">Akun ZAA&apos;DS</h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Masuk atau daftar akun untuk membuka Workspace pribadimu.
            </p>
          </div>
        </div>

        {redirectedFromWorkspace && (
          <div className="mt-4 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
            Silakan masuk atau daftar akun gratis terlebih dahulu agar progres belajar, kuis, dan riwayat chat AI tersimpan khusus untuk akunmu.
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError("");
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              mode === "signin"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Masuk (Sign In)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              mode === "signup"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Daftar (Sign Up)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Muhammad Gauza"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              {mode === "signin" ? "Email atau Username" : "Alamat Email"}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                type={mode === "signin" ? "text" : "email"}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === "signin" ? "admin atau nama@email.com" : "nama@email.com"}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Kata Sandi {mode === "signup" && "(minimal 8 karakter)"}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                type="password"
                required
                minLength={mode === "signup" ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {notice && (
            <div className="rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/12 px-3 py-2 text-xs text-[var(--accent)]">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="zaa-sheen-btn flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50 cursor-pointer"
          >
            {mode === "signup" ? <UserPlus className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            <span>{loading ? "Memproses..." : mode === "signup" ? "Buat Akun & Masuk Workspace" : "Masuk ke Workspace"}</span>
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-[var(--text-secondary)]">
          Kata sandi diamankan dengan PBKDF2 SHA 256 (260.000 iterasi) dan token bertanda tangan HMAC SHA 256.
        </p>

        <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Landing Page</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md py-12 text-center text-xs text-[var(--text-secondary)]">
          Memuat halaman autentikasi ZAA&apos;DS...
        </div>
      }
    >
      <AuthPageInner />
    </Suspense>
  );
}
