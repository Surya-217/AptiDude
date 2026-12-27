"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Lightbulb,
  Send,
  Sparkles,
  Target,
  User,
  Zap,
} from "lucide-react";

type Message = {
  id: number;
  sender: "dudi" | "user";
  text: string;
};

const suggestions = [
  {
    icon: Lightbulb,
    title: "Explain a concept",
    prompt: "Explain percentage change simply",
  },
  {
    icon: Target,
    title: "Give me a hint",
    prompt: "Give me a hint for my current question",
  },
  {
    icon: CheckCircle2,
    title: "Explain my mistake",
    prompt: "Why was my answer wrong?",
  },
  {
    icon: Zap,
    title: "What should I study?",
    prompt: "What should I practice today?",
  },
];

const responses: Record<string, string> = {
  "Explain percentage change simply":
    "Percentage change tells you how much a value has changed compared with its original value. The formula is: (Change ÷ Original Value) × 100. For example, if ₹500 becomes ₹600, the increase is ₹100, so the percentage increase is 20%.",

  "Give me a hint for my current question":
    "Start by identifying the original value. Then calculate the difference between the original and new value. Don't calculate the final percentage until you have those two numbers.",

  "Why was my answer wrong?":
    "Let's break it down step by step. First identify what the question is asking. Then write down the original value before applying the percentage formula. A common mistake is using the new value as the denominator.",

  "What should I practice today?":
    "Based on the current learning path, I'd recommend strengthening Logical Reasoning and then doing a short Percentage practice session. Aim for accuracy first, then improve your speed.",
};

export default function MentorPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "dudi",
      text: "Hey! I'm Dudi 👋. I'm here to help you understand aptitude concepts, learn from mistakes, and figure out what to practice next.",
    },
  ]);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const sendMessage = (text?: string) => {
    const message = (text ?? input).trim();

    if (!message || isTyping) return;

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: message,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setShowSuggestions(false);
    setIsTyping(true);

    window.setTimeout(() => {
      const matchedResponse =
        responses[message] ??
        "I can help you with aptitude concepts, formulas, question-solving strategies, mistakes, and what to practice next. Try asking me about a specific topic or question.";

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          sender: "dudi",
          text: matchedResponse,
        },
      ]);

      setIsTyping(false);
    }, 700);
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col">
        {/* Header */}
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-[var(--border)] px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-xl"
            aria-label="AptiDude dashboard"
          >
            <div
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brass)] font-black text-[var(--background)]"
            >
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-[var(--text-secondary)]">Dude</span>
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            <span>Dashboard</span>
          </Link>
        </header>

        {/* Main */}
        <div className="grid min-h-0 flex-1 lg:grid-cols-[280px_1fr]">
          {/* Mentor Sidebar */}
          <aside
            aria-label="Dudi mentor tools"
            className="hidden border-r border-[var(--border)] p-6 lg:block"
          >
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--burgundy)] text-[var(--text-primary)]"
              >
                <Brain aria-hidden="true" size={22} />
              </div>

              <div>
                <p className="font-bold">Dudi</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Your AI aptitude mentor
                </p>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex items-center gap-2">
                <Sparkles aria-hidden="true" size={15} />
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                  Mentor focus
                </p>
              </div>

              <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">
                Learn concepts, understand mistakes, improve problem-solving,
                and prepare smarter.
              </p>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                Quick actions
              </p>

              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    sendMessage("Explain percentage change simply")
                  }
                  disabled={isTyping}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Lightbulb aria-hidden="true" size={16} />
                  <span>Explain a concept</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    sendMessage("Give me a hint for my current question")
                  }
                  disabled={isTyping}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Target aria-hidden="true" size={16} />
                  <span>Give me a hint</span>
                </button>

                <button
                  type="button"
                  onClick={() => sendMessage("Why was my answer wrong?")}
                  disabled={isTyping}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 aria-hidden="true" size={16} />
                  <span>Explain my mistake</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Chat */}
          <section
            aria-labelledby="mentor-heading"
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* Chat Header */}
            <div className="border-b border-[var(--border)] px-6 py-5">
              <div className="flex items-center gap-3 lg:hidden">
                <div
                  aria-hidden="true"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--burgundy)] text-[var(--text-primary)]"
                >
                  <Brain aria-hidden="true" size={18} />
                </div>

                <div>
                  <p className="font-bold">Dudi</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    AI aptitude mentor
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  AI Mentor
                </p>

                <h1 id="mentor-heading" className="mt-1 text-xl font-bold">
                  Ask Dudi anything about aptitude.
                </h1>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto px-6 py-8"
              role="log"
              aria-label="Conversation with Dudi"
              aria-live="polite"
              aria-relevant="additions"
              aria-atomic="false"
            >
              <div className="mx-auto max-w-3xl space-y-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${
                      message.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    {message.sender === "dudi" && (
                      <div
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--burgundy)] text-[var(--text-primary)]"
                      >
                        <Brain aria-hidden="true" size={16} />
                      </div>
                    )}

                    <div
                      aria-label={`${message.sender === "dudi" ? "Dudi" : "You"}: ${message.text}`}
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        message.sender === "user"
                          ? "bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      <p className="text-sm leading-6">{message.text}</p>
                    </div>

                    {message.sender === "user" && (
                      <div
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                      >
                        <User aria-hidden="true" size={16} />
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-3" role="status">
                    <div
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--burgundy)] text-[var(--text-primary)]"
                    >
                      <Brain aria-hidden="true" size={16} />
                    </div>

                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-3">
                      <span className="sr-only">Dudi is thinking.</span>
                      <div aria-hidden="true" className="flex gap-1">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--text-muted)]" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--text-muted)] [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--text-muted)] [animation-delay:300ms]" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {showSuggestions && (
                  <div className="pt-4">
                    <p className="mb-3 text-xs text-[var(--text-muted)]">
                      Try asking Dudi
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {suggestions.map((suggestion) => {
                        const Icon = suggestion.icon;

                        return (
                          <button
                            key={suggestion.title}
                            type="button"
                            onClick={() => sendMessage(suggestion.prompt)}
                            disabled={isTyping}
                            aria-label={`${suggestion.title}: ${suggestion.prompt}`}
                            className="group flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <div
                              aria-hidden="true"
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--burgundy-deep)] text-[var(--brass)]"
                            >
                              <Icon aria-hidden="true" size={16} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold">
                                {suggestion.title}
                              </p>

                              <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                                {suggestion.prompt}
                              </p>
                            </div>

                            <ArrowRight
                              aria-hidden="true"
                              size={15}
                              className="ml-auto mt-1 text-[var(--text-muted)] transition group-hover:translate-x-1 group-hover:text-[var(--text-secondary)]"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Input */}
            <div className="border-t border-[var(--border)] px-6 py-5">
              <div className="mx-auto max-w-3xl">
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    sendMessage();
                  }}
                  aria-label="Ask Dudi a question"
                >
                  <label htmlFor="mentor-message" className="sr-only">
                    Message Dudi
                  </label>

                  <div className="flex items-end gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 focus-within:border-[var(--brass)]">
                    <textarea
                      id="mentor-message"
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          sendMessage();
                        }
                      }}
                      rows={1}
                      placeholder="Ask Dudi about aptitude..."
                      aria-describedby="mentor-composer-help"
                      disabled={isTyping}
                      className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-60"
                    />

                    <button
                      type="submit"
                      disabled={!input.trim() || isTyping}
                      aria-label={isTyping ? "Dudi is thinking" : "Send message to Dudi"}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--burgundy)] text-[var(--text-primary)] transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Send aria-hidden="true" size={17} />
                    </button>
                  </div>

                  <p
                    id="mentor-composer-help"
                    className="mt-2 text-center text-[11px] text-[var(--text-muted)]"
                  >
                    Press Enter to send. Use Shift + Enter for a new line.
                    Dudi is currently running in demo mode.
                  </p>
                </form>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
