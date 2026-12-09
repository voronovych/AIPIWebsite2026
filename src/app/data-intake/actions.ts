"use server";

import { randomUUID } from "node:crypto";

import {
  CHOICE_FIELDS,
  CONTACT_ADDRESS,
  type IntakeData,
  MAX_LENGTH,
  MAX_SYSTEMS,
  MAX_TRACK_RECORD,
  SYSTEM_MAX_LENGTH,
  TEAM_COLUMNS,
  TEAM_ROWS,
  TRACK_RECORD_MAX_LENGTH,
  WORKFLOW_COUNT,
  WORKFLOW_MAX_LENGTH,
  emptyWorkflow,
  rowHasAnswers,
  systemHasAnswers,
  validateIntake,
} from "@/utils/dataIntake";
import { isValidIntakeToken } from "@/utils/dataIntakeAccess";
import { fillInventoryPdf, inventoryPdfFilename } from "@/utils/fillInventoryPdf";
import { saveIntakeSubmission } from "@/utils/saveIntakeSubmission";
import { type EmailAttachment, sendFormEmail } from "@/utils/sendFormEmail";

const NOTIFY_ADDRESSES = ["cmorehouse@aipisolutions.com", "mozmen@aipisolutions.com"];

/** Bumped when the questions change, so stored submissions can be told apart. */
const FORM_VERSION = 2;

export type IntakeResult = { ok: true } | { ok: false; error: string };

type Submission = IntakeData & { id: string; submittedAt: string; formVersion: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Reads a text value, trimming whitespace and capping length to bound abuse. */
function readString(
  source: Record<string, unknown>,
  key: string,
  maxLength: number,
): string {
  const value = source[key];
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

/** Reads each field in `limits` from `source`, capped to its limit. */
function readFields<T extends Record<string, number>>(
  source: Record<string, unknown>,
  limits: T,
): Record<keyof T, string> {
  return Object.fromEntries(
    Object.entries(limits).map(([key, max]) => [key, readString(source, key, max)]),
  ) as Record<keyof T, string>;
}

function readRows<T extends Record<string, number>>(
  value: unknown,
  limits: T,
  maxRows: number,
): Record<keyof T, string>[] {
  return Array.isArray(value)
    ? value.slice(0, maxRows).map((row) => readFields(isRecord(row) ? row : {}, limits))
    : [];
}

function readList(source: Record<string, unknown>, key: string): string[] {
  const value = source[key];
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is string => typeof item === "string").slice(0, 20).map((item) => item.trim().slice(0, 100)))]
    : [];
}

/** Rebuilds the submission from untrusted input, keeping only known fields. */
function parseIntakeData(input: unknown): IntakeData {
  const source = isRecord(input) ? input : {};
  const choiceLimits = Object.fromEntries(Object.keys(CHOICE_FIELDS).map((key) => [key, 100]));
  const workflows = readRows(source.workflows, WORKFLOW_MAX_LENGTH, WORKFLOW_COUNT);
  while (workflows.length < WORKFLOW_COUNT) workflows.push(emptyWorkflow());

  return {
    ...readFields(source, MAX_LENGTH),
    ...(readFields(source, choiceLimits) as Record<keyof typeof CHOICE_FIELDS, string>),
    planningCycles: readList(source, "planningCycles"),
    customerTypes: readList(source, "customerTypes"),
    // One past each limit, so validation can report too many.
    trackRecord: readRows(source.trackRecord, TRACK_RECORD_MAX_LENGTH, MAX_TRACK_RECORD + 1),
    workflows,
    systems: readRows(source.systems, SYSTEM_MAX_LENGTH, MAX_SYSTEMS + 1),
    consent: source.consent === true,
  };
}

function formatSubmission(
  submission: Submission,
  storedAt: string | undefined,
  pdfAttached: boolean,
): string {
  const value = (text: string) => text || "(not provided)";
  const block = (text: string) =>
    text ? text.split("\n").map((line) => `  ${line}`).join("\n") : "  (not provided)";
  const list = (items: string[]) => (items.length ? items.join(", ") : "(not provided)");
  const field = (label: string, text: string) => `${label}: ${value(text)}`;
  const long = (label: string, text: string) => [`${label}:`, block(text)];

  const team = TEAM_ROWS.map(
    (row) =>
      `  ${row.label}: ${TEAM_COLUMNS.map((column) => value(submission[`${row.key}${column.key}`])).join(" / ")}`,
  );

  const trackRecord = submission.trackRecord.filter((row) => rowHasAnswers(row));

  const workflows = submission.workflows.flatMap((workflow, index) => [
    `Workflow ${index + 1}:`,
    ...(rowHasAnswers(workflow)
      ? [
          `  Times a year: ${value(workflow.timesPerYear)}`,
          `  Hours each: ${value(workflow.hoursEach)}`,
          `  Typical value: ${value(workflow.typicalValue)}`,
          "  Description:",
          block(workflow.description).replace(/^/gm, "  "),
        ]
      : ["  (not provided)"]),
    "",
  ]);

  const systems = submission.systems.filter(systemHasAnswers);
  const systemLines = systems.flatMap((system, index) => [
    `${index + 1}. ${value(system.product)} (used for: ${value(system.usedFor)})`,
    `   Department or function: ${value(system.department)}`,
    `   Users: ${value(system.users)}`,
    `   Dates: ${system.start || "?"} to ${system.end || "?"}`,
    `   Export size: ${value(system.exportSize)}`,
    `   What's in it: ${value(system.contents)}`,
    `   Can it export?: ${value(system.canExport)}`,
    `   Notes: ${value(system.notes)}`,
    "",
  ]);

  const codebase =
    submission.codebase === "Yes" && submission.codebaseSize
      ? `Yes, rough size: ${submission.codebaseSize}`
      : submission.codebase;

  return [
    "New data inventory submission from aipisolutions.com",
    "",
    `Submission ID: ${submission.id}`,
    `Submitted: ${submission.submittedAt}`,
    storedAt
      ? `Saved to: ${storedAt}`
      : "Saved to: NOT SAVED. Saving to the server failed, so this email is the only copy.",
    ...(pdfAttached ? [] : ["PDF: NOT ATTACHED. The filled-in form couldn't be attached; every answer is below."]),
    "",
    "=== 1. CONTACT ===",
    field("Company name", submission.companyName),
    field("Website", submission.website),
    field("Primary contact name", submission.contactName),
    field("Role", submission.role),
    field("Email", submission.email),
    field("Phone", submission.phone),
    "",
    "=== 2. COMPANY ===",
    field("Legal entity", submission.legalEntity),
    field("Sector or industry", submission.sector),
    field("Country", submission.country),
    field("Headquarters city and state", submission.headquarters),
    field("Other offices", submission.otherOffices),
    field("Year founded", submission.yearFounded),
    field("Operating status", submission.status),
    field("If no longer operating", submission.closedDetails),
    field("Revenue scale", submission.revenue),
    `Planning cycles: ${list(submission.planningCycles)}`,
    ...long("Planning cycles: who takes part, where plans and results are kept", submission.planningNotes),
    ...long("Who you serve", submission.whoYouServe),
    ...long("Clients by country", submission.clientsByCountry),
    `Customer type: ${list(submission.customerTypes)}`,
    field("Where employees are based", submission.employeeLocations),
    field("Language of records", submission.languages),
    "",
    "=== 3. THE FIRM IN THEIR WORDS ===",
    ...long("How they market the company to clients or investors", submission.pitch),
    ...long("Products and services", submission.productsServices),
    "",
    "=== 4. LICENSING AND EXPORT ===",
    field("Licensing readiness", submission.licensingReadiness),
    field("Time to provide export or access", submission.transfer),
    field("Can the team export and upload?", submission.exportAbility),
    "",
    "=== 5. HEADLINE NUMBERS ===",
    `Team size (${TEAM_COLUMNS.map((column) => column.label).join(" / ")}):`,
    ...team,
    "Track record:",
    ...(trackRecord.length
      ? trackRecord.map((row) => `  - ${value(row.measure)}: ${value(row.number)} (${value(row.period)})`)
      : ["  (not provided)"]),
    "",
    "=== 6. TWO COMMON WORKFLOWS ===",
    ...workflows,
    `=== 7. SYSTEMS (${systems.length}) ===`,
    ...(systems.length ? systemLines : ["(none listed)", ""]),
    field("Codebase available", codebase),
    field("Former employees' data", submission.formerEmployeeData),
    field("Total data volume", submission.totalVolume),
    "",
    `Confidentiality acknowledged: ${submission.consent ? "Yes" : "No"}`,
  ].join("\n");
}

export async function submitDataIntake(
  token: string,
  input: unknown,
): Promise<IntakeResult> {
  if (!isValidIntakeToken(token)) {
    return {
      ok: false,
      error: "This form link isn’t valid. Please check the link you were sent.",
    };
  }

  const data = parseIntakeData(input);
  const invalid = validateIntake(data);

  if (invalid) {
    return { ok: false, error: invalid.message };
  }

  const submission: Submission = {
    id: randomUUID(),
    submittedAt: new Date().toISOString(),
    formVersion: FORM_VERSION,
    ...data,
  };

  // Saved first so the email can say where the stored copy is. A failed save
  // is reported in the email rather than to the visitor, since the email
  // still carries every answer.
  let storedAt: string | undefined;

  try {
    storedAt = await saveIntakeSubmission(submission);
  } catch (error) {
    console.error("Data intake submission failed to save:", error);
  }

  // The filled-in Data Inventory Form PDF goes along as an attachment. If it
  // can't be built, the email still carries every answer in its body.
  let attachment: EmailAttachment | undefined;

  try {
    attachment = {
      filename: inventoryPdfFilename(submission.companyName),
      contentType: "application/pdf",
      content: Buffer.from(await fillInventoryPdf(submission)),
    };
  } catch (error) {
    console.error("Data intake PDF failed to generate:", error);
  }

  const email = {
    to: NOTIFY_ADDRESSES,
    subject: `Data intake from ${submission.companyName.replace(/\s+/g, " ")}`,
    text: formatSubmission(submission, storedAt, Boolean(attachment)),
    attachment,
  };

  // SES can refuse an unusual Reply-To address, and transient errors happen,
  // so retry without Reply-To (the visitor's address is in the body), then,
  // as a last resort, without the PDF, so the answers always get through.
  const attempts = [
    { ...email, replyTo: submission.email },
    email,
    ...(attachment
      ? [{ ...email, attachment: undefined, text: formatSubmission(submission, storedAt, false) }]
      : []),
  ];
  let sent = false;

  for (const attempt of attempts) {
    try {
      await sendFormEmail(attempt);
      sent = true;
      break;
    } catch (error) {
      console.error("Data intake email attempt failed:", error);
    }
  }

  if (!sent) {
    return {
      ok: false,
      error: `Something went wrong sending your answers. Please try again, or email ${CONTACT_ADDRESS}.`,
    };
  }

  return { ok: true };
}
