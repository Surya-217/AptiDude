type ProgressIndicatorProps = {
  value: number;
  max?: number;
  label: string;
  showValue?: boolean;
};

export default function ProgressIndicator({
  value,
  max = 100,
  label,
  showValue = true,
}: ProgressIndicatorProps) {
  const safeMax = max > 0 ? max : 100;
  const safeValue = Math.min(
    Math.max(value, 0),
    safeMax,
  );

  const percentage = Math.round(
    (safeValue / safeMax) * 100,
  );

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="text-sm text-[var(--text-secondary)]">
          {label}
        </span>

        {showValue && (
          <span className="text-sm font-medium text-[var(--text-primary)]">
            {percentage}%
          </span>
        )}
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={safeValue}
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]"
      >
        <div
          className="h-full rounded-full bg-[var(--burgundy)] transition-[width] duration-500"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}