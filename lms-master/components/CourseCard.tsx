/* eslint-disable @next/next/no-img-element -- thumbnails are short-lived signed URLs from storage */
import Link from "next/link";
import { BookOpen, Star, Users } from "lucide-react";
import { ArrowDot, Shape, SHAPE_ORDER } from "@/components/Decor";
import { Course, mediaUrl } from "@/lib/api";
import { Avatar, Badge, label, money } from "@/components/ui";

const COVERS = [
  { bg: "bg-surface-dark", fg: "text-accent-soft" },
  { bg: "bg-primary", fg: "text-white/80" },
  { bg: "bg-white", fg: "text-surface-dark" },
  { bg: "bg-surface-grey", fg: "text-primary" },
];

function Cover({ course }: { course: Course }) {
  if (course.thumbnail_url)
    return <img src={mediaUrl(course.thumbnail_url)} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />;
  const n = [...course.title].reduce((n, c) => n + c.charCodeAt(0), 0);
  const tone = COVERS[n % COVERS.length];
  return (
    <div className={`relative grid aspect-[16/10] w-full place-items-center overflow-hidden ${tone.bg}`} aria-hidden>
      <Shape name={SHAPE_ORDER[n % SHAPE_ORDER.length]} className={`size-16 ${tone.fg}`} />
      <BookOpen className={`absolute bottom-4 left-4 size-5 opacity-60 ${tone.fg}`} strokeWidth={1.5} />
    </div>
  );
}

export const priceText = (c: Course) => (c.price == null || Number(c.price) === 0 ? "Free" : money(Number(c.price), c.currency_code ?? "USD"));

export default function CourseCard({ course, href, footer }: { course: Course; href?: string; footer?: React.ReactNode }) {
  const body = (
    <>
      <div className="overflow-hidden rounded-[1.1rem]">
        <div className="transition-transform duration-500 group-hover:scale-[1.03]">
          <Cover course={course} />
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <div className="mb-2 flex items-center gap-2">
          <Badge tone="blue" className="bg-white">{label(course.level)}</Badge>
        </div>
        <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-heading">{course.title}</h3>
        {course.instructor_name && (
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Avatar name={course.instructor_name} size="sm" className="bg-white" />
            <span className="truncate">{course.instructor_name}</span>
          </p>
        )}
        <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Star className="size-3.5 fill-sun text-sun" aria-hidden />
            <span className="font-semibold text-heading">{Number(course.rating_average).toFixed(1)}</span>
            <span>({course.rating_count ?? 0})</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-3.5" aria-hidden /> {course.enrollment_count.toLocaleString()}
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-4">
          <p className="text-xl font-medium text-heading">{priceText(course)}</p>
          {href && <ArrowDot className="transition-colors group-hover:bg-surface-dark-deep group-hover:text-white" />}
        </div>
      </div>
    </>
  );
  const shell = "group flex h-full flex-col rounded-xl bg-surface p-2 transition-colors duration-300";
  return (
    <article className={shell}>
      {href ? (
        <Link href={href} className="flex flex-1 flex-col rounded-[1.1rem]">{body}</Link>
      ) : (
        <div className="flex flex-1 flex-col">{body}</div>
      )}
      {footer && <div className="mt-1 flex gap-2 border-t border-surface-grey px-1 pb-1 pt-3">{footer}</div>}
    </article>
  );
}
