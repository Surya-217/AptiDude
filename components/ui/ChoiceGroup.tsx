import { useId } from "react";

type ChoiceOption = {
  value: string;
  label: string;
  description?: string;
};

type ChoiceGroupProps = {
  label: string;
  name: string;
  options: ChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  description?: string;
  required?: boolean;
};

export default function ChoiceGroup({
  label,
  name,
  options,
  value,
  onChange,
  disabled = false,
  error,
  description,
  required = false,
}: ChoiceGroupProps) {
  const id = useId();

  const descriptionId = description
    ? `${id}-description`
    : undefined;

  const errorId = error ? `${id}-error` : undefined;

  const describedBy = [
    descriptionId,
    errorId,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <fieldset
      className="w-full"
      disabled={disabled}
      aria-describedby={describedBy}
    >
      <legend className="text-sm font-semibold text-[var(--text-primary)]">
        {label}
        {required && (
          <span
            aria-hidden="true"
            className="ml-1 text-[var(--brass)]"
          >
            *
          </span>
        )}
      </legend>

      {description && (
        <p
          id={descriptionId}
          className="mt-2 text-sm leading-6 text-[var(--text-secondary)]"
        >
          {description}
        </p>
      )}

      <div className="mt-4 grid gap-3">
        {options.map((option, index) => {
          const inputId = `${id}-${index}`;
          const selected = value === option.value;

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={`
                group relative flex cursor-pointer items-center gap-4
                rounded-2xl border p-5
                transition
                ${
                  selected
                    ? "border-[var(--burgundy)] bg-[var(--burgundy)]/10"
                    : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
                }
                ${
                  disabled
                    ? "cursor-not-allowed opacity-50"
                    : ""
                }
              `}
            >
            <input
            id={inputId}
            name={name}
            type="radio"
            value={option.value}
            checked={selected}
            onChange={() => onChange(option.value)}
            required={required}
            disabled={disabled}
            className="peer sr-only"
            />

              <span
                aria-hidden="true"
                className={`
                  flex h-5 w-5 shrink-0 items-center justify-center
                  rounded-full border
                  transition
                  ${
                    selected
                      ? "border-[var(--brass)]"
                      : "border-[var(--border-strong)]"
                  }
                `}
              >
                <span
                  className={`
                    h-2.5 w-2.5 rounded-full
                    transition
                    ${
                      selected
                        ? "bg-[var(--brass)]"
                        : "bg-transparent"
                    }
                  `}
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  {option.label}
                </span>

                {option.description && (
                  <span className="mt-1 block text-sm leading-6 text-[var(--text-secondary)]">
                    {option.description}
                  </span>
                )}
              </span>

              <span
                aria-hidden="true"
                className={`
                  pointer-events-none absolute inset-0 rounded-2xl
                  opacity-0 ring-2 ring-[var(--brass)] ring-offset-2
                  ring-offset-[var(--background)]
                  transition
                  peer-focus-visible:opacity-100
                `}
              />
            </label>
          );
        })}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-3 text-sm font-medium text-[#F08A8A]"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}