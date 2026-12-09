import Link from "next/link";
import { listAllCourses } from "@/lib/registry/courseRegistry";
import {
  listAllProjectPaths,
  listProjectsForTheme,
} from "@/lib/registry/projectRegistry";
import { ScrollReveal } from "@/components/ScrollReveal";
import { EyebrowHeading } from "@/components/EyebrowHeading";
import { AchievementBadge } from "@/components/AchievementBadge";
import { StatStrip } from "@/components/StatStrip";
import { FeatureRow } from "@/components/FeatureRow";
import { FaqAccordion } from "@/components/FaqAccordion";
import { QuicksortPlayer } from "./courses/[course]/[theme]/[slug]/QuicksortPlayer";
import {
  COURSE_GLYPH,
  COURSE_TONE,
  teaser,
} from "@/lib/courseStyle";

export default function Home() {
  const courses = listAllCourses();
  const totalThemes = courses.reduce((n, c) => n + c.themes.length, 0);
  const totalProjects = listAllProjectPaths().length;

  return (
    <main className="text-white">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 pb-12 pt-8 sm:pb-16 sm:pt-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
            <div>
              <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Four years of coursework.
                <br />
                <span className="bg-gradient-to-r from-blue-300 via-violet-300 to-pink-300 bg-clip-text text-transparent">
                  Brought to life.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-white/70 sm:text-lg">
                Play with engineering and computer-science projects from my undergraduate
                courses, then explore the original lab code.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="#courses"
                  className="pressable inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Browse courses
                  <span aria-hidden>→</span>
                </Link>
                <a
                  href="https://github.com/Akosah285/technical-projects-portfolio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
                >
                  View source
                </a>
              </div>
            </div>

            <div className="min-w-0">
              <QuicksortPlayer compact />
              <Link
                href="/courses/intro-to-programming/recursion-and-algorithms/quicksort/"
                className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-blue-300 hover:text-blue-200"
              >
                Explore the full project and original source <span aria-hidden className="ml-1">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STAT STRIP */}
      <section className="mx-auto max-w-6xl px-6 pb-8">
        <ScrollReveal>
          <StatStrip
            stats={[
              { value: `${courses.length}`, label: "Courses" },
              { value: `${totalThemes}`, label: "Themes" },
              { value: `${totalProjects}`, label: "Interactive projects" },
              { value: "600+", label: "Tests passing" },
            ]}
          />
        </ScrollReveal>
      </section>

      {/* COURSE SHOWCASE */}
      <section id="courses" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-12 sm:py-16">
        <ScrollReveal>
          <EyebrowHeading eyebrow="The Catalogue">
            {courses.length} courses,
            <br />
            <span className="text-white/60">told as interactive stories.</span>
          </EyebrowHeading>
          <p className="mt-4 max-w-2xl text-pretty text-lg text-white/60">
            Each course is grouped into themes; each theme holds one or more
            playable projects with the original source attached.
          </p>
        </ScrollReveal>

        <div className="mt-16 space-y-24">
          {courses.map((course, i) => {
            const projectsInCourse = course.themes.reduce(
              (n, t) => n + listProjectsForTheme(course.slug, t.slug).length,
              0,
            );
            return (
              <ScrollReveal key={course.slug} delay={i * 50}>
                <FeatureRow
                  reverse={i % 2 === 1}
                  eyebrow={course.subtitle}
                  title={
                    <Link
                      href={`/courses/${course.slug}/`}
                      className="hover:text-blue-300"
                    >
                      {course.title}
                    </Link>
                  }
                  description={
                    <>
                      <p className="text-white/70">
                        {teaser(course.description, 180)}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <AchievementBadge
                          tone={COURSE_TONE[course.slug] ?? "blue"}
                          label="Themes"
                          value={`${course.themes.length}`}
                        />
                        <AchievementBadge
                          tone={COURSE_TONE[course.slug] ?? "blue"}
                          label="Projects"
                          value={`${projectsInCourse}`}
                        />
                      </div>
                      <Link
                        href={`/courses/${course.slug}/`}
                        className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-blue-300 hover:text-blue-200"
                      >
                        Open the course
                        <span aria-hidden>→</span>
                      </Link>
                    </>
                  }
                  visual={
                    <CourseVisual
                      glyph={COURSE_GLYPH[course.slug] ?? "•"}
                      tone={COURSE_TONE[course.slug] ?? "blue"}
                      themes={course.themes.map((t) => ({
                        title: t.title,
                        slug: t.slug,
                        course: course.slug,
                        count: listProjectsForTheme(course.slug, t.slug).length,
                      }))}
                    />
                  }
                />
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* WHAT YOU'LL FIND */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <ScrollReveal>
          <EyebrowHeading eyebrow="What you'll find" align="center">
            Every project, three ways.
          </EyebrowHeading>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-center text-lg text-white/60">
            A consistent format so you can dive straight into the part that
            interests you.
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {WHAT_YOULL_FIND.map((card, i) => (
            <ScrollReveal key={card.title} delay={i * 80}>
              <div className="h-full rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.01] p-6 backdrop-blur">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-xl">
                  {card.icon}
                </div>
                <h3 className="mt-4 text-balance text-lg font-semibold text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-pretty text-sm leading-relaxed text-white/60">
                  {card.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 py-20">
        <ScrollReveal>
          <EyebrowHeading eyebrow="FAQ" align="center">
            Curiosity, answered.
          </EyebrowHeading>
        </ScrollReveal>
        <ScrollReveal>
          <div className="mt-12">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </ScrollReveal>
      </section>

      {/* CLOSING CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <ScrollReveal>
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-blue-500/20 via-violet-500/15 to-pink-500/15 px-8 py-16 text-center backdrop-blur">
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Pick a project, hit Play.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-pretty text-base text-white/70 sm:text-lg">
              {totalProjects} interactive demos waiting to be poked, prodded, and
              read in detail.
            </p>
            <Link
              href="#courses"
              className="pressable mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg hover:shadow-xl"
            >
              Start exploring
              <span aria-hidden>→</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </main>
  );
}

/* ----------------------------- visuals -------------------------------- */

function CourseVisual({
  glyph,
  tone,
  themes,
}: {
  glyph: string;
  tone: "blue" | "emerald" | "pink" | "amber";
  themes: Array<{ title: string; slug: string; course: string; count: number }>;
}) {
  const ringColor = {
    blue: "from-blue-500/30 to-indigo-500/20",
    emerald: "from-emerald-500/30 to-teal-500/20",
    pink: "from-pink-500/30 to-rose-500/20",
    amber: "from-amber-500/30 to-orange-500/20",
  }[tone];

  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-white/[0.01] p-6 backdrop-blur">
      <div className="flex items-center gap-3">
        <div
          className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${ringColor} text-2xl font-semibold text-white`}
        >
          {glyph}
        </div>
        <div className="text-xs uppercase tracking-[0.2em] text-white/50">
          Themes
        </div>
      </div>
      <ul className="mt-5 space-y-2">
        {themes.map((t) => (
          <li key={t.slug}>
            <Link
              href={`/courses/${t.course}/${t.slug}/`}
              className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-sm transition-[background-color,border-color] duration-150 ease-out hover:border-white/15 hover:bg-white/[0.05]"
            >
              <span className="text-white/85 group-hover:text-white">
                {t.title}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] tabular-nums text-white/60">
                {t.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const WHAT_YOULL_FIND = [
  {
    icon: "▶",
    title: "Live, in-browser demo",
    desc: "Drag a slider, click a button, hit play. Each project is fully interactive — no install required, mobile and desktop alike.",
  },
  {
    icon: "{ }",
    title: "Original source",
    desc: "Every page links the original lab submission — Python, C, C++, Arduino, VHDL — exactly as written for the course.",
  },
  {
    icon: "✓",
    title: "TDD-tested rewrite",
    desc: "The TypeScript implementations are covered by 600+ vitest tests. The maths is verified to match the lab firmware where applicable.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Are these the original projects?",
    a: (
      <>
        The <em>logic</em> and <em>maths</em> are faithful re-implementations.
        The original lab code (Python, C, Arduino, VHDL) is linked on every
        project page, but the playable version is hand-rewritten in TypeScript
        so it can run in the browser, has tests, and uses modern UI patterns.
      </>
    ),
  },
  {
    q: "Why TypeScript and not the original languages?",
    a: (
      <>
        Browser-native, easy to share, and lets the project pages double as a
        living portfolio of front-end work. For VHDL labs the digital-logic is
        modelled in TS; for Arduino labs the plant + control loop is simulated
        with the same gains and sample periods used in the firmware.
      </>
    ),
  },
  {
    q: "Can I see the test suite?",
    a: (
      <>
        Yes — every interactive module has a sibling{" "}
        <code className="rounded bg-white/10 px-1 py-0.5 text-xs">
          *.test.ts
        </code>{" "}
        in the same folder, all green via{" "}
        <code className="rounded bg-white/10 px-1 py-0.5 text-xs">vitest</code>.
        The whole repo is open source on GitHub.
      </>
    ),
  },
  {
    q: "How do I navigate?",
    a: (
      <>
        Pick a course → pick a theme → pick a project. Each project page has
        the demo, the original source link, and where applicable a list of
        related lab files.
      </>
    ),
  },
];
