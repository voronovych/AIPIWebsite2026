"use client";

import { flushSync } from "react-dom";

import {
  type FieldError as IntakeFieldError,
  type IntakeSystem,
  MAX_SYSTEMS,
  SYSTEM_EXAMPLES,
  SYSTEM_MAX_LENGTH,
  SYSTEM_PROMPTS,
  SYSTEM_SUGGESTIONS,
  emptySystem,
} from "@/utils/dataIntake";

import { FieldError, errorClassName, hintClassName, inputClassName, labelClassName, textareaClassName } from "./Field";

const SUGGESTIONS_ID = "di-system-suggestions";

const linkButtonClassName =
  "text-sm font-medium text-[#1d4ed8] hover:text-[#1e40af] hover:underline";

/** Id of one input in a system card; validation errors focus these. */
export function systemInputId(index: number, key: keyof IntakeSystem): string {
  return `di-system-${index}-${key}`;
}

function SystemCard({
  system,
  index,
  onChange,
  onRemove,
  error,
}: {
  system: IntakeSystem;
  index: number;
  onChange: (system: IntakeSystem) => void;
  onRemove: () => void;
  error?: IntakeFieldError;
}) {
  const errorId = `di-system-${index}-err`;

  function input(key: keyof IntakeSystem, label: string, placeholder?: string, extra: { list?: string } = {}) {
    const id = systemInputId(index, key);
    const invalid = error?.focusId === id;
    return (
      <div>
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
        <input
          id={id}
          className={`${inputClassName} mt-2`}
          value={system[key]}
          maxLength={SYSTEM_MAX_LENGTH[key]}
          placeholder={placeholder}
          onChange={(event) => onChange({ ...system, [key]: event.target.value })}
          {...(invalid ? { "aria-invalid": true, "aria-describedby": errorId } : {})}
          {...extra}
        />
      </div>
    );
  }

  const product = system.product.trim();

  return (
    <li className="border border-[#e5e7eb] bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-[#e5e7eb] bg-[#f9fafb] px-4 py-2.5">
        <h3 className="min-w-0 truncate text-sm font-semibold text-[#0c1425]">
          System {index + 1}
          {product && <span className="font-normal text-[#4b5563]">: {product}</span>}
        </h3>
        <button type="button" onClick={onRemove} className={linkButtonClassName}>
          Remove<span className="sr-only"> system {index + 1}</span>
        </button>
      </div>

      <div className="space-y-4 p-4">
        {index === 0 && system.usedFor === "Email" && (
          <p className={hintClassName}>
            System 1 is your email: write the provider, and count every mailbox as users, former staff included.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            {input("product", "System and product", "e.g. Microsoft Outlook", { list: SUGGESTIONS_ID })}
          </div>
          {input("usedFor", "Used for", "e.g. Accounting")}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">{input("department", "Department or function", "e.g. Finance")}</div>
          {input("users", "Users")}
          {input("start", "Start", "YYYY-MM")}
          {input("end", "End", "Present")}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {input("exportSize", "Export size", "e.g. 35 GB")}
          {input("canExport", "Can it export?", "e.g. Yes, CSV")}
        </div>
        <div>
          <label htmlFor={systemInputId(index, "contents")} className={labelClassName}>
            What is in it, with counts
          </label>
          <textarea
            id={systemInputId(index, "contents")}
            rows={2}
            className={`${textareaClassName} mt-2`}
            value={system.contents}
            maxLength={SYSTEM_MAX_LENGTH.contents}
            placeholder="e.g. 1.2M emails across 40 mailboxes, with attachments"
            onChange={(event) => onChange({ ...system, contents: event.target.value })}
          />
        </div>
        {input("notes", "Notes")}
        <FieldError id={`di-system-${index}`} message={error?.message} />
      </div>
    </li>
  );
}

export default function SystemsList({
  systems,
  onChange,
  error,
}: {
  systems: IntakeSystem[];
  onChange: (systems: IntakeSystem[]) => void;
  error?: IntakeFieldError;
}) {
  const atLimit = systems.length >= MAX_SYSTEMS;

  /** Adds a card and moves focus into it, rendering first so the input exists. */
  function addSystem(usedFor = "") {
    if (atLimit) return;
    const index = systems.length;
    flushSync(() => onChange([...systems, emptySystem(usedFor)]));
    document.getElementById(systemInputId(index, "product"))?.focus();
  }

  return (
    <div className="space-y-6">
      <div className="border border-[#e5e7eb] bg-[#f9fafb] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">Examples</p>
        <ul className="mt-2 space-y-2 text-xs leading-5 text-[#4b5563]">
          {SYSTEM_EXAMPLES.map((example) => (
            <li key={example.product}>
              <span className="font-medium text-[#0c1425]">{example.product}</span> · {example.usedFor} ·{" "}
              {example.department} · {example.users} users · {example.start} to {example.end} · {example.exportSize}{" "}
              · {example.contents} · Can export: {example.canExport} · {example.notes}
            </li>
          ))}
        </ul>
      </div>

      <datalist id={SUGGESTIONS_ID}>
        {SYSTEM_SUGGESTIONS.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {systems.length > 0 && (
        <ol className="space-y-4">
          {systems.map((system, index) => (
            <SystemCard
              // Cards have no stable id; index keys are fine because inputs
              // are fully controlled by `systems`.
              key={index}
              system={system}
              index={index}
              onChange={(next) => onChange(systems.map((item, i) => (i === index ? next : item)))}
              onRemove={() => onChange(systems.filter((_, i) => i !== index))}
              error={error?.index === index ? error : undefined}
            />
          ))}
        </ol>
      )}

      {error && error.index === undefined && <p className={errorClassName}>{error.message}</p>}

      <button
        type="button"
        onClick={() => addSystem()}
        disabled={atLimit}
        className="w-full border border-dashed border-[#9ca3af] py-3 text-sm font-semibold text-[#1d4ed8] transition-colors hover:border-[#1d4ed8] hover:bg-[#eff6ff] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {atLimit ? `${MAX_SYSTEMS} systems is the most this form takes` : "+ Add a system"}
      </button>

      <div>
        <h3 className="text-sm font-semibold text-[#0c1425]">Systems to think through</h3>
        <p className={hintClassName}>
          Use this list as a prompt. You will not have all of these, but most companies hold far more than they first
          remember. Click one to add it.
        </p>
        <ol className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {SYSTEM_PROMPTS.map((prompt, index) => (
            <li key={prompt.usedFor}>
              <button
                type="button"
                onClick={() => addSystem(prompt.usedFor)}
                disabled={atLimit}
                className="group flex w-full items-baseline gap-2 py-1.5 text-left text-sm text-[#374151] hover:text-[#1d4ed8] disabled:cursor-not-allowed"
              >
                <span aria-hidden="true" className="w-5 shrink-0 text-xs font-semibold text-[#1d4ed8]">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="sr-only">Add a system for </span>
                  <span className="font-medium">{prompt.usedFor}.</span> {prompt.examples}
                </span>
                <span aria-hidden="true" className="shrink-0 text-xs font-semibold text-[#1d4ed8] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                  + Add
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
