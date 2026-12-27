"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Building2,
  CheckCircle2,
  Clock3,
  Search,
  Target,
  Trophy,
} from "lucide-react";

const companies = [
  {
    name: "TCS",
    role: "IT Services",
    difficulty: "Beginner Friendly",
    progress: 38,
    questions: 120,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"],
  },
  {
    name: "Infosys",
    role: "IT Services",
    difficulty: "Moderate",
    progress: 24,
    questions: 100,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Data Interpretation"],
  },
  {
    name: "Wipro",
    role: "IT Services",
    difficulty: "Moderate",
    progress: 12,
    questions: 90,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"],
  },
  {
    name: "Accenture",
    role: "Technology & Consulting",
    difficulty: "Moderate",
    progress: 0,
    questions: 110,
    topics: ["Numerical Ability", "Analytical Reasoning", "English"],
  },
  {
    name: "Cognizant",
    role: "IT Services",
    difficulty: "Moderate",
    progress: 0,
    questions: 95,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"],
  },
  {
    name: "Capgemini",
    role: "Technology Services",
    difficulty: "Moderate",
    progress: 0,
    questions: 85,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "English"],
  },
];

const popularTopics = [
  {
    name: "Quantitative Aptitude",
    questions: 340,
  },
  {
    name: "Logical Reasoning",
    questions: 280,
  },
  {
    name: "Verbal Ability",
    questions: 220,
  },
  {
    name: "Data Interpretation",
    questions: 160,
  },
];

export default function CompaniesPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto min-h-screen max-w-7xl px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-zinc-500">Dude</span>
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="text-sm text-zinc-600 transition hover:text-white"
          >
            Dashboard
          </Link>
        </header>

        {/* Hero */}
        <section className="py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
            MNC Preparation
          </p>

          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
            Prepare for the companies you want.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-500">
            Practice aptitude topics with company-focused preparation
            paths and track how ready you are for each target.
          </p>

          {/* Search */}
          <div className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3">
            <Search
              size={18}
              className="text-zinc-600"
            />

            <input
              type="text"
              placeholder="Search companies..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-700"
            />
          </div>
        </section>

        {/* Readiness */}
        <section className="grid gap-4 md:grid-cols-3">

          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
              <Trophy size={18} />
            </div>

            <p className="mt-5 text-xs text-zinc-600">
              Overall readiness
            </p>

            <p className="mt-2 text-3xl font-black">
              62%
            </p>

            <div className="mt-4 h-1.5 rounded-full bg-zinc-900">
              <div className="h-full w-[62%] rounded-full bg-white" />
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
              <Building2 size={18} />
            </div>

            <p className="mt-5 text-xs text-zinc-600">
              Target companies
            </p>

            <p className="mt-2 text-3xl font-black">
              3
            </p>

            <p className="mt-2 text-xs text-zinc-700">
              TCS, Infosys, Wipro
            </p>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
              <Target size={18} />
            </div>

            <p className="mt-5 text-xs text-zinc-600">
              Questions solved
            </p>

            <p className="mt-2 text-3xl font-black">
              128
            </p>

            <p className="mt-2 text-xs text-zinc-700">
              Across company preparation
            </p>
          </div>

        </section>

        {/* Company List */}
        <section className="mt-10">

          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Company Paths
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Choose your target
              </h2>
            </div>

            <span className="text-sm text-zinc-700">
              {companies.length} companies
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">

            {companies.map((company) => (
              <div
                key={company.name}
                className="group rounded-3xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-700"
              >

                {/* Company heading */}
                <div className="flex items-start justify-between">

                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900">
                      <Building2 size={19} />
                    </div>

                    <div>
                      <h3 className="font-bold">
                        {company.name}
                      </h3>

                      <p className="mt-1 text-xs text-zinc-600">
                        {company.role}
                      </p>
                    </div>
                  </div>

                  {company.progress > 0 && (
                    <CheckCircle2
                      size={17}
                      className="text-zinc-600"
                    />
                  )}

                </div>

                {/* Difficulty */}
                <div className="mt-6 flex items-center gap-4 text-xs text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <BarChart3 size={14} />
                    {company.difficulty}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Target size={14} />
                    {company.questions} questions
                  </span>
                </div>

                {/* Topics */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {company.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-lg border border-zinc-900 bg-zinc-900/50 px-2.5 py-1.5 text-[11px] text-zinc-600"
                    >
                      {topic}
                    </span>
                  ))}
                </div>

                {/* Progress */}
                <div className="mt-6">

                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-600">
                      Preparation
                    </span>

                    <span className="text-zinc-500">
                      {company.progress}%
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 rounded-full bg-zinc-900">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{
                        width: `${company.progress}%`,
                      }}
                    />
                  </div>

                </div>

                {/* CTA */}
                <button
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
                >
                  Prepare for {company.name}
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>

              </div>
            ))}

          </div>
        </section>

        {/* Popular Topics */}
        <section className="mt-10">

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
              Practice by Topic
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Popular aptitude areas
            </h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {popularTopics.map((topic) => (
              <Link
                key={topic.name}
                href="/practice"
                className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-5 transition hover:border-zinc-700"
              >

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
                  <Brain size={18} />
                </div>

                <h3 className="mt-5 font-semibold">
                  {topic.name}
                </h3>

                <p className="mt-2 text-xs text-zinc-600">
                  {topic.questions} practice questions
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs text-zinc-500">
                  Practice
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>

              </Link>
            ))}

          </div>
        </section>

        {/* Preparation Tip */}
        <section className="mt-10 rounded-3xl border border-zinc-800 bg-zinc-950 p-7">

          <div className="flex items-start gap-4">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900">
              <Clock3 size={18} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Preparation Strategy
              </p>

              <h2 className="mt-2 text-xl font-bold">
                don&apos;t prepare for every company the same way.
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-500">
                Build your fundamentals first, identify the topics
                that matter for your target company, and then
                practice under increasing difficulty.
              </p>
            </div>

          </div>

        </section>

      </div>
    </main>
  );
}