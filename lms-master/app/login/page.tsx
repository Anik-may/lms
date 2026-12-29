"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Award, BookOpen, Eye, EyeOff, Loader2, MessagesSquare } from "lucide-react";
import Brand from "@/components/Brand";
import { BigScribble, ShapeRow } from "@/components/Decor";
import { api, get, setTokens } from "@/lib/api";
import { homeFor, Me, useMe } from "@/lib/auth";
import { Alert, button, Field, input, inputBase, Tabs } from "@/components/ui";

// Input methods and copy-paste can slip in invisible characters (zero-width joiners,
// BOMs) or full-width letters that look identical but make the login fail.
const clean = (s: string) => s.normalize("NFKC").replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, "");

const perks = [
  { icon: BookOpen, text: "Courses reviewed by our team before they go live" },
  { icon: MessagesSquare, text: "Ask questions and get answers from the instructor" },
  { icon: Award, text: "Track progress and earn certificates" },
];

type Mode = "login" | "register";

// Public demo: when both are set at build time, the sign-in form opens with this account
// filled in and the password visible, so a visitor can get in with one click. They end up
// in the client bundle, so only ever point them at an account that is meant to be public.
const DEMO_EMAIL = process.env.NEXT_PUBLIC_DEMO_EMAIL || "";
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD || "";
const DEMO = Boolean(DEMO_EMAIL && DEMO_PASSWORD);
const demoFields = { email: DEMO_EMAIL, password: DEMO_PASSWORD };
const blankFields = { email: "", password: "" };

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [f, setF] = useState({ ...(DEMO ? demoFields : blankFields), display_name: "" });
  const [err, setErr] = useState("");
  const [show, setShow] = useState(DEMO);
  const [busy, setBusy] = useState(false);
  const { me } = useMe();

  const usingDemo = DEMO && f.email === DEMO_EMAIL && f.password === DEMO_PASSWORD;

  // The demo account belongs on the sign-in tab only: nobody should register with it, and
  // a password someone types for themselves starts out hidden as usual.
  function switchTo(m: Mode) {
    setMode(m);
    setErr("");
    if (!DEMO) return;
    if (m === "register") {
      setShow(false);
      if (usingDemo) setF({ ...f, ...blankFields });
    } else if (!f.email && !f.password) {
      setShow(true);
      setF({ ...f, ...demoFields });
    }
  }

  // "Join for free" links here with ?mode=register; an accepted invite with ?email=.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const email = q.get("email");
    const toRegister = q.get("mode") === "register";
    if (toRegister) setMode("register"); // eslint-disable-line react-hooks/set-state-in-effect
    // The demo account is only for a plain sign-in: registering, or arriving with another
    // address (an accepted invite), starts from that person's own details instead.
    if (toRegister || email) {
      setF((v) => ({ ...v, ...(DEMO ? blankFields : {}), ...(email ? { email } : {}) }));
      setShow(false);
    }
  }, []);

  // Already signed in: nothing to do here.
  useEffect(() => {
    if (me) router.replace(homeFor(me));
  }, [me, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const email = clean(f.email).trim().toLowerCase();
    const password = clean(f.password);
    try {
      if (mode === "register") await api("/auth/register", { method: "POST", json: { ...f, email, password } });
      const t = await api<{ access_token: string; refresh_token: string }>("/auth/login", {
        method: "POST",
        json: { email, password },
      });
      setTokens(t.access_token, t.refresh_token);
      router.push(homeFor(await get<Me>("/auth/me")));
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  const register = mode === "register";
  return (
    <main className="grid min-h-dvh gap-2 bg-white p-2 lg:grid-cols-[56.1fr_43.9fr]">
      {/* Brand panel */}
      <section className="on-dark relative hidden overflow-hidden rounded-xl bg-surface-dark p-[3.13rem] text-white lg:flex lg:flex-col">
        <BigScribble className="-right-24 top-24 w-[40rem]" />
        <div className="relative"><Brand tone="light" /></div>
        <div className="relative mt-auto max-w-lg">
          <ShapeRow active={0} onDark className="mb-8" />
          <h2 className="text-display font-medium text-white">Learning Today. <span className="text-accent-soft">Leading</span> Tomorrow.</h2>
          <ul className="mt-10 space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/85">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent"><Icon className="size-[18px]" aria-hidden /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-xs font-medium text-white/70">© {new Date().getFullYear()} Premier University</p>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center bg-white px-4 py-12 sm:px-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-10 lg:hidden"><Brand /></div>
          <h1 className="text-price font-medium">{register ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-3 text-base text-slate-500">{register ? "Start learning in less than a minute." : "Sign in to continue to Premier University."}</p>

          <div className="mt-6">
            <Tabs<Mode> value={mode} options={["login", "register"]} labels={{ login: "Sign in", register: "Create account" }} onChange={switchTo} />
          </div>

          {usingDemo && !register && (
            <Alert tone="info" className="mt-6">Demo admin account is filled in for you. Just press Sign in.</Alert>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            {register && (
              <Field label="Full name">
                <input className={input} autoComplete="name" required value={f.display_name} onChange={(e) => setF({ ...f, display_name: e.target.value })} />
              </Field>
            )}
            <Field label="Email">
              <input className={input} type="email" autoComplete="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </Field>
            <Field label="Password" hint={register ? "At least 8 characters." : undefined}>
              <span className="relative block">
                <input
                  className={`${inputBase} w-full py-3 pl-4 pr-12 text-sm`}
                  type={show ? "text" : "password"}
                  autoComplete={register ? "new-password" : "current-password"}
                  required
                  minLength={register ? 8 : undefined}
                  value={f.password}
                  onChange={(e) => setF({ ...f, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute inset-y-1 right-1 grid w-10 place-items-center rounded-full text-slate-500 hover:bg-surface hover:text-heading"
                  aria-label={show ? "Hide password" : "Show password"}
                  aria-pressed={show}
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </Field>
            {!register && (
              <p className="-mt-2 text-right text-sm">
                <Link href={`/forgot-password${f.email ? `?email=${encodeURIComponent(f.email)}` : ""}`} className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:decoration-primary">Forgot password?</Link>
              </p>
            )}

            {err && <Alert tone="error">{err}</Alert>}

            <button className={`${button("primary", "lg")} w-full`} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {register ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {register ? "Already have an account? " : "New to Premier University? "}
            <button type="button" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:decoration-primary" onClick={() => switchTo(register ? "login" : "register")}>
              {register ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}
