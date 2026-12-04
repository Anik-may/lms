"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import AuthCard from "@/components/AuthCard";
import { api } from "@/lib/api";
import { Alert, button, Field, input, Skeleton } from "@/components/ui";

export default function ResetPassword() {
  // undefined while reading the address bar, "" when the link has no token.
  const [token, setToken] = useState<string | undefined>(undefined);
  const [f, setF] = useState({ next: "", confirm: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (f.next !== f.confirm) return setErr("The passwords don't match.");
    setBusy(true);
    try {
      await api("/auth/reset-password", { method: "POST", json: { token, new_password: f.next } });
      setDone(true);
    } catch (er) {
      setErr((er as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (token === undefined) return <AuthCard><Skeleton className="h-48 w-full" /></AuthCard>;

  if (!token)
    return (
      <AuthCard>
        <h1 className="text-xl font-semibold text-slate-900">This link is incomplete</h1>
        <p className="mt-2 text-sm text-slate-500">Open the link from your email again, or ask for a new one.</p>
        <Link href="/forgot-password" className={`${button("primary")} mt-6 w-full`}>Send a new link</Link>
      </AuthCard>
    );

  if (done)
    return (
      <AuthCard>
        <div className="text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-lime-100 text-lime-700" aria-hidden><CheckCircle2 className="size-6" /></span>
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Password changed</h1>
          <p className="mt-2 text-sm text-slate-500">Sign in with your new password.</p>
          <Link href="/login" className={`${button("primary", "lg")} mt-6 w-full`}>Go to sign in</Link>
        </div>
      </AuthCard>
    );

  return (
    <AuthCard>
      <h1 className="text-xl font-semibold text-slate-900">Choose a new password</h1>
      <p className="mt-1.5 text-sm text-slate-500">Use at least 8 characters.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="New password">
          <input className={input} type="password" autoComplete="new-password" required minLength={8} value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />
        </Field>
        <Field label="Confirm new password">
          <input className={input} type="password" autoComplete="new-password" required minLength={8} value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} />
        </Field>
        {err && (
          <Alert tone="error">
            {err}{" "}
            {/invalid|expired|used/i.test(err) && <Link href="/forgot-password" className="font-semibold underline">Get a new link</Link>}
          </Alert>
        )}
        <button className={`${button("primary", "lg")} w-full`} disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Save new password
        </button>
      </form>
    </AuthCard>
  );
}
