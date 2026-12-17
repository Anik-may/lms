"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { ArrowLeft, GraduationCap, LogOut, Menu, ShieldCheck, UserRound, X } from "lucide-react";
import Brand from "@/components/Brand";
import ProfileMenu from "@/components/nav/ProfileMenu";
import { clearTokens } from "@/lib/api";
import { canTeach, isStaff, Me } from "@/lib/auth";
import { Avatar } from "@/components/ui";

// The signed-in user, for pages inside a dashboard (loaded once by the layout).
const ShellMeContext = createContext<Me | null>(null);
export const useShellMe = () => useContext(ShellMeContext)!;

export type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

/** The other dashboards this person can open, for the sidebar's "Switch to" group. */
export function workspaceLinks(me: Me, current: "/admin" | "/teach" | "/profile"): NavItem[] {
  const all: (NavItem & { show: boolean })[] = [
    { href: "/admin", label: "Admin dashboard", icon: ShieldCheck, show: isStaff(me) },
    { href: "/teach", label: "Teacher dashboard", icon: GraduationCap, show: canTeach(me) },
    { href: "/profile", label: "My account", icon: UserRound, show: true },
  ];
  return all.filter((l) => l.show && l.href !== current);
}

/** Sidebar + content layout for the teacher and admin dashboards. */
export default function DashboardShell({
  me,
  workspace,
  nav,
  root,
  links,
  children,
}: {
  me: Me;
  workspace: string;
  nav: NavItem[];
  /** The overview route; only an exact match marks it current. */
  root: string;
  /** Other workspaces this person can open, listed under the main nav. */
  links?: NavItem[];
  children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);

  // Close the mobile drawer on navigation and on Escape.
  useEffect(() => setDrawer(false), [path]); // eslint-disable-line react-hooks/set-state-in-effect
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  const isCurrent = (href: string) => (href === root ? path === root : path === href || path.startsWith(href + "/"));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Brand href="/" sub={workspace} />
      </div>
      <nav aria-label={workspace} className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent(href) ? "page" : undefined}
            className="group relative flex items-center gap-3 rounded-pill px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-200 hover:bg-white aria-[current=page]:bg-primary aria-[current=page]:font-semibold aria-[current=page]:text-white"
          >
            <Icon className="size-[18px] shrink-0 text-slate-500 group-aria-[current=page]:text-accent" />
            {label}
          </Link>
        ))}
        {links && links.length > 0 && (
          <>
            <p className="px-4 pb-2 pt-7 text-xs font-medium text-slate-500">Switch to</p>
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className="group flex items-center gap-3 rounded-pill px-4 py-2.5 text-sm font-medium text-ink transition-colors duration-200 hover:bg-white">
                <Icon className="size-[18px] shrink-0 text-slate-500" />
                {label}
              </Link>
            ))}
          </>
        )}
      </nav>
      <div className="p-3">
        <Link href="/" className="mb-2 flex items-center gap-2 rounded-pill px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-white">
          <ArrowLeft className="size-4" /> Back to site
        </Link>
        <div className="flex items-center gap-3 rounded-[1.25rem] bg-white p-2.5">
          <Avatar name={me.display_name} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{me.display_name}</p>
            <p className="truncate text-xs text-slate-500">{me.email}</p>
          </div>
          <button
            onClick={() => {
              clearTokens();
              router.push("/login");
            }}
            className="grid size-9 place-items-center rounded-full bg-surface-dark-deep text-white transition-colors hover:bg-accent hover:text-on-accent"
            title="Sign out"
          >
            <LogOut className="size-4" />
            <span className="sr-only">Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ShellMeContext.Provider value={me}>
    <div className="min-h-dvh bg-white">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-2 left-2 hidden w-64 overflow-hidden rounded-xl bg-surface lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={`${workspace} navigation`}>
          <button className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} aria-label="Close navigation" />
          <aside className="absolute inset-y-2 left-2 w-72 max-w-[85vw] rounded-xl bg-surface">
            <button onClick={() => setDrawer(false)} className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-surface-dark text-white hover:bg-accent hover:text-on-accent" aria-label="Close navigation">
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-[17rem]">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex h-16 items-center justify-between bg-white px-4 lg:hidden">
          <button onClick={() => setDrawer(true)} className="grid size-10 place-items-center rounded-full bg-surface-dark text-white hover:bg-primary" aria-label="Open navigation">
            <Menu className="size-5" />
          </button>
          <Brand href="/" sub={workspace} />
          <ProfileMenu me={me} compact />
        </div>
        <main className="mx-auto max-w-[100rem] space-y-6 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
    </ShellMeContext.Provider>
  );
}

/** Full-page notice for signed-in users who can't use a dashboard. */
export function NoAccess({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-white px-4">
      <div className="w-full max-w-md rounded-xl bg-surface p-11 text-center">
        <div className="mx-auto mb-6 w-fit"><Brand /></div>
        <h1 className="text-card font-semibold">{title}</h1>
        <div className="mt-2 text-sm text-slate-500">{children}</div>
        <Link href="/" className="mt-6 inline-flex rounded-pill bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent hover:text-on-accent">← Back to home</Link>
      </div>
    </main>
  );
}
