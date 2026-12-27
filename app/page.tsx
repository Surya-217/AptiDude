"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  ChartNoAxesCombined,
  Target,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Learn Smarter",
    description:
      "Understand concepts, formulas, shortcuts, and examples.",
  },
  {
    icon: Target,
    title: "Train Your Skills",
    description:
      "Reinforce concepts through focused interactive challenges.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Know Your Weakness",
    description:
      "Track accuracy, speed, consistency, and topic mastery.",
  },
  {
    icon: Trophy,
    title: "Get Placement Ready",
    description:
      "Prepare with company-focused practice and mock tests.",
  },
];

const learningLoop = [
  "Learn",
  "Train",
  "Practice",
  "Analyze",
  "Improve",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      {/* Navbar */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white font-black text-black">
            A
          </div>

          <span className="text-xl font-bold tracking-tight">
            Apti<span className="text-zinc-400">Dude</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
          <a
            href="#features"
            className="transition hover:text-white"
          >
            Features
          </a>

          <a
            href="#how-it-works"
            className="transition hover:text-white"
          >
            How it works
          </a>
        </div>

        {/* Sign In */}
        <Link
          href="/login"
          className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-medium transition hover:border-zinc-500 hover:bg-zinc-900"
        >
          Sign In
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute left-1/2 top-20 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-white/[0.04] blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-6 pb-24 pt-20 text-center lg:pt-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Badge */}
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-4 py-2 text-sm text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Your Personal Placement Mentor
            </div>

            {/* Heading */}
            <h1 className="mx-auto max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
              Prepare smarter.
              <br />
              <span className="text-zinc-500">
                Crack placements.
              </span>
            </h1>

            {/* Description */}
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-zinc-400">
              Learn aptitude concepts, train your skills, practice
              real questions, understand your weaknesses, and build
              your path toward placement readiness.
            </p>

            {/* Hero Buttons */}
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/assessment"
                className="group flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-black transition hover:bg-zinc-200"
              >
                Get Started

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/dashboard"
                className="rounded-xl border border-zinc-700 px-6 py-3.5 font-semibold text-zinc-200 transition hover:bg-zinc-900"
              >
                Explore AptiDude
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Learning Loop */}
      <section
        id="how-it-works"
        className="border-y border-zinc-900 bg-zinc-950/70"
      >
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
              The AptiDude Learning Loop
            </p>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              From learning to placement readiness.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-5">
            {learningLoop.map((item, index) => (
              <motion.div
                key={item}
                initial={{
                  opacity: 0,
                  y: 15,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: index * 0.08,
                }}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 text-center transition hover:border-zinc-600"
              >
                <div className="mb-4 text-xs font-bold text-zinc-600">
                  0{index + 1}
                </div>

                <h3 className="text-lg font-bold">
                  {item}
                </h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="mx-auto max-w-7xl px-6 py-24 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
            Everything in one place
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Your preparation has a direction.
          </h2>

          <p className="mt-4 leading-7 text-zinc-400">
            AptiDude is designed as a guided preparation ecosystem
            rather than just another question bank.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{
                  opacity: 0,
                  y: 20,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: index * 0.08,
                }}
                className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:-translate-y-1 hover:border-zinc-600"
              >
                <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900">
                  <Icon size={21} />
                </div>

                <h3 className="font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-zinc-500">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Product Flow */}
      <section className="border-y border-zinc-900 bg-zinc-950/50">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
              One preparation system
            </p>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Learn. Practice. Improve.
            </h2>

            <p className="mt-4 leading-7 text-zinc-500">
              AptiDude brings learning, practice, company preparation,
              analytics, and AI mentoring into one continuous journey.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-4">
            {/* Assessment */}
            <Link
              href="/assessment"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                01
              </p>

              <h3 className="mt-5 font-bold">
                Assessment
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Discover your current aptitude level.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>

            {/* Practice */}
            <Link
              href="/practice"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                02
              </p>

              <h3 className="mt-5 font-bold">
                Practice
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Solve questions and improve your accuracy.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>

            {/* Companies */}
            <Link
              href="/companies"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                03
              </p>

              <h3 className="mt-5 font-bold">
                MNC Preparation
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Prepare for company-focused aptitude rounds.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>

            {/* Mentor */}
            <Link
              href="/mentor"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                04
              </p>

              <h3 className="mt-5 font-bold">
                Ask Dudi
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Get help from your personal AI aptitude mentor.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-5xl rounded-3xl border border-zinc-800 bg-zinc-950 px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-black">
            <Brain size={22} />
          </div>

          <h2 className="mt-6 text-3xl font-bold sm:text-4xl">
            Stop wondering what to practice next.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-zinc-500">
            Start building a preparation path that understands
            your progress.
          </p>

          <Link
            href="/assessment"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-black transition hover:bg-zinc-200"
          >
            Start Your Journey

            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 px-6 py-8 text-center text-sm text-zinc-600">
        © 2026 AptiDude. Your Personal Placement Mentor.
      </footer>
    </main>
  );
}