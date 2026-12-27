import type { ReactNode } from "react";

type FormFieldProps = {
  id: string;
  label: string;
  children: (fieldProps: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid": boolean;
    required?: boolean;
  }) => ReactNode;
  description?: string;
  error?: string;
  required?: boolean;
};

export default function FormField({
  id,
  label,
  children,
  description,
  error,
  required = false,
}: FormFieldProps) {
  const descriptionId = description
    ? `${id}-description`
    : undefined;

  const errorId = error
    ? `${id}-error`
    : undefined;

  const describedBy = [
    descriptionId,
    errorId,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[var(--text-primary)]"
      >
        {label}

        {required && (
          <span
            aria-hidden="true"
            className="ml-1 text-[var(--brass)]"
          >
            *
          </span>
        )}
      </label>

      {description && (
        <p
          id={descriptionId}
          className="text-sm leading-6 text-[var(--text-secondary)]"
        >
          {description}
        </p>
      )}

      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": Boolean(error),
        ...(required ? { required: true } : {}),
      })}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-sm font-medium text-[#F08A8A]"
        >
          {error}
        </p>
      )}
    </div>
  );
}