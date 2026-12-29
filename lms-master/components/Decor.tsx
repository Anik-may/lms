import React from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------------------------------------------------------------- geometric flower shapes */

export type ShapeName = "star" | "ring" | "clover" | "petal" | "xflower";

const SHAPES: Record<ShapeName, React.ReactNode> = {
  star: <path d="M16 0C17 10 22 15 32 16 22 17 17 22 16 32 15 22 10 17 0 16 10 15 15 10 16 0Z" />,
  ring: <path fillRule="evenodd" d="M16 0a16 16 0 1 1 0 32 16 16 0 0 1 0-32Zm0 9a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z" />,
  clover: (
    <>
      <circle cx="8.5" cy="8.5" r="7.5" />
      <circle cx="23.5" cy="8.5" r="7.5" />
      <circle cx="8.5" cy="23.5" r="7.5" />
      <circle cx="23.5" cy="23.5" r="7.5" />
    </>
  ),
  petal: <path d="M0 32V16A16 16 0 0 1 16 0h16v16a16 16 0 0 1-16 16Z" />,
  xflower: (
    <g transform="rotate(45 16 16)">
      <rect x="10.5" y="-1" width="11" height="34" rx="5.5" />
      <rect x="-1" y="10.5" width="34" height="11" rx="5.5" />
    </g>
  ),
};

/** One of the five decorative shapes, solid, filled with the current colour. */
export function Shape({ name, className }: { name: ShapeName; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden className={cx("size-8 shrink-0", className)}>
      {SHAPES[name]}
    </svg>
  );
}

export const SHAPE_ORDER: ShapeName[] = ["star", "ring", "clover", "petal", "xflower"];

/**
 * A row of shape icons with one dark "active" shape, as used above feature titles.
 * The others are warm grey on white; `onSurface` makes them white, for a grey panel.
 */
export function ShapeRow({
  active = 0,
  count = 4,
  className,
  onDark,
  onSurface,
}: {
  active?: number;
  count?: number;
  className?: string;
  onDark?: boolean;
  onSurface?: boolean;
}) {
  const idle = onDark ? "text-white/25" : onSurface ? "text-white" : "text-surface";
  return (
    <div className={cx("flex gap-3", className)} aria-hidden>
      {SHAPE_ORDER.slice(0, count).map((s, i) => (
        <Shape key={s} name={s} className={i === active ? (onDark ? "text-accent-soft" : "text-surface-dark") : idle} />
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- hand-drawn scribbles */

/** Wraps text in a hand-drawn lime loop that draws itself once. */
export function Circled({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cx("relative inline-block whitespace-nowrap", className)}>
      <svg
        className="scribble pointer-events-none absolute -inset-x-[0.45em] -inset-y-[0.3em] h-[calc(100%+0.6em)] w-[calc(100%+0.9em)] overflow-visible text-accent-soft"
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden
      >
        <path
          pathLength={1}
          d="M152 9C112 1 42 4 15 24-6 41 22 72 96 75c70 3 104-17 98-41C188 12 132 5 66 13"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/** Small section label circled by a scribble ("eyebrow"). */
export function Eyebrow({ children, className, onDark }: { children: React.ReactNode; className?: string; onDark?: boolean }) {
  return (
    <p className={cx("ml-[0.45em] text-base font-medium", onDark ? "text-white" : "text-heading", className)}>
      <Circled>{children}</Circled>
    </p>
  );
}

/** Large loose scribble that sits behind a section and runs off the edge. */
export function BigScribble({ className }: { className?: string }) {
  return (
    <svg className={cx("scribble pointer-events-none absolute text-accent-soft", className)} viewBox="0 0 600 300" fill="none" aria-hidden>
      <path
        pathLength={1}
        d="M-20 220C60 140 140 60 230 80s60 150 140 150 110-160 200-170c50-6 70 30 90 60"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* ---------------------------------------------------------------- titles */

/** Section title whose words slide up from behind a mask, once. */
export function RevealTitle({
  text,
  as: Tag = "h2",
  className,
  highlight,
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
  /** One word to circle with a scribble (hero only). */
  highlight?: string;
}) {
  const words = text.split(" ");
  return (
    <Tag className={cx("text-display font-medium", className)} aria-label={text}>
      {words.map((w, i) => {
        const inner = (
          <span className="reveal-word" aria-hidden>
            <span style={{ animationDelay: `${0.15 + i * 0.06}s` }}>{w}</span>
          </span>
        );
        return (
          <React.Fragment key={i}>
            {w === highlight ? <Circled>{inner}</Circled> : inner}
            {i < words.length - 1 && " "}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}

/** Round lime button with a dark arrow (the hero's call-to-action dot). */
export function ArrowDot({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid size-10 shrink-0 place-items-center rounded-full transition-colors duration-200",
        dark ? "bg-surface-dark-deep text-white" : "bg-accent text-on-accent",
        className,
      )}
    >
      <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 15 15 5M7 5h8v8" />
      </svg>
    </span>
  );
}
