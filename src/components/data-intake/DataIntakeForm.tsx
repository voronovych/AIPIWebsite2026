"use client";

import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { unstable_isUnrecognizedActionError } from "next/navigation";

import { type IntakeResult, submitDataIntake } from "@/app/data-intake/actions";
import {
  CODEBASE_OPTIONS,
  CONTACT_ADDRESS,
  COUNTRIES,
  CUSTOMER_TYPE_OPTIONS,
  EMPTY_INTAKE,
  EXPORT_ABILITY_OPTIONS,
  type FieldError as IntakeFieldError,
  FORMER_EMPLOYEE_DATA_OPTIONS,
  type IntakeData,
  type IntakeField,
  LICENSING_OPTIONS,
  MAX_LENGTH,
  MAX_TRACK_RECORD,
  NO_PLANNING,
  PLANNING_OPTIONS,
  REVENUE_OPTIONS,
  SECTOR_SUGGESTIONS,
  STATUS_OPTIONS,
  STEPS,
  SYSTEM_MAX_LENGTH,
  TEAM_COLUMNS,
  TEAM_ROWS,
  TRACK_RECORD_MAX_LENGTH,
  TRANSFER_OPTIONS,
  type TextField,
  type TrackRecordRow,
  WORKFLOW_COUNT,
  WORKFLOW_MAX_LENGTH,
  type Workflow,
  emptyTrackRecordRow,
  stepHasAnswers,
  validateStep,
} from "@/utils/dataIntake";

import {
  ChoiceGroup,
  Field,
  FieldError,
  errorProps,
  hintClassName,
  inputClassName,
  labelClassName,
  textareaClassName,
} from "./Field";
import SearchableSelect from "./SearchableSelect";
import SystemsList from "./SystemsList";

const DRAFT_KEY = "aipi-data-intake-draft-v2";
const SECTOR_SUGGESTIONS_ID = "di-sector-suggestions";

const STEP_INTROS: Partial<Record<number, string>> = {
  5: "Pick two pieces of work your team does over and over, the ones that best show its expertise. For each, give the rough numbers, then describe it the way you would pitch it: what the work is, who does it and how senior they are, and where the records sit. Big numbers and real outcomes help. Show it off, just keep it accurate. We add the industry figures.",
  6: "List every system you use, one entry each. System 1 is your email: write the provider, and count every mailbox as users, former staff included. Name the actual product, so Salesforce rather than “our CRM”. Add which departments use it, such as finance, HR or sales, and how many people use it. Include retired systems, portals and paper archives. Dates in YYYY-MM.",
};

const NETWORK_ERROR = `We could not reach the server. Please check your connection and try again, or email ${CONTACT_ADDRESS}.`;
// Server functions are tied to a deployment; a page left open across one
// can't call the new version until it reloads.
const STALE_PAGE_ERROR =
  "This page was updated while you were filling it in. Please reload the page and click Submit again; your answers will still be there.";

const twoColumns = "grid gap-6 sm:grid-cols-2";

/** Fields answered with chips; validation focuses their first option. */
const CHIP_FIELDS: readonly IntakeField[] = [
  "status", "revenue", "planningCycles", "customerTypes", "licensingReadiness",
  "transfer", "exportAbility", "codebase", "formerEmployeeData",
];

type Draft = { data: IntakeData; step: number };

const ROW_FIELDS: Partial<Record<IntakeField, readonly string[]>> = {
  trackRecord: Object.keys(TRACK_RECORD_MAX_LENGTH),
  workflows: Object.keys(WORKFLOW_MAX_LENGTH),
  systems: Object.keys(SYSTEM_MAX_LENGTH),
};

/** True when a saved draft has the shape the form renders; anything else is discarded. */
function isIntakeData(value: Record<string, unknown>): value is IntakeData {
  const shapeMatches = Object.entries(EMPTY_INTAKE).every(([key, fallback]) => {
    const current = value[key];
    if (!Array.isArray(fallback)) return typeof current === typeof fallback;
    if (!Array.isArray(current)) return false;
    const fields = ROW_FIELDS[key as IntakeField];
    return current.every((item) =>
      fields
        ? typeof item === "object" &&
          item !== null &&
          fields.every((field) => typeof (item as Record<string, unknown>)[field] === "string")
        : typeof item === "string",
    );
  });
  return shapeMatches && (value.workflows as unknown[]).length === WORKFLOW_COUNT;
}

// Drafts are a convenience so a long form survives a reload; storage can be
// unavailable (private browsing, blocked site data), so failures are ignored.
function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.data) return null;
    const data = { ...EMPTY_INTAKE, ...parsed.data };
    if (!isIntakeData(data)) return null;
    const step = Number(parsed.step);
    return {
      data,
      step: Number.isInteger(step) ? Math.min(Math.max(step, 0), STEPS.length - 1) : 0,
    };
  } catch {
    return null;
  }
}

function writeDraft(draft: Draft | null) {
  try {
    if (draft) window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else window.localStorage.removeItem(DRAFT_KEY);
  } catch {}
}

/** The element validation focuses for an error. */
function inputId(error: IntakeFieldError): string {
  if (error.focusId) return error.focusId;
  return CHIP_FIELDS.includes(error.field) ? `di-${error.field}-0` : `di-${error.field}`;
}

const subscribeToNothing = () => () => {};

export default function DataIntakeForm({ token }: { token: string }) {
  // The saved draft lives in browser storage, so the server renders an empty
  // form and the client remounts it with the draft once storage is readable.
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  return (
    <IntakeSteps
      key={isClient ? "client" : "server"}
      token={token}
      draft={isClient ? readDraft() : null}
      ready={isClient}
    />
  );
}

function IntakeSteps({
  token,
  draft,
  ready,
}: {
  token: string;
  draft: Draft | null;
  ready: boolean;
}) {
  const [data, setData] = useState<IntakeData>(draft?.data ?? EMPTY_INTAKE);
  const [step, setStep] = useState(draft?.step ?? 0);
  const [fieldError, setFieldError] = useState<IntakeFieldError | null>(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (ready && !submitted) writeDraft({ data, step });
  }, [data, step, ready, submitted]);

  function setField<K extends IntakeField>(field: K, value: IntakeData[K]) {
    setData((current) => ({ ...current, [field]: value }));
    setFieldError((current) => (current?.field === field ? null : current));
  }

  function errorFor(field: IntakeField): string | undefined {
    return fieldError?.field === field ? fieldError.message : undefined;
  }

  /** Binds a text input to its field, with its id, length limit and error wiring. */
  function bind(field: TextField) {
    const id = `di-${field}`;
    return {
      id,
      value: data[field],
      maxLength: MAX_LENGTH[field],
      onChange: (event: { target: { value: string } }) => setField(field, event.target.value),
      ...errorProps(id, errorFor(field)),
    };
  }

  function updateTrackRecord(index: number, key: keyof TrackRecordRow, value: string) {
    setField("trackRecord", data.trackRecord.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  }

  function updateWorkflow(index: number, key: keyof Workflow, value: string) {
    setField("workflows", data.workflows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  }

  /** "None of these" can't be ticked alongside a real planning cycle. */
  function setPlanningCycles(next: string[]) {
    const added = next.find((option) => !data.planningCycles.includes(option));
    setField(
      "planningCycles",
      added === NO_PLANNING ? [NO_PLANNING] : added ? next.filter((option) => option !== NO_PLANNING) : next,
    );
  }

  function goToStep(next: number) {
    setFormError("");
    setFieldError(null);
    setStep(next);
    requestAnimationFrame(() => {
      if ((cardRef.current?.getBoundingClientRect().top ?? 0) < 0) {
        cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      headingRef.current?.focus({ preventScroll: true });
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const isLastStep = step === STEPS.length - 1;
    // Continue checks only this step. Submit checks every step, since the
    // tabs let visitors move ahead without finishing earlier ones.
    const stepsToCheck = isLastStep ? STEPS.map((_, index) => index) : [step];
    const problem = stepsToCheck
      .map((index) => ({ index, invalid: validateStep(index, data) }))
      .find(({ invalid }) => invalid);

    if (problem?.invalid) {
      const { invalid } = problem;
      setFormError("");
      setFieldError(invalid);
      setStep(problem.index);
      requestAnimationFrame(() => {
        const element = document.getElementById(inputId(invalid));
        element?.scrollIntoView({ behavior: "smooth", block: "center" });
        element?.focus({ preventScroll: true });
      });
      return;
    }

    if (!isLastStep) {
      goToStep(step + 1);
      return;
    }

    setFormError("");
    setSubmitting(true);

    let result: IntakeResult;
    try {
      result = await submitDataIntake(token, data);
    } catch (error) {
      console.error("Data intake submission failed:", error);
      result = {
        ok: false,
        error: unstable_isUnrecognizedActionError(error) ? STALE_PAGE_ERROR : NETWORK_ERROR,
      };
    }

    setSubmitting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    writeDraft(null);
    setSubmitted(true);
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  if (submitted) {
    const firstName = data.contactName.trim().split(/\s+/)[0];
    return (
      <div ref={cardRef} className="border border-[#e5e7eb] bg-white px-6 py-10 sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#1d4ed8]">
          Submission received
        </p>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 text-2xl font-bold tracking-tight text-[#0c1425] focus:outline-none"
        >
          Thanks, {firstName}. We’ve got your answers.
        </h2>
        <p className="mt-4 text-sm leading-6 text-[#4b5563]">
          Our team reviews every submission and will email you at{" "}
          <strong className="text-[#0c1425]">{data.email.trim()}</strong> with
          next steps for {data.companyName.trim()}. If anything changes in the
          meantime, write to{" "}
          <a href={`mailto:${CONTACT_ADDRESS}`} className="text-[#1d4ed8] hover:underline">
            {CONTACT_ADDRESS}
          </a>
          .
        </p>
      </div>
    );
  }

  const current = STEPS[step];
  const intro = STEP_INTROS[step];

  return (
    <div ref={cardRef} className="border border-[#e5e7eb] bg-white">
      <ol aria-label="Progress" className="flex overflow-x-auto border-b border-[#e5e7eb]">
        {STEPS.map(({ short }, index) => {
          const state =
            index === step
              ? "current"
              : stepHasAnswers(index, data) && !validateStep(index, data)
                ? "done"
                : "todo";
          return (
            <li key={short} className="flex-1" aria-current={index === step ? "step" : undefined}>
              <button
                type="button"
                disabled={submitting}
                onClick={() => goToStep(index)}
                className={`flex w-full items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-4 text-xs font-medium sm:text-sm ${
                  state === "current"
                    ? "border-[#1d4ed8] text-[#0c1425]"
                    : state === "done"
                      ? "border-transparent text-[#1d4ed8] hover:text-[#1e40af]"
                      : "border-transparent text-[#6b7280] hover:text-[#0c1425]"
                } disabled:cursor-default`}
              >
                {state === "done" && (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5.5 12.5l4 4 9-9.5" />
                  </svg>
                )}
                <span>
                  {index + 1}. {short}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <form onSubmit={handleSubmit} noValidate className="px-6 py-8 sm:px-10 sm:py-10">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-[#0c1425] focus:outline-none"
        >
          <span className="text-[#1d4ed8]">{step + 1}</span> {current.title}
        </h2>
        {intro && <p className="mt-3 text-sm leading-6 text-[#4b5563]">{intro}</p>}

        <div className="mt-8 space-y-8">
          {step === 0 && (
            <>
              <p className="text-xs text-[#6b7280]">
                <span className="text-[#b91c1c]">*</span> Required. Everything else in this form is optional.
              </p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <Field id="di-companyName" label="Company name" required error={errorFor("companyName")}>
                  <input {...bind("companyName")} className={inputClassName} autoComplete="organization" />
                </Field>
                <Field id="di-website" label="Website">
                  <input {...bind("website")} type="url" className={inputClassName} autoComplete="url" placeholder="example.com" />
                </Field>
                <Field id="di-contactName" label="Primary contact name" required error={errorFor("contactName")}>
                  <input {...bind("contactName")} className={inputClassName} autoComplete="name" />
                </Field>
                <Field id="di-role" label="Role">
                  <input {...bind("role")} className={inputClassName} autoComplete="organization-title" />
                </Field>
                <Field id="di-email" label="Email" required error={errorFor("email")}>
                  <input {...bind("email")} type="email" className={inputClassName} autoComplete="email" />
                </Field>
                <Field id="di-phone" label="Phone">
                  <input {...bind("phone")} type="tel" className={inputClassName} autoComplete="tel" />
                </Field>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className={twoColumns}>
                <Field id="di-legalEntity" label="Legal entity" hint="Full legal name and where registered">
                  <input {...bind("legalEntity")} className={inputClassName} />
                </Field>
                <Field id="di-sector" label="Sector or industry">
                  <input {...bind("sector")} className={inputClassName} list={SECTOR_SUGGESTIONS_ID} />
                  <datalist id={SECTOR_SUGGESTIONS_ID}>
                    {SECTOR_SUGGESTIONS.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                </Field>
                <Field id="di-country" label="Country" error={errorFor("country")}>
                  <SearchableSelect
                    id="di-country"
                    value={data.country}
                    onChange={(value) => setField("country", value)}
                    placeholder="Select country"
                    options={COUNTRIES}
                    error={errorFor("country")}
                  />
                </Field>
                <Field id="di-headquarters" label="Headquarters city and state">
                  <input {...bind("headquarters")} className={inputClassName} />
                </Field>
                <Field id="di-otherOffices" label="Other offices" hint="City and state, current or past">
                  <input {...bind("otherOffices")} className={inputClassName} />
                </Field>
                <Field id="di-yearFounded" label="Year founded" error={errorFor("yearFounded")}>
                  <input {...bind("yearFounded")} inputMode="numeric" className={inputClassName} placeholder="e.g. 1998" />
                </Field>
                <ChoiceGroup
                  id="di-status"
                  label="Operating status"
                  options={STATUS_OPTIONS}
                  value={data.status}
                  onChange={(value) => setField("status", value)}
                  error={errorFor("status")}
                />
                <Field id="di-closedDetails" label="If no longer operating" hint="Month and year, and how it closed">
                  <input {...bind("closedDetails")} className={inputClassName} />
                </Field>
              </div>

              <ChoiceGroup
                id="di-revenue"
                label="Revenue scale"
                hint="Approximate annual revenue"
                options={REVENUE_OPTIONS}
                value={data.revenue}
                onChange={(value) => setField("revenue", value)}
                error={errorFor("revenue")}
              />

              <ChoiceGroup
                id="di-planningCycles"
                label="Planning cycles"
                hint="Tick each one you run, then note who takes part and where plans and results are kept"
                options={PLANNING_OPTIONS}
                value={data.planningCycles}
                onChange={setPlanningCycles}
                error={errorFor("planningCycles")}
              >
                <label htmlFor="di-planningNotes" className="sr-only">
                  Who takes part, and where plans and results are kept
                </label>
                <textarea
                  {...bind("planningNotes")}
                  rows={3}
                  className={`${textareaClassName} mt-3`}
                  placeholder="Who takes part, and where plans and results are kept"
                />
              </ChoiceGroup>

              <div className={twoColumns}>
                <Field id="di-whoYouServe" label="Who you serve" hint="Client types, industries, regions">
                  <textarea {...bind("whoYouServe")} rows={3} className={textareaClassName} />
                </Field>
                <Field id="di-clientsByCountry" label="Clients by country" hint="Each country, % of total">
                  <textarea {...bind("clientsByCountry")} rows={3} className={textareaClassName} />
                </Field>
                <ChoiceGroup
                  id="di-customerTypes"
                  label="Customer type"
                  hint="Check all that apply"
                  options={CUSTOMER_TYPE_OPTIONS}
                  value={data.customerTypes}
                  onChange={(value) => setField("customerTypes", value)}
                  error={errorFor("customerTypes")}
                />
                <Field id="di-employeeLocations" label="Where employees are based" hint="Cities or countries">
                  <input {...bind("employeeLocations")} className={inputClassName} />
                </Field>
              </div>

              <Field id="di-languages" label="Language of records" hint="Main languages, rough % each">
                <input {...bind("languages")} className={inputClassName} placeholder="e.g. English 90%, Spanish 10%" />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field
                id="di-pitch"
                label="How you market your company to clients or investors"
                hint="Your best pitch, in one or two paragraphs: years operating, the team and its experience, notable clients, typical deal or project size, and what sets you apart"
              >
                <textarea {...bind("pitch")} rows={8} className={textareaClassName} />
              </Field>
              <Field
                id="di-productsServices"
                label="Products and services"
                hint="What the company sells: the main products or services, how each is priced or delivered, and which bring in most of the revenue"
              >
                <textarea {...bind("productsServices")} rows={8} className={textareaClassName} />
              </Field>
            </>
          )}

          {step === 3 && (
            <>
              <ChoiceGroup
                id="di-licensingReadiness"
                label="Licensing readiness"
                options={LICENSING_OPTIONS}
                value={data.licensingReadiness}
                onChange={(value) => setField("licensingReadiness", value)}
                error={errorFor("licensingReadiness")}
              />
              <div className={twoColumns}>
                <ChoiceGroup
                  id="di-transfer"
                  label="Time to provide export or access"
                  options={TRANSFER_OPTIONS}
                  value={data.transfer}
                  onChange={(value) => setField("transfer", value)}
                  error={errorFor("transfer")}
                />
                <ChoiceGroup
                  id="di-exportAbility"
                  label="Can your team export and upload?"
                  options={EXPORT_ABILITY_OPTIONS}
                  value={data.exportAbility}
                  onChange={(value) => setField("exportAbility", value)}
                  error={errorFor("exportAbility")}
                />
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <fieldset>
                <legend className={labelClassName}>Team size</legend>
                <div
                  aria-hidden="true"
                  className="mt-3 hidden grid-cols-[minmax(10rem,1.3fr)_repeat(4,minmax(0,1fr))] gap-3 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280] sm:grid"
                >
                  <span />
                  {TEAM_COLUMNS.map((column) => (
                    <span key={column.key}>{column.label}</span>
                  ))}
                </div>
                {TEAM_ROWS.map((row) => (
                  <div
                    key={row.key}
                    className="mt-4 grid grid-cols-2 gap-3 sm:mt-3 sm:grid-cols-[minmax(10rem,1.3fr)_repeat(4,minmax(0,1fr))] sm:items-center"
                  >
                    <p className={`col-span-2 text-sm font-medium text-[#0c1425] sm:col-span-1 ${row.key === "desk" ? "sm:pl-4" : ""}`}>
                      {row.label}
                    </p>
                    {TEAM_COLUMNS.map((column) => {
                      const field = `${row.key}${column.key}` as const;
                      return (
                        <div key={column.key}>
                          <label htmlFor={`di-${field}`} className="mb-1 block text-xs text-[#6b7280] sm:sr-only">
                            <span className="sr-only">{row.label}, </span>
                            {column.label}
                          </label>
                          <input {...bind(field)} className={inputClassName} />
                        </div>
                      );
                    })}
                  </div>
                ))}
                <p className={`${hintClassName} mt-3`}>
                  Enter 0 where none. Desk-based counts full-time employees who work at a desk, not contractors. Note
                  seasonality or any material change.
                </p>
              </fieldset>

              <fieldset>
                <legend className={labelClassName}>Track record</legend>
                <p className={hintClassName}>
                  Three to five numbers that show the scale of the work, in your own units. Advisory: deals closed,
                  transaction value, assets managed. Law: matters handled, patents filed. Manufacturing: units a year,
                  product lines, plants. Logistics: loads a year, fleet size. Restaurants: locations, covers a year.
                </p>
                <div
                  aria-hidden="true"
                  className="mt-4 hidden grid-cols-[2fr_1fr_1fr] gap-3 text-[11px] font-semibold uppercase tracking-wide text-[#6b7280] sm:grid"
                >
                  <span>What you measure</span>
                  <span>Number</span>
                  <span>Over what period</span>
                </div>
                <div className="mt-2 grid gap-1 border-b border-[#e5e7eb] pb-3 text-sm text-[#6b7280] sm:grid-cols-[2fr_1fr_1fr] sm:gap-3">
                  <span>(Example) Sell-side deals closed</span>
                  <span>140</span>
                  <span>2005 to now</span>
                </div>
                {data.trackRecord.map((row, index) => (
                  <div key={index} className="mt-3 grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
                    {(
                      [
                        ["measure", "What you measure"],
                        ["number", "Number"],
                        ["period", "Over what period"],
                      ] as const
                    ).map(([key, label]) => {
                      const id = `di-trackRecord-${index}-${key}`;
                      return (
                        <div key={key}>
                          <label htmlFor={id} className="mb-1 block text-xs text-[#6b7280] sm:sr-only">
                            <span className="sr-only">Number {index + 1}, </span>
                            {label}
                          </label>
                          <input
                            id={id}
                            className={inputClassName}
                            value={row[key]}
                            maxLength={TRACK_RECORD_MAX_LENGTH[key]}
                            onChange={(event) => updateTrackRecord(index, key, event.target.value)}
                          />
                        </div>
                      );
                    })}
                  </div>
                ))}
                {data.trackRecord.length < MAX_TRACK_RECORD && (
                  <button
                    type="button"
                    onClick={() => setField("trackRecord", [...data.trackRecord, emptyTrackRecordRow()])}
                    className="mt-3 text-sm font-medium text-[#1d4ed8] hover:text-[#1e40af] hover:underline"
                  >
                    + Add a row
                  </button>
                )}
                <FieldError id="di-trackRecord" message={errorFor("trackRecord")} />
              </fieldset>
            </>
          )}

          {step === 5 && (
            <>
              <p className="border border-[#e5e7eb] bg-[#f9fafb] p-4 text-sm leading-6 text-[#4b5563]">
                (Example) Sell-side M&amp;A process. Our senior bankers run the full sale of founder-owned companies with
                $30M to $500M in revenue, from valuation and the CIM through buyer outreach, LOIs, diligence and close. We
                run about 12 a year. Each one takes four to six months and roughly 2,000 hours across a team of five. Every
                step sits in our files: models, CIMs, buyer lists, LOIs and the email threads behind each negotiation.
              </p>
              {data.workflows.map((workflow, index) => (
                <fieldset key={index}>
                  <legend className="text-base font-semibold text-[#0c1425]">Workflow {index + 1}</legend>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    {(
                      [
                        ["timesPerYear", "Times a year"],
                        ["hoursEach", "Hours each"],
                        ["typicalValue", "Typical value"],
                      ] as const
                    ).map(([key, label]) => {
                      const id = `di-workflows-${index}-${key}`;
                      return (
                        <div key={key}>
                          <label htmlFor={id} className={labelClassName}>
                            {label}
                          </label>
                          <input
                            id={id}
                            className={`${inputClassName} mt-2`}
                            value={workflow[key]}
                            maxLength={WORKFLOW_MAX_LENGTH[key]}
                            onChange={(event) => updateWorkflow(index, key, event.target.value)}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4">
                    <label htmlFor={`di-workflows-${index}-description`} className={labelClassName}>
                      Description
                    </label>
                    <textarea
                      id={`di-workflows-${index}-description`}
                      rows={7}
                      className={`${textareaClassName} mt-2`}
                      value={workflow.description}
                      maxLength={WORKFLOW_MAX_LENGTH.description}
                      onChange={(event) => updateWorkflow(index, "description", event.target.value)}
                    />
                  </div>
                </fieldset>
              ))}
              <FieldError id="di-workflows" message={errorFor("workflows")} />
            </>
          )}

          {step === 6 && (
            <>
              <SystemsList
                systems={data.systems}
                onChange={(systems) => setField("systems", systems)}
                error={fieldError?.field === "systems" ? fieldError : undefined}
              />

              <div className={twoColumns}>
                <ChoiceGroup
                  id="di-codebase"
                  label="Codebase available"
                  hint="Source code you own"
                  options={CODEBASE_OPTIONS}
                  value={data.codebase}
                  onChange={(value) => setField("codebase", value)}
                  error={errorFor("codebase")}
                >
                  <label htmlFor="di-codebaseSize" className="mt-3 block text-xs text-[#6b7280]">
                    If yes, rough size
                  </label>
                  <input
                    {...bind("codebaseSize")}
                    onChange={(event) => {
                      setField("codebaseSize", event.target.value);
                      if (event.target.value.trim() && data.codebase !== "Yes") setField("codebase", "Yes");
                    }}
                    className={`${inputClassName} mt-1`}
                    placeholder="e.g. 3 repositories, 400K lines"
                  />
                </ChoiceGroup>
                <ChoiceGroup
                  id="di-formerEmployeeData"
                  label="Former employees’ data"
                  hint="Were mailboxes, files and chats kept?"
                  options={FORMER_EMPLOYEE_DATA_OPTIONS}
                  value={data.formerEmployeeData}
                  onChange={(value) => setField("formerEmployeeData", value)}
                  error={errorFor("formerEmployeeData")}
                />
              </div>

              <Field
                id="di-totalVolume"
                label="Total data volume"
                hint="TB, files or any measure, all storage combined, and whether measured or estimated"
              >
                <input {...bind("totalVolume")} className={inputClassName} placeholder="e.g. About 3 TB, estimated" />
              </Field>

              <div className="border-t border-[#e5e7eb] pt-6">
                <label className="flex items-start gap-3 text-sm leading-6 text-[#374151]">
                  <input
                    id="di-consent"
                    type="checkbox"
                    checked={data.consent}
                    onChange={(event) => setField("consent", event.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#1d4ed8]"
                    {...errorProps("di-consent", errorFor("consent"))}
                  />
                  <span>
                    I understand AiPi treats these answers as confidential, uses them only to assess fit, and shares
                    them only with prospective buyers and partners bound by confidentiality.
                    <span className="text-[#b91c1c]" aria-hidden="true"> *</span>
                  </span>
                </label>
                <FieldError id="di-consent" message={errorFor("consent")} />
                <p className={`${hintClassName} mt-3`}>
                  Nothing here is an offer or a binding commitment, and no obligation arises until a definitive written
                  agreement is signed by both parties.
                </p>
              </div>
            </>
          )}
        </div>

        {formError && (
          <p role="alert" className="mt-6 text-sm text-[#b91c1c]">
            {formError}
          </p>
        )}
        <p role="alert" className="sr-only">
          {fieldError?.message ?? ""}
        </p>

        <div className="mt-10 flex gap-3">
          {step > 0 && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => goToStep(step - 1)}
              className="border border-[#d1d5db] px-6 py-3 text-base font-semibold text-[#0c1425] transition-colors hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Back
            </button>
          )}
          <button
            type="submit"
            disabled={!ready || submitting}
            className="flex-1 bg-[#1d4ed8] py-3 text-base font-semibold text-white transition-colors hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {step < STEPS.length - 1 ? "Continue" : submitting ? "Submitting…" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}
