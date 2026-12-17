"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Award, BookOpen, CheckCircle2, MessagesSquare, PlayCircle, Search } from "lucide-react";
import CourseCard from "@/components/CourseCard";
import { ArrowDot, BigScribble, Circled, Eyebrow, RevealTitle, Shape, SHAPE_ORDER, ShapeName, ShapeRow } from "@/components/Decor";
import { Category, Course } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useMe } from "@/lib/auth";
import { button, EmptyState, Skeleton } from "@/components/ui";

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

function Hero({ courseCount, signedIn }: { courseCount: number | null; signedIn: boolean }) {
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

        {/* B: wide notched panel with a learning preview */}
        <div
          className="notch-y relative col-span-2 min-h-[250px] overflow-hidden rounded-xl bg-surface-dark p-6 sm:p-8 min-[992px]:order-last min-[992px]:col-span-3 min-[1125px]:order-none min-[1125px]:col-span-2 min-[1125px]:col-start-3 min-[1125px]:row-start-1"
          style={{ ["--at" as string]: "50%", ["--bite" as string]: "1.25rem" }}
          aria-hidden
        >
          <BigScribble className="-left-10 -top-6 w-[28rem] opacity-60" />
          <div className="relative flex h-full flex-col justify-center gap-4 sm:flex-row sm:items-center">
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
            <div className="hidden w-52 shrink-0 rounded-[1.25rem] bg-surface p-4 shadow-float-lg sm:block sm:translate-y-6 sm:rotate-2">
              <span className="grid size-10 place-items-center rounded-full bg-primary text-accent"><Award className="size-5" /></span>
              <p className="mt-3 text-sm font-semibold text-heading">Certificate earned</p>
              <p className="text-xs text-slate-500">Public speaking</p>
              <p className="mt-2 font-hand text-xl leading-none text-slate-600">Well done!</p>
            </div>
          </div>
        </div>

        {/* C: stat tile */}
        <div className="flex min-h-[200px] flex-col justify-between rounded-xl bg-surface p-5 sm:p-7 min-[1125px]:col-start-3 min-[1125px]:row-start-2">
          <ShapeRow active={1} count={3} className="gap-2" />
          <div>
            <p className="text-display font-medium leading-none">{courseCount == null ? "—" : courseCount}</p>
            <p className="mt-2 text-sm font-medium text-slate-600">{courseCount === 1 ? "Course" : "Courses"} to start today</p>
          </div>
        </div>

        {/* D: call to action */}
        <div className="flex min-h-[200px] flex-col justify-between rounded-xl bg-surface-grey p-5 sm:p-7 min-[1125px]:col-start-4 min-[1125px]:row-start-2">
          <p className="max-w-[12rem] text-base font-medium text-heading">
            {signedIn ? "Pick up where you left off." : "Free to join. Learn at your pace."}
          </p>
          {signedIn ? <StackedButton href="/profile/learning" top="My" bottom="Learning" /> : <StackedButton href="/login?mode=register" top="Get" bottom="Started" />}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- benefits and stats */

function StatItem({ shape, value, text, delay }: { shape: ShapeName; value: React.ReactNode; text: string; delay: number }) {
  return (
    <div className="fade-up max-w-[194px]" style={{ animationDelay: `${delay}s` }}>
      <Shape name={shape} className="text-surface-dark" />
      <p className="mt-5 text-display font-medium leading-none">{value}</p>
      <p className="mt-3 text-base text-slate-600">{text}</p>
    </div>
  );
}

function Benefits({ categories, enrollments }: { categories: number | null; enrollments: number | null }) {
  return (
    <section className="container-site pt-[3.75rem] md:pt-[6.25rem]">
      <div className="grid gap-10 px-0 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-[3.13rem]">
        <div>
          <Eyebrow>Benefits</Eyebrow>
          <p className="mt-6 text-lead font-medium text-heading">
            Lessons are yours to revisit any time. Every course is reviewed by our team before it reaches you, and every teacher answers questions.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 self-end sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
          <StatItem shape="star" value={categories ?? "—"} text="Subjects to explore" delay={0.3} />
          <StatItem shape="ring" value={enrollments == null ? "—" : enrollments.toLocaleString()} text="Enrollments in top courses" delay={0.4} />
          <StatItem shape="clover" value="24/7" text="Access to your lessons" delay={0.5} />
          <StatItem shape="petal" value="1:1" text="Questions to the teacher" delay={0.6} />
        </div>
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

/* ---------------------------------------------------------------- feature tabs */

const features: { shape: ShapeName; tab: string; title: string; text: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { shape: "star", tab: "Your pace", title: "Learn At Your Own Pace", text: "Lessons stay open to you. Stop any time and pick up exactly where you left off, on any device.", icon: PlayCircle },
  { shape: "ring", tab: "Practitioners", title: "Taught By Practitioners", text: "Teachers work in the field they teach. Our team reviews every course before it is published.", icon: BookOpen },
  { shape: "clover", tab: "Ask questions", title: "Ask The Teacher", text: "Stuck on a lesson? Post a question under it and get an answer from the instructor.", icon: MessagesSquare },
  { shape: "petal", tab: "Certificates", title: "Earn A Certificate", text: "Finish every lesson to claim a certificate with a code anyone can verify.", icon: Award },
];

function FeatureVisual({ index }: { index: number }) {
  const f = features[index];
  const Icon = f.icon;
  return (
    <div className="relative h-full min-h-[260px]" aria-hidden>
      <div key={index} className="fade-up absolute inset-x-0 top-0 mx-auto max-w-md rounded-[1.25rem] bg-white p-6 shadow-float-lg" style={{ animationDelay: "0s" }}>
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-primary text-accent"><Icon className="size-5" /></span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-heading">{f.title}</p>
            <p className="text-xs text-slate-500">Premier University</p>
          </div>
        </div>
        <div className="mt-5 space-y-2.5">
          {["Introduction", "Core ideas", "Practice", "Wrap-up"].map((t, i) => (
            <div key={t} className="flex items-center gap-3 rounded-full bg-surface-light px-4 py-2.5 text-sm">
              {i <= index ? <CheckCircle2 className="size-4 text-primary" /> : <span className="size-4 rounded-full border-2 border-slate-300" />}
              <span className={i <= index ? "font-medium text-ink" : "text-slate-500"}>{t}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-2 right-0 hidden w-44 rounded-[1.25rem] bg-surface-dark p-4 text-white shadow-float-md sm:block">
        <Shape name={f.shape} className="size-6 text-accent-soft" />
        <p className="mt-3 text-2xl font-medium">{Math.round(((index + 1) / features.length) * 100)}%</p>
        <p className="text-xs text-white/70">Course progress</p>
      </div>
    </div>
  );
}

function Features() {
  const [active, setActive] = useState(0);
  const f = features[active];
  return (
    <section className="container-site pt-[6.25rem]">
      <div className="md:px-[3.13rem]">
        <SectionHead eyebrow="Features" title="Experience Learning That Fits Your Life" />
        <div role="tablist" aria-label="Features" className="mb-5 flex flex-wrap gap-2">
          {features.map((x, i) => (
            <button
              key={x.tab}
              role="tab"
              id={`feature-tab-${i}`}
              aria-selected={i === active}
              aria-controls="feature-panel"
              onClick={() => setActive(i)}
              className="inline-flex items-center gap-2 rounded-pill bg-surface-light px-4 py-2 text-sm font-semibold leading-normal text-muted transition-colors duration-200 hover:bg-surface-dark hover:text-white aria-selected:bg-primary aria-selected:text-white"
            >
              <Shape name={x.shape} className="size-3" />
              {x.tab}
            </button>
          ))}
        </div>
      </div>
      <div
        id="feature-panel"
        role="tabpanel"
        aria-labelledby={`feature-tab-${active}`}
        className="notch-y grid items-center gap-10 rounded-xl bg-surface p-6 sm:p-[3.13rem] md:min-h-[min(52vh,514px)] md:grid-cols-[1.4fr_1fr]"
      >
        <FeatureVisual index={active} />
        <div className="max-w-[315px]">
          <ShapeRow active={active} />
          <h3 className="mt-6 text-card font-semibold">{f.title}</h3>
          <p className="mt-4 text-base text-slate-600">{f.text}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- how it works (the dark panel) */

const steps = [
  { title: "Find a course", text: "Search by topic, or browse categories and levels until something fits.", h: "md:min-h-[260px]" },
  { title: "Learn by doing", text: "Watch lessons, take quizzes and hand in assignments your teacher grades.", h: "md:min-h-[310px]" },
  { title: "Track your progress", text: "See how far you have come and what is next, course by course.", h: "md:min-h-[360px]" },
];

function HowItWorks() {
  return (
    <section className="on-dark container-site pt-[6.25rem]">
      <div className="relative overflow-hidden rounded-xl bg-surface-dark p-6 sm:p-[3.13rem]">
        <BigScribble className="-right-24 top-0 w-[40rem] opacity-60" />
        <div className="relative">
          <SectionHead eyebrow="How it works" title="Start Learning In Three Steps" onDark />
          <ol className="grid items-end gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className={`flex flex-col justify-between gap-10 rounded-xl bg-surface p-8 sm:p-11 ${s.h}`}>
                <Shape name={SHAPE_ORDER[i]} className="text-surface-dark" />
                <div>
                  <p className="text-sm font-medium text-slate-600">Step {i + 1}</p>
                  <h3 className="mt-2 text-card font-semibold">{s.title}</h3>
                  <p className="mt-3 text-base text-ink">{s.text}</p>
                </div>
              </li>
            ))}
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
  const enrollments = courses.data ? courses.data.reduce((n, c) => n + (c.enrollment_count ?? 0), 0) : null;

  return (
    <main>
      <Hero courseCount={courses.data ? courses.data.length : null} signedIn={!!me} />
      <Benefits categories={cats.data ? cats.data.length : null} enrollments={enrollments} />

      <section className="container-site pt-[6.25rem]">
        <div className="md:px-[3.13rem]">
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
        </div>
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
