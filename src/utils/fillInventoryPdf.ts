import { PDFDocument, type PDFFont, type PDFPage, StandardFonts, rgb } from "pdf-lib";

import { INVENTORY_TEMPLATE_BASE64 } from "./dataInventoryTemplate";
import {
  CHOICE_FIELDS,
  type IntakeData,
  type IntakeSystem,
  MULTI_CHOICE_FIELDS,
  TEAM_COLUMNS,
  TEAM_ROWS,
  type TextField,
  rowHasAnswers,
  systemHasAnswers,
} from "./dataIntake";

/**
 * Fills the blank "AiPi - Data Inventory Form" PDF with a submission.
 *
 * The template has no form fields, so answers are drawn into its boxes at
 * positions measured from the template (see dataInventoryTemplate.ts). Text
 * shrinks to fit; anything that still doesn't fit, systems past the table's
 * 10 rows and track-record rows past its 4, goes on "continued" pages at
 * the end, so the PDF always holds every answer.
 */

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const INK = rgb(0.114, 0.306, 0.847); // the form's accent blue, so answers stand out from its print
const NAVY = rgb(0.063, 0.094, 0.157);
const MUTED = rgb(0.357, 0.392, 0.467);

/** An answer area: [page index, x0, top, x1, bottom] in points, measured from the page's top-left. */
type Area = readonly [number, number, number, number, number];

/** Boxes answered in text, below each box's printed label. */
const TEXT_AREAS: Partial<Record<TextField, Area>> = {
  // 1 Contact
  companyName: [0, 35.7, 178, 202.7, 201],
  website: [0, 222.5, 178, 389.5, 201],
  contactName: [0, 409.2, 178, 576.2, 201],
  role: [0, 35.7, 224.6, 202.7, 247.5],
  email: [0, 222.5, 224.6, 389.5, 247.5],
  phone: [0, 409.2, 224.6, 576.2, 247.5],
  // 2 Company
  legalEntity: [0, 35.7, 308.6, 295.7, 331.5],
  sector: [0, 316.2, 308.6, 576.2, 331.5],
  headquarters: [0, 316.2, 355.8, 576.2, 378.8],
  otherOffices: [0, 35.7, 403.1, 295.7, 425.3],
  yearFounded: [0, 316.2, 403.1, 576.2, 425.3],
  closedDetails: [0, 316.2, 449.6, 576.2, 476.3],
  planningNotes: [0, 35.7, 564.1, 576.2, 587.5],
  whoYouServe: [0, 35.7, 611.6, 295.7, 638.3],
  clientsByCountry: [0, 316.2, 611.6, 576.2, 638.3],
  employeeLocations: [0, 316.2, 662.6, 576.2, 689.3],
  languages: [0, 35.7, 713.6, 576.2, 736.5],
  // 3 The firm in your words
  pitch: [1, 35.7, 103, 576.2, 181.5],
  productsServices: [1, 35.7, 214.5, 576.2, 292.5],
  // 7 Systems
  totalVolume: [3, 35.7, 577, 576.2, 594],
};

/** Country uses the same kind of box but isn't a free-text field. */
const COUNTRY_AREA: Area = [0, 35.7, 355.8, 295.7, 378.8];

/** On the "Yes, rough size: ____" line inside its chip. */
const CODEBASE_SIZE_AREA: Area = [3, 186.7, 537.2, 240.7, 545];

const TEAM_CELL_COLUMNS = [[161.2, 243.0], [244.5, 381.7], [384.0, 482.2], [483.7, 584.2]] as const;
const TEAM_CELL_TOPS = [477.0, 501.0, 525.7];
const CELL_HEIGHT = 21;

const TRACK_RECORD_COLUMNS = [
  ["measure", 27.7, 282.0, "what you measure"],
  ["number", 283.5, 381.7, "number"],
  ["period", 384.0, 584.2, "over what period"],
] as const;
const TRACK_RECORD_TOPS = [648.0, 672.0, 696.7, 721.5];

/** Each workflow: three inline boxes (value after the printed label) and a description box. */
const WORKFLOW_AREAS = [
  {
    timesPerYear: [2, 76.4, 187.5, 202.7, 203.2],
    hoursEach: [2, 259.9, 187.5, 389.5, 203.2],
    typicalValue: [2, 450.5, 187.5, 576.2, 203.2],
    description: [2, 35.7, 226, 576.2, 444.5],
  },
  {
    timesPerYear: [2, 76.4, 478.5, 202.7, 494.2],
    hoursEach: [2, 259.9, 478.5, 389.5, 494.2],
    typicalValue: [2, 450.5, 478.5, 576.2, 494.2],
    description: [2, 35.7, 517, 576.2, 736.5],
  },
] as const satisfies readonly Record<string, Area>[];

const SYSTEM_COLUMNS = [
  ["product", 50.2, 126.0, "System and product"],
  ["usedFor", 128.2, 179.2, "Used for"],
  ["department", 180.7, 234.7, "Department or function"],
  ["users", 236.2, 267.7, "Users"],
  ["start", 270.0, 306.7, "Start"],
  ["end", 309.0, 345.7, "End"],
  ["exportSize", 348.0, 384.7, "Export size"],
  ["contents", 386.2, 474.0, "What is in it"],
  ["canExport", 475.5, 521.2, "Can it export?"],
  ["notes", 522.7, 584.2, "Notes"],
] as const satisfies readonly (readonly [keyof IntakeSystem, number, number, string])[];
const SYSTEM_ROW_TOPS = [248.2, 274.5, 300.0, 326.2, 352.5, 378.0, 404.2, 430.5, 456.0, 482.2];
const SYSTEM_ROW_HEIGHT = 22.5;

/** Checkbox squares: [page index, x0, top, x1, bottom], in the order of each question's options. */
const CHECKBOXES = {
  status: [[0, 42.4, 457.1, 47.6, 463.1], [0, 97.1, 457.1, 102.4, 463.1], [0, 163.1, 457.1, 168.4, 463.1], [0, 244.1, 457.1, 249.4, 463.1]],
  revenue: [[0, 42.4, 508.1, 47.6, 514.1], [0, 98.6, 508.1, 103.9, 514.1], [0, 156.4, 508.1, 162.4, 514.1], [0, 218.6, 508.1, 223.9, 514.1], [0, 283.9, 508.1, 289.1, 514.1], [0, 350.6, 508.1, 355.9, 514.1], [0, 419.6, 508.1, 424.9, 514.1], [0, 468.4, 508.1, 473.6, 514.1]],
  planningCycles: [[0, 42.4, 553.1, 47.6, 558.4], [0, 129.4, 553.1, 134.6, 558.4], [0, 203.6, 553.1, 208.9, 558.4], [0, 275.6, 553.1, 280.9, 558.4], [0, 364.1, 553.1, 370.1, 558.4]],
  customerTypes: [[0, 42.4, 670.1, 47.6, 675.4], [0, 80.6, 670.1, 85.9, 675.4], [0, 119.6, 670.1, 124.9, 675.4], [0, 180.4, 670.1, 186.4, 675.4]],
  licensingReadiness: [[1, 42.4, 361.9, 47.6, 367.1], [1, 141.4, 361.9, 146.6, 367.1], [1, 261.4, 361.9, 267.4, 367.1], [1, 345.4, 361.9, 350.6, 367.1]],
  transfer: [[1, 42.4, 406.1, 47.6, 411.4], [1, 106.9, 406.1, 112.9, 411.4], [1, 168.4, 406.1, 173.6, 411.4], [1, 232.1, 406.1, 237.4, 411.4]],
  exportAbility: [[1, 322.1, 406.1, 327.4, 411.4], [1, 358.9, 406.1, 364.9, 411.4], [1, 442.1, 406.1, 447.4, 411.4], [1, 506.6, 406.1, 511.9, 411.4]],
  codebase: [[3, 42.4, 540.4, 47.6, 545.6], [3, 77.6, 540.4, 82.9, 545.6], [3, 127.9, 540.4, 133.9, 545.6]],
  formerEmployeeData: [[3, 322.1, 540.4, 327.4, 545.6], [3, 362.6, 540.4, 367.9, 545.6], [3, 427.9, 540.4, 433.1, 545.6], [3, 476.6, 540.4, 482.6, 545.6]],
} as const satisfies Partial<Record<keyof typeof CHOICE_FIELDS | keyof typeof MULTI_CHOICE_FIELDS, readonly Area[]>>;

/**
 * Font sizes tried in turn, down to the smallest that still reads well on
 * paper; past that, text is cut and continued at the end.
 */
const BOX_SIZES = [8, 7.5, 7, 6.5, 6];
const CELL_SIZES = [7, 6.5, 6, 5.5, 5];

/** An answer that didn't fit, printed in full on the continued pages. */
type Overflow = { label: string; text: string };

/** Letters that have no accent-free decomposition but an obvious ASCII stand-in. */
const LOOKALIKES: Record<string, string> = { ł: "l", Ł: "L", đ: "d", Đ: "D", ħ: "h", Ħ: "H", ı: "i" };

/**
 * Helvetica only covers Western European text, so other characters become
 * their accent-free form, a lookalike, or "?". The email and stored copy keep
 * the exact text.
 */
function toWinAnsi(text: string, supported: Set<number>): string {
  let out = "";
  const normalized = text
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    // Invisible joiners and emoji variation selectors.
    .replace(/[\u200B-\u200D\uFE0E\uFE0F]/g, "");
  for (const char of normalized) {
    if (LOOKALIKES[char]) {
      out += LOOKALIKES[char];
      continue;
    }
    if (char === "\n" || supported.has(char.codePointAt(0)!)) {
      out += char;
      continue;
    }
    const base = char.normalize("NFKD").replace(/\p{M}/gu, "");
    out += base && [...base].every((c) => supported.has(c.codePointAt(0)!)) ? base : "?";
  }
  return out;
}

/** Wraps text to `width`, keeping its line breaks and splitting words too long for a line. */
function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const fits = (line: string) => font.widthOfTextAtSize(line, size) <= width;
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/ +/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (fits(candidate)) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      let rest = word;
      while (!fits(rest)) {
        let cut = rest.length - 1;
        while (cut > 1 && !fits(rest.slice(0, cut))) cut--;
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      line = rest;
    }
    lines.push(line);
  }
  while (lines.length > 1 && !lines[lines.length - 1]) lines.pop();
  return lines;
}

class Filler {
  readonly overflow: Overflow[] = [];

  constructor(
    private readonly pages: PDFPage[],
    private readonly font: PDFFont,
  ) {}

  /** Writes text into an area, shrinking it to fit; returns false if it had to be cut short. */
  text(area: Area, raw: string, label: string, options: { cell?: boolean } = {}): boolean {
    const text = raw.trim();
    if (!text) return true;
    const [pageIndex, x0, top, x1, bottom] = area;
    const sizes = options.cell ? CELL_SIZES : BOX_SIZES;
    const marker = options.cell ? " …" : " … (continued at the end)";
    const width = x1 - x0;
    const height = bottom - top;

    let size = sizes[sizes.length - 1];
    let lines: string[] = [];
    let fitted = false;
    for (const candidate of sizes) {
      const wrapped = wrap(text, this.font, candidate, width);
      if (wrapped.length * candidate * 1.2 <= height + candidate * 0.2) {
        size = candidate;
        lines = wrapped;
        fitted = true;
        break;
      }
    }

    if (!fitted) {
      const lineHeight = size * 1.2;
      const maxLines = Math.max(1, Math.floor((height + size * 0.2) / lineHeight));
      lines = wrap(text, this.font, size, width).slice(0, maxLines);
      let kept = lines[maxLines - 1] ?? "";
      while (kept && this.font.widthOfTextAtSize(kept + marker, size) > width) {
        kept = kept.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = kept + marker;
      this.overflow.push({ label, text });
    }

    const lineHeight = size * 1.2;
    const blockHeight = lines.length * lineHeight;
    // Table cells centre their text; boxes start under their label.
    const start = options.cell ? top + (height - blockHeight) / 2 : top;
    lines.forEach((line, index) => {
      this.pages[pageIndex].drawText(line, {
        x: x0,
        y: PAGE_HEIGHT - (start + size * 0.95 + index * lineHeight),
        size,
        font: this.font,
        color: INK,
      });
    });
    return fitted;
  }

  /** Draws a tick in a checkbox square. */
  tick([pageIndex, x0, top, x1, bottom]: Area) {
    const w = x1 - x0;
    const h = bottom - top;
    const y = (t: number) => PAGE_HEIGHT - t;
    const page = this.pages[pageIndex];
    const corner = { x: x0 + w * 0.4, y: y(bottom - h * 0.1) };
    page.drawLine({ start: { x: x0 + w * 0.05, y: y(top + h * 0.5) }, end: corner, thickness: 1.2, color: INK });
    page.drawLine({ start: corner, end: { x: x1 + w * 0.35, y: y(top - h * 0.35) }, thickness: 1.2, color: INK });
  }

  ticks(squares: readonly Area[], options: readonly string[], chosen: readonly string[]) {
    options.forEach((option, index) => {
      if (chosen.includes(option)) this.tick(squares[index]);
    });
  }
}

function systemLines(system: IntakeSystem): string {
  const parts: [string, string][] = [
    ["Department or function", system.department],
    ["Users", system.users],
    ["Dates", system.start || system.end ? `${system.start || "?"} to ${system.end || "?"}` : ""],
    ["Export size", system.exportSize],
    ["What is in it", system.contents],
    ["Can it export?", system.canExport],
    ["Notes", system.notes],
  ];
  return parts
    .filter(([, value]) => value.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`)
    .join("\n");
}

/** Appends pages listing everything that didn't fit, in full. */
function addContinuedPages(doc: PDFDocument, font: PDFFont, bold: PDFFont, company: string, items: Overflow[]) {
  const margin = 48;
  const width = PAGE_WIDTH - margin * 2;
  const size = 8.5;
  const lineHeight = size * 1.35;
  let page: PDFPage | undefined;
  let y = 0;

  const newPage = () => {
    page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    page.drawText("AiPi Data Inventory Form, continued", { x: margin, y: PAGE_HEIGHT - 56, size: 13, font: bold, color: NAVY });
    page.drawText(`${company}. Answers that did not fit in their box on the form, in full.`, {
      x: margin,
      y: PAGE_HEIGHT - 72,
      size: 8,
      font,
      color: MUTED,
    });
    y = PAGE_HEIGHT - 100;
  };
  const line = (text: string, lineFont: PDFFont, color = INK) => {
    if (!page || y < margin + lineHeight) newPage();
    page!.drawText(text, { x: margin, y, size, font: lineFont, color });
    y -= lineHeight;
  };

  for (const item of items) {
    if (page && y < margin + lineHeight * 3) newPage();
    line(item.label, bold, NAVY);
    for (const text of wrap(item.text, font, size, width)) line(text, font);
    y -= lineHeight * 0.6;
  }
}

/** Returns the filled-in Data Inventory Form for a submission, as PDF bytes. */
export async function fillInventoryPdf(data: IntakeData): Promise<Uint8Array> {
  const doc = await PDFDocument.load(Buffer.from(INVENTORY_TEMPLATE_BASE64, "base64"), { updateMetadata: false });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const supported = new Set(font.getCharacterSet());
  const clean = (text: string) => toWinAnsi(text, supported);
  const fill = new Filler(doc.getPages(), font);

  // Free-text boxes, labelled for the continued pages as on the form.
  const labels: Partial<Record<TextField, string>> = {
    companyName: "Company name", website: "Website", contactName: "Primary contact name", role: "Role",
    email: "Email", phone: "Phone", legalEntity: "Legal entity", sector: "Sector or industry",
    headquarters: "Headquarters city and state", otherOffices: "Other offices", yearFounded: "Year founded",
    closedDetails: "If no longer operating", planningNotes: "Planning cycles: who takes part and where plans and results are kept",
    whoYouServe: "Who you serve", clientsByCountry: "Clients by country", employeeLocations: "Where employees are based",
    languages: "Language of records", pitch: "How you market your company to clients or investors",
    productsServices: "Products and services", totalVolume: "Total data volume",
  };
  for (const [field, area] of Object.entries(TEXT_AREAS) as [TextField, Area][]) {
    fill.text(area, clean(data[field]), labels[field] ?? field);
  }
  fill.text(COUNTRY_AREA, clean(data.country), "Country");

  // Tick boxes.
  for (const field of ["status", "revenue", "licensingReadiness", "transfer", "exportAbility", "codebase", "formerEmployeeData"] as const) {
    fill.ticks(CHECKBOXES[field], CHOICE_FIELDS[field], [data[field]]);
  }
  for (const field of ["planningCycles", "customerTypes"] as const) {
    fill.ticks(CHECKBOXES[field], MULTI_CHOICE_FIELDS[field], data[field]);
  }
  fill.text(CODEBASE_SIZE_AREA, clean(data.codebaseSize), "Codebase available: rough size", { cell: true });

  // 5 Headline numbers: team size table.
  TEAM_ROWS.forEach((row, rowIndex) => {
    TEAM_COLUMNS.forEach((column, columnIndex) => {
      const [x0, x1] = TEAM_CELL_COLUMNS[columnIndex];
      const top = TEAM_CELL_TOPS[rowIndex];
      fill.text(
        [1, x0 + 5, top + 2, x1 - 5, top + CELL_HEIGHT - 2],
        clean(data[`${row.key}${column.key}`]),
        `Team size: ${row.label}, ${column.label}`,
        { cell: true },
      );
    });
  });

  // Track record: the form has 4 rows; any 5th goes on the continued pages.
  const trackRecord = data.trackRecord.filter((row) => rowHasAnswers(row));
  trackRecord.forEach((row, index) => {
    if (index >= TRACK_RECORD_TOPS.length) {
      fill.overflow.push({
        label: `Track record, row ${index + 1}`,
        text: clean(`${row.measure || "?"}: ${row.number || "?"} (${row.period || "?"})`),
      });
      return;
    }
    const top = TRACK_RECORD_TOPS[index];
    for (const [key, x0, x1, label] of TRACK_RECORD_COLUMNS) {
      fill.text([1, x0 + 6, top + 2, x1 - 6, top + CELL_HEIGHT - 2], clean(row[key]), `Track record, row ${index + 1}: ${label}`, { cell: true });
    }
  });

  // 6 Two common workflows.
  data.workflows.forEach((workflow, index) => {
    const areas = WORKFLOW_AREAS[index];
    if (!areas) return;
    const name = `Workflow ${index + 1}`;
    fill.text(areas.timesPerYear, clean(workflow.timesPerYear), `${name}: times a year`, { cell: true });
    fill.text(areas.hoursEach, clean(workflow.hoursEach), `${name}: hours each`, { cell: true });
    fill.text(areas.typicalValue, clean(workflow.typicalValue), `${name}: typical value`, { cell: true });
    fill.text(areas.description, clean(workflow.description), `${name}: description`);
  });

  // 7 Systems. Row 1 is printed as email, so the first email system goes
  // there and the rest follow in order; rows past 10 go on continued pages.
  const systems = data.systems.filter(systemHasAnswers);
  const emailIndex = systems.findIndex((system) => system.usedFor.trim().toLowerCase() === "email");
  const rows: (IntakeSystem | null)[] = [emailIndex >= 0 ? systems[emailIndex] : null, ...systems.filter((_, index) => index !== emailIndex)];
  rows.forEach((system, rowIndex) => {
    if (!system) return;
    const name = `System ${rowIndex + 1}: ${system.product.trim() || "(no product given)"} (used for: ${system.usedFor.trim() || "?"})`;
    if (rowIndex >= SYSTEM_ROW_TOPS.length) {
      fill.overflow.push({ label: clean(name), text: clean(systemLines(system)) || "(no other details)" });
      return;
    }
    const top = SYSTEM_ROW_TOPS[rowIndex];
    for (const [key, x0, x1, label] of SYSTEM_COLUMNS) {
      // Row 1's "Used for" cell already says "Email".
      if (rowIndex === 0 && key === "usedFor") continue;
      fill.text([3, x0 + 3, top + 2, x1 - 3, top + SYSTEM_ROW_HEIGHT - 2], clean(system[key]), `${clean(name)}: ${label}`, { cell: true });
    }
  });

  if (fill.overflow.length) {
    addContinuedPages(doc, font, bold, clean(data.companyName.trim()), fill.overflow);
  }

  const company = clean(data.companyName.trim());
  doc.setTitle(`AiPi Data Inventory Form - ${company}`);
  doc.setAuthor(clean(data.contactName.trim()));
  doc.setCreator("aipisolutions.com");
  doc.setProducer("aipisolutions.com");
  doc.setCreationDate(new Date());
  doc.setModificationDate(new Date());
  return doc.save();
}

/** An ASCII file name for the attachment, e.g. "AiPi Data Inventory - Acme Inc.pdf". */
export function inventoryPdfFilename(companyName: string): string {
  const name = companyName
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^A-Za-z0-9 .,&()-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  return `AiPi Data Inventory - ${name || "Submission"}.pdf`;
}
