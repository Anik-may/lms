"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import AuthCard from "@/components/AuthCard";
import { api } from "@/lib/api";
import { Alert, button, Field, input } from "@/components/ui";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  // The sign-in page passes along what was typed there.
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("email");
    if (e) setEmail(e);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await api("/auth/forgot-password", { method: "POST", json: { email: email.trim().toLowerCase() } });
      setSent(true);
    } catch (er) {
      setErr((er as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <AuthCard>
        <div className="text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-lime-100 text-lime-700" aria-hidden><MailCheck className="size-6" /></span>
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Check your email</h1>
          <p className="mt-2 text-sm text-slate-500">
            If an account exists for <strong className="text-slate-700">{email.trim()}</strong>, we&apos;ve sent a link to reset its password. The link works once and expires soon.
          </p>
          <Link href="/login" className={`${button("secondary")} mt-6 w-full`}>Back to sign in</Link>
        </div>
      </AuthCard>
    );

  return (
    <AuthCard>
      <h1 className="text-xl font-semibold text-slate-900">Forgot your password?</h1>
      <p className="mt-1.5 text-sm text-slate-500">Enter the email you sign in with and we&apos;ll send you a link to choose a new one.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="Email">
          <input className={input} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        {err && <Alert tone="error">{err}</Alert>}
        <button className={`${button("primary", "lg")} w-full`} disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Send reset link
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Remembered it? <Link href="/login" className="font-semibold text-brand-600 hover:underline">Sign in</Link>
      </p>
    </AuthCard>
  );
}
