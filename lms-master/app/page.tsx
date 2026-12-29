"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Award, BookOpen, CheckCircle2, MessagesSquare, PlayCircle, Search } from "lucide-react";
import CourseCard from "@/components/CourseCard";
import { ArrowDot, BigScribble, Circled, Eyebrow, RevealTitle, Shape, ShapeName } from "@/components/Decor";
import { Category, Course, Learning, mediaUrl } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useMe } from "@/lib/auth";
import { Avatar, button, EmptyState, Skeleton } from "@/components/ui";

/* ---------------------------------------------------------------- hero bento grid */

function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className="flex max-w-xl items-center gap-2 rounded-pill bg-white p-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/courses?q=${encodeURIComponent(q.trim())}` : "/courses");
      }}
    >
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search courses</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try “Python”, “design”…"
          className="w-full rounded-pill bg-transparent py-3 pl-12 pr-2 text-base font-medium text-ink placeholder:font-normal placeholder:text-slate-500 focus-visible:outline-offset-0"
        />
      </label>
      <button className={button("primary", "lg")}>Search</button>
    </form>
  );
}

/** Two stacked white pills and a lime arrow dot; pills go lime and the dot goes dark on hover. */
function StackedButton({ href, top, bottom }: { href: string; top: string; bottom: string }) {
  return (
    <Link href={href} className="group inline-flex items-end gap-1 rounded-[1.25rem]">
      <span className="flex flex-col items-start">
        <span className="rounded-pill bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 group-hover:bg-accent group-hover:text-on-accent">
          {top}
        </span>
        <span className="-mt-1.5 ml-4 rounded-pill bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors duration-200 group-hover:bg-accent group-hover:text-on-accent">
          {bottom}
        </span>
      </span>
      <ArrowDot className="group-hover:bg-surface-dark-deep group-hover:text-white" />
    </Link>
  );
}

const preview: [string, number][] = [
  ["Data analysis fundamentals", 72],
  ["UX design essentials", 45],
  ["Public speaking", 90],
];

// The photos behind the two small hero tiles (public domain, from the course seed set).
const HERO_PHOTOS = { catalog: "/images/hero/catalog.jpg", course: "/images/hero/course.jpg", join: "/images/hero/join.jpg" };
// What the right tile shows to someone with no course under way: a sample, like the panel above it.
const SAMPLE_COURSE = { title: "Python for Data Analysis", pct: 64 };

/** A photo filling its card, darkened towards the foot so white text reads on it. */
function CardPhoto({ src }: { src: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- a course cover here is a short-lived signed URL from storage */}
      <img
        src={src}
        alt=""
        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <span
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.18)_0%,rgb(0_0_0/0.3)_40%,rgb(0_0_0/0.78)_100%)]"
        aria-hidden
      />
    </>
  );
}

// The two small hero tiles: a photo card with white text. They take a full row each on a phone, where half is too narrow.
const photoCard =
  "relative col-span-2 flex min-h-[200px] flex-col overflow-hidden rounded-xl bg-surface-dark p-5 text-white min-[552px]:col-span-1 sm:p-7";
const chip = "rounded-pill bg-white/[0.92] px-3 py-1.5 text-xs font-semibold leading-normal text-ink";

/** The inside of the "Continue" tile: its chip and arrow, then the course and how far along it is. */
function ContinueTile({ title, pct, sample }: { title: string; pct: number; sample?: boolean }) {
  return (
    <>
      <div className="relative flex items-start justify-between gap-3" aria-hidden={sample}>
        <span className={chip}>Continue</span>
        <ArrowDot className="group-hover:bg-white" />
      </div>
      <div className="relative" aria-hidden={sample}>
        <p className="line-clamp-2 text-[1.0625rem] font-semibold leading-[1.3]">{title}</p>
        <div className="mt-2.5 flex items-center gap-2.5">
          <span
            role={sample ? undefined : "progressbar"}
            aria-valuemin={sample ? undefined : 0}
            aria-valuemax={sample ? undefined : 100}
            aria-valuenow={sample ? undefined : pct}
            aria-label={sample ? undefined : "Progress"}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/30"
          >
            <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
          </span>
          <span className="text-xs font-semibold tabular-nums">{pct}%</span>
        </div>
      </div>
    </>
  );
}

/** The course to go back to: the one opened last that is not finished yet. */
function nextUp(rows: Learning[] | null) {
  const open = (rows ?? []).filter((r) => r.completion_percentage < 100 && !r.completed_at);
  const when = (r: Learning) => r.last_accessed_at ?? r.enrolled_at;
  return open.sort((a, b) => when(b).localeCompare(when(a)))[0] ?? null;
}

function Hero({ courses, signedIn, resume }: { courses: Course[] | null; signedIn: boolean; resume: Learning | null }) {
  const courseCount = courses ? courses.length : null;
  const pct = resume ? Math.max(0, Math.min(100, Math.round(resume.completion_percentage))) : 0;
  const tileD = "min-[1125px]:col-start-4 min-[1125px]:row-start-2";
  return (
    <section className="container-site pt-2" aria-label="Introduction">
      <div className="grid grid-cols-2 gap-[13px] min-[552px]:gap-5 min-[992px]:grid-cols-3 min-[1125px]:grid-cols-4 min-[1125px]:grid-rows-[minmax(250px,auto)_minmax(250px,auto)]">
        {/* A: headline panel */}
        <div className="col-span-2 flex flex-col justify-between gap-8 rounded-xl bg-surface p-6 sm:p-[3.13rem] min-[992px]:row-span-2">
          <div>
            <Eyebrow>Online learning</Eyebrow>
            <RevealTitle
              as="h1"
              text="Learn Skills That Move Your Career Forward"
              highlight="Career"
              className="mt-6 max-w-[40rem]"
            />
            <p className="fade-up mt-5 max-w-lg text-lg text-slate-600">
              Practical courses from people who do the work. Learn at your own pace, ask questions as you go, and finish with a certificate.
            </p>
          </div>
          <HeroSearch />
        </div>

        {/* B: wide notched panel with a learning preview; a ticket, torn between its two cards (see .hero-ticket) */}
        <div
          className="notch-y hero-ticket relative col-span-2 min-h-[250px] overflow-hidden rounded-xl bg-surface-dark p-6 sm:p-8 sm:pr-5 min-[992px]:order-last min-[992px]:col-span-3 min-[1125px]:order-none min-[1125px]:col-span-2 min-[1125px]:col-start-3 min-[1125px]:row-start-1"
          aria-hidden
        >
          <BigScribble className="-left-10 -top-6 w-[28rem] opacity-60" />
          <span className="tear-line" />
          {/* From sm up: the big card centred in the ticket, the small one in its stub. The widths here place the tear line (.hero-ticket). */}
          <div className="relative flex h-full flex-col justify-center gap-4 sm:grid sm:grid-cols-[minmax(0,1fr)_11rem] sm:content-center sm:items-center sm:justify-items-center sm:gap-x-10">
            <div className="w-full max-w-xs rounded-[1.25rem] bg-white p-5 shadow-float-md sm:-rotate-2">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-accent text-on-accent"><PlayCircle className="size-5" /></span>
                <div>
                  <p className="text-sm font-semibold text-heading">Your learning</p>
                  <p className="text-xs text-slate-500">3 courses in progress</p>
                </div>
              </div>
              {preview.map(([t, p]) => (
                <div key={t} className="mt-3.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">{t}</span>
                    <span className="text-slate-500">{p}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-surface">
                    <div className="h-1.5 rounded-full bg-primary" style={{ width: `${p}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden w-44 shrink-0 rounded-[1.25rem] bg-surface p-4 shadow-float-lg sm:block sm:translate-y-6 sm:rotate-2">
              <span className="grid size-10 place-items-center rounded-full bg-primary text-accent"><Award className="size-5" /></span>
              <p className="mt-3 text-sm font-semibold text-heading">Certificate earned</p>
              <p className="text-xs text-slate-500">Public speaking</p>
              <p className="mt-2 font-hand text-xl leading-none text-slate-600">Well done!</p>
            </div>
          </div>
        </div>

        {/* C: stat tile, and the way into the catalog */}
        <Link href="/courses" className={`group ${photoCard} justify-between gap-6 min-[1125px]:col-start-3 min-[1125px]:row-start-2`}>
          <CardPhoto src={HERO_PHOTOS.catalog} />
          <div className="relative flex items-start justify-between gap-3">
            <span className={chip}>Popular now</span>
            <ArrowDot className="group-hover:bg-white" />
          </div>
          <div className="relative">
            <p className="text-display font-medium leading-none">{courseCount == null ? "—" : courseCount}</p>
            <p className="mt-2 text-sm font-medium text-white/85">{courseCount === 1 ? "Course" : "Courses"} to start today</p>
          </div>
        </Link>

        {/* D: back into the course being taken; a sample of that for someone with none; the call to action when signed out */}
        {resume ? (
          <Link href={`/learn/${resume.course.id}`} className={`group ${photoCard} justify-between gap-6 ${tileD}`}>
            <CardPhoto src={resume.course.thumbnail_url ? mediaUrl(resume.course.thumbnail_url) : HERO_PHOTOS.course} />
            <ContinueTile title={resume.course.title} pct={pct} />
          </Link>
        ) : signedIn ? (
          <Link href="/courses" aria-label="Browse courses" className={`group ${photoCard} justify-between gap-6 ${tileD}`}>
            <CardPhoto src={HERO_PHOTOS.course} />
            <ContinueTile title={SAMPLE_COURSE.title} pct={SAMPLE_COURSE.pct} sample />
          </Link>
        ) : (
          <div className={`${photoCard} justify-end gap-4 ${tileD}`}>
            <CardPhoto src={HERO_PHOTOS.join} />
            <p className="relative max-w-[13rem] text-lg font-medium [text-shadow:0_1px_12px_rgb(0_0_0/0.45)]">Free to join. Learn at your pace.</p>
            <div className="relative">
              <StackedButton href="/login?mode=register" top="Get" bottom="Started" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- benefits and stats */

const promises: { shape: ShapeName; title: string; text: string }[] = [
  { shape: "star", title: "Yours to revisit", text: "Lessons stay open to you, on any device." },
  { shape: "ring", title: "Reviewed first", text: "Our team checks every course before it is published." },
  { shape: "clover", title: "Teachers answer", text: "Post a question under a lesson and hear back from the teacher." },
];

/** The sentence set large beside its three promises, and the numbers in one strip underneath. */
function Benefits({ categories, enrollments }: { categories: number | null; enrollments: number | null }) {
  const stats: { value: React.ReactNode; text: string }[] = [
    { value: categories ?? "—", text: "Subjects to explore" },
    { value: enrollments == null ? "—" : enrollments.toLocaleString(), text: "Enrollments in top courses" },
    { value: "24/7", text: "Access to your lessons" },
    { value: "1:1", text: "Questions to the teacher" },
  ];
  // the strip is two columns wide on a phone and four from lg: a line to the left of every cell but the first of its row
  const line = ["", "border-l", "lg:border-l", "border-l"];
  return (
    <section className="container-site pt-[3.75rem] md:pt-[6.25rem]">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-[5.5rem]">
        <div>
          <Eyebrow>Benefits</Eyebrow>
          <p className="mt-6 text-[clamp(1.5rem,1.1rem+1.4vw,2.125rem)] font-medium leading-[1.35] text-heading">
            Lessons are yours to revisit <Circled>any time</Circled>. Every course is reviewed before it reaches you.
          </p>
        </div>
        <ul>
          {promises.map((x) => (
            <li key={x.title} className="flex gap-[1.125rem] border-t border-surface-grey py-5 last:border-b">
              <Shape name={x.shape} className="mt-0.5 size-6 text-surface-dark" />
              <div>
                <p className="text-lg font-semibold text-heading">{x.title}</p>
                <p className="text-[0.9375rem] text-slate-600">{x.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-y-6 rounded-xl bg-surface py-7 lg:mt-14 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.text} className={`fade-up flex items-center gap-4 border-slate-300 px-5 py-1 sm:px-7 ${line[i]}`} style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
            <p className="whitespace-nowrap text-price font-medium leading-none text-ink">{s.value}</p>
            <p className="max-w-[7.5rem] text-sm font-medium leading-snug text-slate-600">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- section heading */

function SectionHead({ eyebrow, title, action, onDark }: { eyebrow: string; title: string; action?: React.ReactNode; onDark?: boolean }) {
  return (
    <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <Eyebrow onDark={onDark}>{eyebrow}</Eyebrow>
        <RevealTitle text={title} className={`mt-5 max-w-[40rem] ${onDark ? "text-white" : ""}`} />
      </div>
      {action}
    </div>
  );
}

/* ---------------------------------------------------------------- features */

/* Each feature has its own small preview: a white card of sample content with a dark note over its corner. */

function Preview({ children, note }: { children: React.ReactNode; note: { shape: ShapeName; title: string; text: string } }) {
  return (
    <div className="relative mx-auto w-full max-w-md pb-12 pr-6 sm:pr-10" aria-hidden>
      <div className="fade-up rounded-[1.25rem] bg-white p-5 shadow-float-lg sm:p-6" style={{ animationDelay: "0s" }}>
        {children}
      </div>
      <div className="absolute bottom-0 right-0 w-44 rounded-[1.25rem] bg-surface-dark p-4 text-white shadow-float-md">
        <Shape name={note.shape} className="size-6! text-accent-soft" />
        <p className="mt-3 text-base font-semibold leading-tight">{note.title}</p>
        <p className="mt-1 text-xs text-white/70">{note.text}</p>
      </div>
    </div>
  );
}

function PreviewHead({ icon: Icon, title, text }: { icon: React.ComponentType<{ className?: string }>; title: string; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-accent"><Icon className="size-5" /></span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-heading">{title}</p>
        <p className="text-xs text-slate-500">{text}</p>
      </div>
    </div>
  );
}

const previewRow = "flex items-center gap-3 rounded-full px-4 py-2.5 text-sm";

function PaceVisual() {
  return (
    <Preview note={{ shape: "star", title: "Resume", text: "Right where you stopped" }}>
      <PreviewHead icon={PlayCircle} title="Data analysis fundamentals" text="Lesson 3 of 8" />
      <div className="mt-5 space-y-2.5">
        {["Introduction", "Cleaning your data"].map((t) => (
          <div key={t} className={`${previewRow} bg-surface-light`}>
            <CheckCircle2 className="size-4 text-primary" />
            <span className="font-medium text-ink">{t}</span>
          </div>
        ))}
        <div className={`${previewRow} bg-primary text-white`}>
          <PlayCircle className="size-4 text-accent" />
          <span className="flex-1 font-medium">Charts that explain</span>
          <span className="text-xs tabular-nums text-white/70">12:40 left</span>
        </div>
        <div className={`${previewRow} bg-surface-light`}>
          <span className="size-4 rounded-full border-2 border-slate-300" />
          <span className="text-slate-500">Practice project</span>
        </div>
      </div>
    </Preview>
  );
}

function TeacherVisual() {
  return (
    <Preview note={{ shape: "ring", title: "Reviewed", text: "Checked before it goes live" }}>
      <div className="flex items-center gap-3">
        <Avatar name="Sara Whitman" size="lg" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-heading">Sara Whitman</p>
          <p className="text-xs text-slate-500">Product designer, teaches UX</p>
        </div>
      </div>
      <div className="mt-5 space-y-2.5">
        {["Works in the field she teaches", "Course reviewed by our team", "Replies to learners"].map((t) => (
          <div key={t} className={`${previewRow} bg-surface-light`}>
            <CheckCircle2 className="size-4 shrink-0 text-primary" />
            <span className="font-medium text-ink">{t}</span>
          </div>
        ))}
      </div>
    </Preview>
  );
}

function QuestionVisual() {
  return (
    <Preview note={{ shape: "clover", title: "Answered", text: "Under the lesson, by the teacher" }}>
      <PreviewHead icon={MessagesSquare} title="Questions on this lesson" text="Charts that explain" />
      <div className="mt-5 space-y-3 pb-6">
        <p className="ml-auto w-fit max-w-[85%] rounded-[1.25rem] rounded-br-md bg-surface-light px-4 py-3 text-sm text-ink">
          Why do we sort the bars before plotting?
        </p>
        <p className="w-fit max-w-[85%] rounded-[1.25rem] rounded-bl-md bg-primary px-4 py-3 text-sm text-white">
          <span className="mb-1 block text-xs font-semibold text-accent-soft">Teacher</span>
          Sorted bars are read in one pass. Try it on the lesson file.
        </p>
      </div>
    </Preview>
  );
}

function CertificateVisual() {
  return (
    <Preview note={{ shape: "petal", title: "Verified", text: "Anyone can check the code" }}>
      <div className="rounded-[0.875rem] border border-surface-grey px-5 pb-9 pt-6 text-center">
        <Shape name="star" className="mx-auto size-7! text-surface-dark" />
        <p className="mt-3 text-xs font-medium text-slate-500">Certificate of completion</p>
        <p className="mt-1.5 text-xl font-semibold text-heading">Public Speaking</p>
        <p className="mt-1 text-sm text-slate-600">Awarded to Alex Morgan</p>
        <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-pill bg-surface-light px-3 py-1.5 font-mono text-xs text-ink">
          <CheckCircle2 className="size-3.5" /> PU-7F3K-92QD
        </p>
      </div>
    </Preview>
  );
}

const features: { shape: ShapeName; title: string; text: string; Visual: React.ComponentType }[] = [
  { shape: "star", title: "Learn At Your Own Pace", text: "Lessons stay open to you. Stop any time and pick up exactly where you left off, on any device.", Visual: PaceVisual },
  { shape: "ring", title: "Taught By Practitioners", text: "Teachers work in the field they teach. Our team reviews every course before it is published.", Visual: TeacherVisual },
  { shape: "clover", title: "Ask The Teacher", text: "Stuck on a lesson? Post a question under it and get an answer from the instructor.", Visual: QuestionVisual },
  { shape: "petal", title: "Earn A Certificate", text: "Finish every lesson to claim a certificate with a code anyone can verify.", Visual: CertificateVisual },
];

/** All four features at once, as a grid of tiles with their previews: two wide, two narrow. */
function Features() {
  return (
    <section className="container-site pt-[6.25rem]">
      <SectionHead eyebrow="Features" title="Experience Learning That Fits Your Life" />
      <div className="grid gap-5 lg:grid-cols-3">
        {features.map(({ shape, title, text, Visual }, i) => {
          const wide = i === 0 || i === 3; // first of the top row, last of the bottom row
          return (
            <article
              key={title}
              className={`flex flex-col gap-8 rounded-xl p-6 sm:p-9 ${wide ? "bg-surface lg:col-span-2 lg:flex-row lg:items-center lg:gap-10" : "bg-surface-grey"}`}
            >
              <div className={wide ? "lg:w-[17rem] lg:shrink-0" : ""}>
                <Shape name={shape} className="text-surface-dark" />
                <h3 className="mt-5 text-card font-semibold">{title}</h3>
                <p className="mt-3 text-base text-slate-600">{text}</p>
              </div>
              <div className={`min-w-0 flex-1 ${wide ? "" : "mt-auto"}`}>
                <Visual />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- how it works (the dark panel) */

const steps = [
  { title: "Find a course", text: "Search by topic, or browse categories and levels until something fits." },
  { title: "Learn by doing", text: "Watch lessons, take quizzes and hand in assignments your teacher grades." },
  { title: "Track your progress", text: "See how far you have come and what is next, course by course." },
];

/** The heading and a way in on the left, the three steps down a dotted timeline on the right. */
function HowItWorks() {
  return (
    <section className="on-dark container-site pt-[6.25rem]">
      <div className="rounded-xl bg-surface-dark p-6 sm:p-[3.13rem]">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-20">
          <div className="flex flex-col items-start">
            <Eyebrow onDark>How it works</Eyebrow>
            <RevealTitle text="Start Learning In Three Steps" className="mt-5 text-white" />
            <p className="mt-6 max-w-md text-lead text-white/70">From your first search to a finished course, without getting lost on the way.</p>
            <Link href="/courses" className={`mt-8 ${button("inverse", "lg")}`}>
              Browse courses <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ol>
            {steps.map((s, i) => {
              const last = i === steps.length - 1;
              return (
                <li key={s.title} className="relative flex gap-5 pb-10 last:pb-0 sm:gap-7">
                  {!last && (
                    <span
                      aria-hidden
                      className="absolute bottom-2 left-6 top-14 w-1 -translate-x-1/2"
                      style={{ background: "radial-gradient(circle, rgb(255 255 255 / 0.45) 1.5px, #0000 2px) center top / 4px 10px repeat-y" }}
                    />
                  )}
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-base font-semibold tabular-nums text-on-accent" aria-hidden>
                    {i + 1}
                  </span>
                  <div className={`min-w-0 flex-1 pt-2 ${last ? "" : "border-b border-white/15 pb-10"}`}>
                    <h3 className="text-card font-semibold text-white">{s.title}</h3>
                    <p className="mt-2 max-w-md text-base text-white/70">{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- page */

export default function Home() {
  const cats = useApi<Category[]>("/categories");
  const courses = useApi<Course[]>("/courses?sort=popular&limit=8");
  const { me } = useMe();
  const learning = useApi<Learning[]>(me ? "/learning/me" : null);
  const enrollments = courses.data ? courses.data.reduce((n, c) => n + (c.enrollment_count ?? 0), 0) : null;

  return (
    <main>
      <Hero courses={courses.data} signedIn={!!me} resume={me ? nextUp(learning.data) : null} />
      <Benefits categories={cats.data ? cats.data.length : null} enrollments={enrollments} />

      <section className="container-site pt-[6.25rem]">
        <SectionHead
          eyebrow="Courses"
          title="Discover Popular Courses"
          action={<Link href="/courses" className={button("secondary", "lg")}>View All <ArrowRight className="size-4" aria-hidden /></Link>}
        />
        {cats.data && cats.data.length > 0 && (
          <nav aria-label="Categories" className="-mt-4 mb-8 flex flex-wrap gap-2">
            {cats.data.slice(0, 8).map((c) => (
              <Link
                key={c.id}
                href={`/courses?category=${c.id}`}
                className="rounded-pill bg-surface-light px-4 py-2 text-sm font-semibold text-muted transition-colors duration-200 hover:bg-surface-dark hover:text-white"
              >
                {c.name}
              </Link>
            ))}
          </nav>
        )}
        {courses.loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="rounded-xl bg-surface p-2">
                <Skeleton className="aspect-[16/10] rounded-[1.1rem] bg-surface-grey" />
                <div className="space-y-2 p-3"><Skeleton className="h-4 w-3/4 bg-surface-grey" /><Skeleton className="h-3 w-1/2 bg-surface-grey" /></div>
              </div>
            ))}
          </div>
        ) : courses.data && courses.data.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {courses.data.map((c) => <CourseCard key={c.id} course={c} href={`/courses/${c.id}`} />)}
          </div>
        ) : (
          <div className="rounded-xl bg-surface">
            <EmptyState icon={BookOpen} title="Courses are on their way" description="New courses appear here as soon as teachers publish them." />
          </div>
        )}
      </section>

      <Features />
      <HowItWorks />

      {/* Closing call to action */}
      <section className="container-site pt-[6.25rem]">
        <div className="relative overflow-hidden rounded-xl bg-surface px-6 py-16 text-center sm:px-[3.13rem] sm:py-24">
          <BigScribble className="-left-24 bottom-0 w-[36rem]" />
          <div className="relative mx-auto flex max-w-[40rem] flex-col items-center">
            <Shape name="xflower" className="text-surface-dark" />
            <h2 className="mt-6 text-display font-medium">
              Share What You <Circled>Know</Circled>
            </h2>
            <p className="mt-5 max-w-md text-lg text-slate-600">
              Build a course, publish it to learners, answer their questions and get paid for every enrollment.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <Link href={me ? "/teach" : "/login?mode=register"} className={button("primary", "lg")}>Start Teaching</Link>
              <Link href="/courses" className={button("secondary", "lg")}>Browse Courses</Link>
              <span className="pointer-events-none absolute -right-36 top-10 hidden rotate-[16.4deg] font-hand text-[1.5625rem] leading-none text-slate-600 md:block" aria-hidden>
                It&apos;s free to start!
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
