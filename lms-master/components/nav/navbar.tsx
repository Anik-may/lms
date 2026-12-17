"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowDot } from "@/components/Decor";
import { ChevronDown, Search } from "lucide-react";
import Brand from "@/components/Brand";
import ProfileMenu from "./ProfileMenu";
import { Category, get } from "@/lib/api";
import { canTeach, isStaff, useMe } from "@/lib/auth";
import { button } from "@/components/ui";

// Dashboards, sign-in and invite pages have their own chrome.
export const hideSiteChrome = (path: string) => /^\/(teach|admin|login|profile|invite)(\/|$)/.test(path);

function SearchBox({ onDone, className }: { onDone?: () => void; className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/courses?q=${encodeURIComponent(q.trim())}` : "/courses");
        onDone?.();
      }}
    >
      <label className="relative block">
        <span className="sr-only">Search courses</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="What do you want to learn?"
          className="w-full rounded-pill border border-transparent bg-surface-light py-3 pl-11 pr-4 text-sm font-medium text-ink placeholder:font-normal placeholder:text-slate-500 transition-colors duration-200 hover:border-accent-soft focus:border-accent focus:bg-white"
        />
      </label>
    </form>
  );
}

function Explore() {
  const [open, setOpen] = useState(false);
  const [cats, setCats] = useState<Category[] | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    if (!cats) get<Category[]>("/categories").then(setCats).catch(() => setCats([]));
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    const onFocus = (e: FocusEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open, cats]);

  const close = () => setOpen(false);
  return (
    <div className="relative" ref={ref}>
      <button
        ref={button}
        aria-expanded={open}
        aria-controls="explore-panel"
        onClick={() => setOpen(!open)}
        className="group inline-flex items-center gap-1.5 rounded-[1.25rem] border border-transparent px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-200 hover:border-accent-soft aria-expanded:border-surface-dark"
      >
        Explore <ChevronDown className="size-3.5 text-slate-500 transition-transform group-aria-expanded:rotate-180" aria-hidden />
      </button>
      {open && (
        <div id="explore-panel" className="pop-in absolute left-0 z-50 mt-3 w-80 rounded-xl bg-white p-3 shadow-float-lg ring-1 ring-surface">
          <p className="px-3 pb-2 pt-1 text-xs font-medium text-slate-500">Categories</p>
          {cats === null ? (
            <p className="px-2.5 py-2 text-sm text-slate-500">Loading…</p>
          ) : cats.length === 0 ? (
            <p className="px-2.5 py-2 text-sm text-slate-500">No categories yet.</p>
          ) : (
            <ul className="max-h-72 overflow-auto">
              {cats.map((c) => (
                <li key={c.id}>
                  <Link href={`/courses?category=${c.id}`} onClick={close} className="block rounded-[1.25rem] px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <hr className="my-2 border-surface" />
          <Link href="/courses" onClick={close} className="flex items-center justify-between rounded-pill bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent hover:text-on-accent">
            Browse all courses →
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const path = usePathname();
  const { me, loading } = useMe();
  const mobileNav = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Hide the header while scrolling down; bring it back on any scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (hideSiteChrome(path)) return null;

  const closeMobile = () => mobileNav.current?.hidePopover?.();
  const links: [string, string][] = [["/courses", "Courses"]];
  if (isStaff(me)) links.push(["/admin", "Admin"]);
  if (canTeach(me)) links.push(["/teach", "Teach"]);
  const current = (href: string) => (path === href || path.startsWith(href + "/") ? "page" : undefined);
  const pill =
    "rounded-[1.25rem] border border-transparent px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-200 hover:border-accent-soft aria-[current=page]:border-surface-dark";

  return (
    <header className="site-header sticky top-0 z-40 bg-white" data-hidden={hidden && !menuOpen}>
      <div className="container-site flex items-center gap-3 py-5">
        <Brand />
        <nav aria-label="Primary" className="ml-4 hidden items-center gap-1 min-[1125px]:flex">
          <Explore />
          {links.map(([href, text]) => (
            <Link key={href} href={href} aria-current={current(href)} className={pill}>
              {text}
            </Link>
          ))}
        </nav>
        <SearchBox className="ml-auto hidden w-full max-w-sm min-[1125px]:block" />

        {/* Hidden until we know who is signed in, so the buttons don't flash. */}
        <div className="ml-auto flex items-center gap-2 min-[1125px]:ml-2">
          {!loading && me && <ProfileMenu me={me} />}
          {!loading && !me && (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className={button("secondary", "lg")}>Log in</Link>
              <Link href="/login?mode=register" className={button("primary", "lg")}>Get Started</Link>
            </div>
          )}
          <button
            className="group relative z-[60] grid size-10 place-items-center rounded-full bg-surface-dark text-white transition-colors hover:bg-primary min-[1125px]:hidden"
            popoverTarget="mobile-nav"
            aria-controls="mobile-nav"
            aria-expanded={menuOpen}
          >
            <span className="grid grid-cols-2 gap-1 transition-transform duration-300 group-aria-expanded:rotate-45" aria-hidden>
              <span className="size-1.5 rounded-full bg-current transition-all duration-300 group-aria-expanded:translate-x-[5px] group-aria-expanded:translate-y-[5px]" />
              <span className="size-1.5 rounded-full bg-current transition-all duration-300 group-aria-expanded:-translate-x-[5px] group-aria-expanded:translate-y-[5px]" />
              <span className="size-1.5 rounded-full bg-current transition-all duration-300 group-aria-expanded:translate-x-[5px] group-aria-expanded:-translate-y-[5px]" />
              <span className="size-1.5 rounded-full bg-current transition-all duration-300 group-aria-expanded:-translate-x-[5px] group-aria-expanded:-translate-y-[5px]" />
            </span>
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        ref={mobileNav}
        popover="auto"
        onToggle={(e) => setMenuOpen((e as unknown as ToggleEvent).newState === "open")}
        className="mobile-nav bg-surface"
      >
        <div className="container-site flex min-h-full flex-col py-5">
          <div className="flex items-center justify-between">
            <Brand />
            <button
              onClick={closeMobile}
              className="grid size-10 place-items-center rounded-full bg-surface-dark text-white transition-colors hover:bg-accent hover:text-on-accent"
              aria-label="Close menu"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="m5 5 10 10M15 5 5 15" /></svg>
            </button>
          </div>
          <SearchBox onDone={closeMobile} className="mt-8" />
          <nav aria-label="Mobile" className="mt-8 flex flex-col">
            {[...links, ["/courses?sort=popular", "Most popular"] as [string, string], ["/courses?sort=rating", "Top rated"] as [string, string]].map(([href, text]) => (
              <Link
                key={href}
                href={href}
                onClick={closeMobile}
                aria-current={current(href)}
                className="group flex items-center justify-between border-b border-surface-grey py-4 text-[1.75rem] font-medium text-heading"
              >
                {text}
                <ArrowDot className="opacity-0 transition-opacity group-hover:opacity-100 group-aria-[current=page]:opacity-100" />
              </Link>
            ))}
          </nav>
          {!loading && !me && (
            <div className="mt-auto grid grid-cols-2 gap-2 pt-10">
              <Link href="/login" onClick={closeMobile} className={button("secondary", "lg")}>Log in</Link>
              <Link href="/login?mode=register" onClick={closeMobile} className={button("primary", "lg")}>Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
