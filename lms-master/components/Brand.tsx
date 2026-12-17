import Link from "next/link";
import { Shape } from "@/components/Decor";

/** Wordmark: a charcoal disc with the lime four-point star, then the name. */
export default function Brand({ href = "/", tone = "dark", sub }: { href?: string; tone?: "dark" | "light"; sub?: string }) {
  const light = tone === "light";
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5 rounded-full" aria-label="Premier University home">
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
          light ? "bg-white text-primary group-hover:bg-accent" : "bg-primary text-accent group-hover:bg-accent group-hover:text-primary"
        }`}
      >
        <Shape name="star" className="size-[18px] transition-transform duration-500 group-hover:rotate-90" />
      </span>
      <span className="leading-none">
        <span className={`block whitespace-nowrap text-lg font-semibold ${light ? "text-white" : "text-heading"}`}>Premier University</span>
        {sub && <span className={`mt-1 block text-xs font-medium ${light ? "text-white/70" : "text-slate-500"}`}>{sub}</span>}
      </span>
    </Link>
  );
}
