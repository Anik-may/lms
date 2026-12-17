import React from "react";
import { AlertCircle, CheckCircle2, Inbox, Info, Star } from "lucide-react";
import { createAvatar } from "@dicebear/core";
import { notionists } from "@dicebear/collection";

/* ---------------------------------------------------------------- formatting */

export const money = (n: number, c = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: c }).format(n);
export const date = (s: string | null) =>
  s ? new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

/** "UNDER_REVIEW" -> "Under review" */
export const label = (code: string) => {
  const s = code.replace(/_/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------------------------------------------------------------- buttons & fields */

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-pill font-semibold leading-none whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50";
const btnSizes = {
  sm: "min-h-8 px-3.5 py-1.5 text-xs",
  md: "min-h-10 px-5 py-2.5 text-sm",
  lg: "min-h-[45px] px-6 py-[13px] text-sm",
};
const btnVariants = {
  primary: "bg-primary text-white hover:bg-accent hover:text-on-accent active:bg-accent-pressed",
  accent: "bg-accent text-on-accent hover:bg-primary hover:text-white active:bg-accent-pressed",
  secondary: "border border-surface-dark bg-transparent text-ink hover:border-accent hover:bg-surface-light active:border-accent-soft",
  danger: "border border-error/50 bg-transparent text-[#9b3f3f] hover:border-error hover:bg-error/10",
  success: "border border-surface-dark bg-accent/30 text-on-accent hover:bg-accent",
  plain: "text-slate-600 hover:bg-surface hover:text-heading",
  inverse: "bg-white text-ink hover:bg-accent hover:text-on-accent active:bg-accent-pressed",
};
/** Button classes. Pick a variant and size instead of layering overrides onto `btn`. */
export const button = (variant: keyof typeof btnVariants = "primary", size: keyof typeof btnSizes = "md") =>
  `${btnBase} ${btnSizes[size]} ${btnVariants[variant]}`;
export const btn = button("primary");
export const btnSecondary = button("secondary");
export const btnGhost = btnSecondary;
export const btnDanger = button("danger");
export const btnPlain = button("plain");

/** Field look without size or width, for inputs that need their own (search bars etc.). */
export const inputBase =
  "field block rounded-pill border border-transparent bg-surface-light font-medium text-ink placeholder:font-normal placeholder:text-slate-500 transition-colors duration-200 hover:border-accent-soft focus:border-accent focus:bg-white disabled:opacity-60 aria-invalid:border-error";
export const input = `${inputBase} w-full px-4 py-3 text-sm`;

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-2 block text-sm font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block px-4 text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

/* ---------------------------------------------------------------- layout */

export function PageHeader({ title, description, actions, eyebrow }: { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode; eyebrow?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 text-sm font-medium text-slate-500">{eyebrow}</div>}
        <h1 className="text-3xl font-medium text-heading sm:text-[2.5rem] sm:leading-[1.2]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-base text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({
  title,
  description,
  action,
  children,
  className,
  flush,
}: {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** No inner padding, for tables and lists that run edge to edge. */
  flush?: boolean;
}) {
  return (
    <section className={cx("overflow-hidden rounded-xl border border-surface-grey bg-white", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-surface px-6 py-5">
          <div className="min-w-0">
            {title && <h2 className="text-lg font-semibold text-heading">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={flush ? "" : "p-6"}>{children}</div>
    </section>
  );
}

const statTones = {
  brand: "bg-accent text-on-accent",
  green: "bg-accent-soft text-on-accent",
  amber: "bg-white text-amber-700",
  orange: "bg-white text-orange-700",
  red: "bg-white text-[#9b3f3f]",
  slate: "bg-white text-slate-600",
};

export function Stat({
  label,
  value,
  icon: Icon,
  tone = "brand",
  hint,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: keyof typeof statTones;
  hint?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-surface p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        {Icon && (
          <span className={cx("grid size-10 shrink-0 place-items-center rounded-full", statTones[tone])}>
            <Icon className="size-[18px]" />
          </span>
        )}
      </div>
      <p className="mt-3 text-[2rem] font-medium leading-tight text-heading tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

/* ---------------------------------------------------------------- feedback */

const alertTones = {
  success: { cls: "border-accent-soft bg-accent/20 text-on-accent", Icon: CheckCircle2 },
  error: { cls: "border-error/40 bg-error/10 text-[#8a3838]", Icon: AlertCircle },
  info: { cls: "border-transparent bg-surface text-ink", Icon: Info },
};

export function Alert({ tone = "info", children, className }: { tone?: keyof typeof alertTones; children: React.ReactNode; className?: string }) {
  const { cls, Icon } = alertTones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cx("flex items-start gap-2.5 rounded-[1.25rem] border px-4 py-3 text-sm", cls, className)}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** A success/error message from an action, or nothing. */
export type Msg = { ok: boolean; text: string } | null;
export const Flash = ({ msg, className }: { msg: Msg; className?: string }) =>
  msg ? <Alert tone={msg.ok ? "success" : "error"} className={className}>{msg.text}</Alert> : null;

export function EmptyState({
  icon: Icon = Inbox,
  title = "Nothing here yet",
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  title?: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-surface text-slate-500">
        <Icon className="size-5" />
      </span>
      <p className="mt-4 text-base font-semibold text-heading">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skeleton rounded-md bg-surface", className)} />;
}

export function State({
  loading,
  error,
  empty,
  emptyTitle,
  emptyText,
  emptyIcon,
  rows = 3,
  children,
}: {
  loading: boolean;
  error: string | null;
  empty?: boolean;
  emptyTitle?: string;
  emptyText?: React.ReactNode;
  emptyIcon?: React.ComponentType<{ className?: string }>;
  rows?: number;
  children: React.ReactNode;
}) {
  if (loading)
    return (
      <div className="space-y-3 p-1" aria-busy="true" aria-label="Loading">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className={cx("h-4", i % 3 === 2 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    );
  if (error) return <Alert tone="error">{error}</Alert>;
  if (empty) return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyText} />;
  return <>{children}</>;
}

/* ---------------------------------------------------------------- data display */

const badgeTones = {
  gray: "bg-surface-light text-slate-600 ring-surface-grey",
  blue: "bg-surface text-ink ring-transparent",
  green: "bg-accent/35 text-on-accent ring-accent-soft",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  red: "bg-red-50 text-red-700 ring-red-200",
};
export type Tone = keyof typeof badgeTones;

export function Badge({ children, tone = "gray", className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold leading-none ring-1 ring-inset", badgeTones[tone], className)}>
      {children}
    </span>
  );
}

const STATUS_TONES: Record<string, Tone> = {
  ACTIVE: "green", PUBLISHED: "green", PAID: "green", APPROVED: "green", COMPLETED: "green", RESOLVED: "green", GRADED: "green",
  ACCEPTED: "green",
  SUSPENDED: "red", REJECTED: "red", FAILED: "red", HIDDEN: "red", CANCELLED: "red", REVOKED: "red",
  OPEN: "amber", PENDING: "amber", UNDER_REVIEW: "amber", SUBMITTED: "amber", REQUESTED: "amber",
  DRAFT: "gray", ARCHIVED: "gray", DISMISSED: "gray", REFUNDED: "gray", EXPIRED: "gray",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={STATUS_TONES[status] ?? "blue"}>
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {label(status)}
    </Badge>
  );
}

export function Stars({ n, size = "sm", onDark }: { n: number; size?: "sm" | "md"; onDark?: boolean }) {
  const s = size === "sm" ? "size-3.5" : "size-4";
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cx(s, i <= Math.round(n) ? (onDark ? "fill-accent-soft text-accent-soft" : "fill-sun text-sun") : onDark ? "fill-white/20 text-white/20" : "fill-slate-300 text-slate-300")} />
      ))}
    </span>
  );
}

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

const avatarCache = new Map<string, string>();
/** Illustrated avatar (DiceBear "notionists", CC0), drawn locally from the name. */
export function avatarUri(name: string) {
  let uri = avatarCache.get(name);
  if (!uri) {
    uri = createAvatar(notionists, { seed: name, backgroundColor: ["ecebe8", "e4e4e0", "e3ef7a"] }).toDataUri();
    avatarCache.set(name, uri);
  }
  return uri;
}

export function Avatar({ name, size = "md", className }: { name: string; size?: "sm" | "md" | "lg" | "xl" | "2xl"; className?: string }) {
  const dim = { sm: "size-7", md: "size-9", lg: "size-11", xl: "size-16", "2xl": "size-20" }[size];
  // eslint-disable-next-line @next/next/no-img-element -- inline SVG data URI, nothing to optimise
  return <img src={avatarUri(name)} alt="" aria-hidden className={cx("shrink-0 rounded-full bg-surface object-cover", dim, className)} />;
}

/** Segmented control for switching a list's filter (status tabs etc.). */
export function Tabs<T extends string>({ value, options, onChange, labels }: { value: T; options: T[]; onChange: (v: T) => void; labels?: Partial<Record<T, string>> }) {
  return (
    <div role="tablist" className="inline-flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          role="tab"
          aria-selected={o === value}
          onClick={() => onChange(o)}
          className={cx(
            "rounded-pill px-4 py-2 text-sm font-semibold transition-colors duration-200",
            o === value ? "bg-primary text-white" : "bg-surface-light text-muted hover:bg-surface-dark hover:text-white",
          )}
        >
          {labels?.[o] ?? label(o)}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- tables */

export function Table({ head, children, minWidth = 640 }: { head: React.ReactNode[]; children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-surface bg-surface-light">
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-6 py-3 text-xs font-semibold text-slate-500">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface">{children}</tbody>
      </table>
    </div>
  );
}
export const td = "px-6 py-4 align-middle";
