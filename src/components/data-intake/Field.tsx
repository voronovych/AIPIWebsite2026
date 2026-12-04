import type { ReactNode } from "react";

export const inputClassName =
  "w-full border border-[#d1d5db] bg-white px-4 py-3 text-sm text-[#0c1425] placeholder-[#9ca3af] focus:border-[#1d4ed8] focus:ring-1 focus:ring-[#1d4ed8] focus:outline-none transition-colors aria-[invalid=true]:border-[#b91c1c]";
export const textareaClassName = `${inputClassName} resize-y`;
export const labelClassName = "block text-sm font-medium text-[#374151]";
export const hintClassName = "mt-1 text-xs text-[#6b7280]";
export const errorClassName = "mt-2 text-sm text-[#b91c1c]";

const chipClassName =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d1d5db] bg-white px-3 py-1.5 text-sm text-[#374151] transition-colors hover:border-[#9ca3af] has-[:checked]:border-[#1d4ed8] has-[:checked]:bg-[#eff6ff] has-[:checked]:text-[#1d4ed8] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#1d4ed8] has-[:focus-visible]:ring-offset-1";

/** Props that tie an input to its error message for assistive technology. */
export function errorProps(id: string, error: string | undefined) {
  return error
    ? { "aria-invalid": true as const, "aria-describedby": `${id}-err` }
    : {};
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={`${id}-err`} className={errorClassName}>
      {message}
    </p>
  ) : null;
}

function LabelText({ label, required }: { label: string; required?: boolean }) {
  return (
    <>
      {label}
      {required && (
        <span className="text-[#b91c1c]">
          <span aria-hidden="true"> *</span>
          <span className="sr-only"> (required)</span>
        </span>
      )}
    </>
  );
}

export function Field({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        <LabelText label={label} required={required} />
      </label>
      {hint && <p className={hintClassName}>{hint}</p>}
      <div className="mt-2">{children}</div>
      <FieldError id={id} message={error} />
    </div>
  );
}

/**
 * A question answered by ticking chips, as on the PDF. Single-answer
 * questions use radios; "tick all that apply" ones use checkboxes. Each
 * input's id is `${id}-${index}`, so validation can focus the first one.
 */
export function ChoiceGroup<V extends string | string[]>({
  id,
  label,
  hint,
  options,
  value,
  onChange,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  options: readonly string[];
  /** A string for single-answer questions, a list for tick-all-that-apply. */
  value: V;
  onChange: (value: V) => void;
  error?: string;
  /** Extra content after the chips, such as a notes box. */
  children?: ReactNode;
}) {
  const multiple = Array.isArray(value);

  function toggle(option: string, checked: boolean) {
    if (Array.isArray(value)) {
      // Keep ticked options in the order they're listed, not clicked.
      const ticked = new Set(checked ? [...value, option] : value.filter((item) => item !== option));
      onChange(options.filter((item) => ticked.has(item)) as V);
    } else {
      onChange(option as V);
    }
  }

  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined}>
      <legend className={labelClassName}>{label}</legend>
      {hint && <p className={hintClassName}>{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option, index) => (
          <label key={option} className={chipClassName}>
            <input
              id={`${id}-${index}`}
              type={multiple ? "checkbox" : "radio"}
              name={id}
              value={option}
              checked={multiple ? value.includes(option) : value === option}
              onChange={(event) => toggle(option, event.target.checked)}
              className="h-3.5 w-3.5 shrink-0 accent-[#1d4ed8]"
            />
            {option}
          </label>
        ))}
      </div>
      {children}
      <FieldError id={id} message={error} />
    </fieldset>
  );
}
