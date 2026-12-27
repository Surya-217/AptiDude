type StatusMessageProps = {
  message?: string;
  type?: "error" | "success" | "info";
};

const styles = {
  error: {
    role: "alert" as const,
    className:
      "border-red-900/50 bg-red-950/30 text-[#F08A8A]",
  },
  success: {
    role: "status" as const,
    className:
      "border-[var(--success-muted)] bg-[var(--success-muted)]/40 text-[#8FD3BF]",
  },
  info: {
    role: "status" as const,
    className:
      "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]",
  },
};

export default function StatusMessage({
  message,
  type = "info",
}: StatusMessageProps) {
  if (!message) {
    return null;
  }

  const style = styles[type];

  return (
    <div
      role={style.role}
      aria-live={type === "error" ? "assertive" : "polite"}
      className={`rounded-xl border px-4 py-3 text-sm leading-6 ${style.className}`}
    >
      {message}
    </div>
  );
}