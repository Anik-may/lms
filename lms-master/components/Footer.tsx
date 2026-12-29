"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "@/components/Brand";
import { hideSiteChrome } from "@/components/nav/navbar";

const columns: [string, [string, string][]][] = [
  ["Learn", [["Browse courses", "/courses"], ["Top rated", "/courses?sort=rating"], ["Most popular", "/courses?sort=popular"]]],
  ["Teach", [["Become a teacher", "/login?mode=register"], ["Teacher dashboard", "/teach"]]],
  ["Account", [["Sign in", "/login"], ["Create account", "/login?mode=register"], ["Your profile", "/profile"]]],
];

export default function Footer() {
  const path = usePathname();
  if (hideSiteChrome(path)) return null;
  return (
    <footer className="on-dark mt-[6.25rem] px-2 sm:px-4">
      <div className="mx-auto max-w-[85rem] rounded-t-xl bg-surface-dark text-white">
        <div className="grid gap-10 px-6 py-14 sm:px-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="flex items-start gap-5">
            <Brand tone="light" />
            <span className="hidden h-9 w-px bg-divider-dark md:block" aria-hidden />
            <p className="hidden max-w-[14rem] text-sm text-white/70 lg:block">Learning today. Leading tomorrow.</p>
          </div>
          {columns.map(([title, links]) => (
            <div key={title}>
              <h3 className="text-sm font-semibold text-white">{title}</h3>
              <ul className="mt-4 space-y-3">
                {links.map(([text, href]) => (
                  <li key={href}>
                    <Link href={href} className="rounded text-sm text-white/70 transition-colors duration-200 hover:text-white">
                      {text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-6 flex flex-col gap-2 border-t border-divider-dark py-6 text-xs font-medium text-white/70 sm:mx-12 sm:flex-row sm:justify-between">
          <p>Courses taught by people who do the work.</p>
          <p>
            <Link href="/privacy" className="rounded transition-colors duration-200 hover:text-white">Privacy policy</Link>
            <span className="mx-2" aria-hidden>·</span>
            © {new Date().getFullYear()} Learn. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
