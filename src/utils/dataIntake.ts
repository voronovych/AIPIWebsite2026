/**
 * Data inventory form: the questions, option lists, the shape of a
 * submission, and its validation rules. Shared by the form, which checks each
 * step before moving on, and the server action, which re-checks everything
 * because server functions accept direct POSTs.
 *
 * Questions and wording follow the "AiPi - Data Inventory Form" PDF, one
 * step per section. Only the contact basics and the confidentiality
 * acknowledgement are required; estimates and "not sure" are fine elsewhere.
 */

export const STEPS = [
  { title: "Contact", short: "Contact" },
  { title: "Company", short: "Company" },
  { title: "The firm in your words", short: "In your words" },
  { title: "Licensing and export", short: "Licensing" },
  { title: "Headline numbers", short: "Numbers" },
  { title: "Two common workflows", short: "Workflows" },
  { title: "Systems", short: "Systems" },
] as const;

/** Where the company is told to write with questions or changes. */
export const CONTACT_ADDRESS = "mozmen@aipisolutions.com";

export const MAX_SYSTEMS = 150;
export const MAX_TRACK_RECORD = 5;
export const WORKFLOW_COUNT = 2;
export const PRESENT = "Present";

/**
 * Longest accepted value for each free-text field. The inputs enforce these
 * and the server trims to them, so nothing is cut off without the visitor
 * seeing it.
 */
export const MAX_LENGTH = {
  // 1 Contact
  companyName: 200,
  website: 300,
  contactName: 200,
  role: 200,
  email: 254,
  phone: 50,
  // 2 Company
  legalEntity: 500,
  sector: 200,
  headquarters: 200,
  otherOffices: 1000,
  yearFounded: 20,
  closedDetails: 1000,
  planningNotes: 2000,
  whoYouServe: 2000,
  clientsByCountry: 2000,
  employeeLocations: 1000,
  languages: 1000,
  // 3 The firm in your words
  pitch: 5000,
  productsServices: 5000,
  // 5 Headline numbers: team size table, `${row}${column}`
  fullTimeToday: 100,
  fullTimePeak: 100,
  fullTimeTotal: 100,
  fullTimeUs: 100,
  deskToday: 100,
  deskPeak: 100,
  deskTotal: 100,
  deskUs: 100,
  contractorsToday: 100,
  contractorsPeak: 100,
  contractorsTotal: 100,
  contractorsUs: 100,
  // 7 Systems
  codebaseSize: 200,
  totalVolume: 1000,
} as const;

export const TRACK_RECORD_MAX_LENGTH = {
  measure: 200,
  number: 100,
  period: 100,
} as const;

export const WORKFLOW_MAX_LENGTH = {
  timesPerYear: 100,
  hoursEach: 100,
  typicalValue: 200,
  description: 5000,
} as const;

export const SYSTEM_MAX_LENGTH = {
  product: 200,
  usedFor: 200,
  department: 200,
  users: 50,
  start: 20,
  end: 20,
  exportSize: 100,
  contents: 1000,
  canExport: 200,
  notes: 1000,
} as const;

export const TEAM_ROWS = [
  { key: "fullTime", label: "Full-time employees" },
  { key: "desk", label: "Of which desk-based" },
  { key: "contractors", label: "Contractors" },
] as const;

export const TEAM_COLUMNS = [
  { key: "Today", label: "Today" },
  { key: "Peak", label: "At peak, and roughly when" },
  { key: "Total", label: "Total over history" },
  { key: "Us", label: "% in the US, today" },
] as const;

export const COUNTRIES: readonly string[] = [
  "United States",
  "Canada",
  "United Kingdom",
  "India",
  "Australia",
  "Germany",
  "France",
  "Mexico",
  "Brazil",
  "Afghanistan",
  "Albania",
  "Algeria",
  "Andorra",
  "Angola",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Bangladesh",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bhutan",
  "Bolivia",
  "Bosnia and Herzegovina",
  "Botswana",
  "Brunei",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Colombia",
  "Comoros",
  "Congo",
  "Costa Rica",
  "Côte d'Ivoire",
  "Croatia",
  "Cuba",
  "Cyprus",
  "Czechia",
  "Democratic Republic of the Congo",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini",
  "Ethiopia",
  "Fiji",
  "Finland",
  "Gabon",
  "Gambia",
  "Georgia",
  "Ghana",
  "Greece",
  "Grenada",
  "Guatemala",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Honduras",
  "Hong Kong",
  "Hungary",
  "Iceland",
  "Indonesia",
  "Iran",
  "Iraq",
  "Ireland",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Kosovo",
  "Kuwait",
  "Kyrgyzstan",
  "Laos",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Mauritania",
  "Mauritius",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Morocco",
  "Mozambique",
  "Myanmar",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "North Korea",
  "North Macedonia",
  "Norway",
  "Oman",
  "Pakistan",
  "Palau",
  "Palestine",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Poland",
  "Portugal",
  "Puerto Rico",
  "Qatar",
  "Romania",
  "Russia",
  "Rwanda",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "São Tomé and Príncipe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Korea",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Sweden",
  "Switzerland",
  "Syria",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Türkiye",
  "Turkmenistan",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

const INDUSTRY_GROUPS: readonly {
  group: string;
  options: readonly string[];
}[] = [
  {
    group: "Operations & Industry",
    options: [
      "Manufacturing & industrials",
      "Transport & logistics",
      "Construction & real estate",
      "Professional services (accounting, legal, consulting)",
      "Financial services & insurance",
      "Consumer & retail",
      "Hospitality & food",
      "Energy & utilities",
      "Agriculture",
      "Other operations & industry",
    ],
  },
  {
    group: "Software & Technology",
    options: [
      "Software & IT",
      "SaaS products",
      "Agencies & dev shops",
      "IT services & consulting",
      "Hardware & devices",
      "Data & infrastructure",
      "Other software & technology",
    ],
  },
  {
    group: "Healthcare & Life Sciences",
    options: [
      "Healthcare",
      "Providers & clinics",
      "Dental & veterinary",
      "Payers & insurers",
      "Diagnostics & imaging",
      "Life sciences & pharma",
      "Other healthcare & life sciences",
    ],
  },
  {
    group: "Media, Education & Public Sector",
    options: [
      "Media & publishing",
      "Marketing & advertising",
      "Telecommunications",
      "Education",
      "Government & public sector",
      "Nonprofit",
      "Other",
    ],
  },
];

/** Suggestions for the free-text "Sector or industry" field. */
export const SECTOR_SUGGESTIONS: readonly string[] = INDUSTRY_GROUPS.flatMap(
  (group) => group.options,
).filter((option) => !option.startsWith("Other"));

/** Named products, used only as name suggestions. */
const SYSTEM_CATALOG: readonly {
  category: string;
  items: readonly string[];
}[] = [
  {
    category: "Accounting & finance",
    items: [
      "QuickBooks",
      "Avalara",
      "Bill.com",
      "Brex",
      "Expensify",
      "FreshBooks",
      "Melio",
      "Ramp",
      "Sage",
      "SAP Concur",
      "Wave Accounting",
      "Xero",
      "Zoho Books",
      "Other accounting or finance system",
    ],
  },
  {
    category: "Claims & revenue cycle",
    items: [
      "Waystar",
      "Availity",
      "Change Healthcare",
      "Payer contracts",
      "Tebra (Kareo)",
      "Other claims or RCM platform",
    ],
  },
  {
    category: "Clinical & practice systems",
    items: [
      "Dictation / scribe audio",
      "Epic",
      "athenahealth",
      "Dentrix",
      "e-Prescribing",
      "eClinicalWorks",
      "ezyVet",
      "MEDITECH",
      "NextGen Healthcare",
      "Open Dental",
      "Oracle Health (Cerner)",
      "Patient portal",
      "Veradigm (Allscripts)",
      "Other EHR or practice management system",
    ],
  },
  {
    category: "Code & engineering",
    items: [
      "GitHub",
      "GitLab",
      "Self-hosted Git",
      "Azure DevOps",
      "Bitbucket",
      "CI/CD logs",
      "CircleCI",
      "Jenkins",
      "Other code repository",
    ],
  },
  {
    category: "Custom & legacy",
    items: [
      "Homegrown internal system",
      "Microsoft Access",
      "Spreadsheets nobody replaced",
      "AS/400 or mainframe",
      "FileMaker",
      "Other custom or legacy system",
    ],
  },
  {
    category: "Databases & warehouses",
    items: [
      "PostgreSQL",
      "Amazon Redshift",
      "Amazon S3",
      "Databricks",
      "Google BigQuery",
      "Microsoft SQL Server",
      "MongoDB",
      "MySQL",
      "Oracle Database",
      "Snowflake",
      "Other database or warehouse",
    ],
  },
  {
    category: "ERP & business management",
    items: [
      "Acumatica",
      "Epicor",
      "Infor",
      "Microsoft Dynamics 365",
      "NetSuite",
      "Odoo",
      "Oracle ERP",
      "Sage Intacct",
      "SAP",
      "SYSPRO",
      "Other ERP system",
    ],
  },
  {
    category: "Field service & construction",
    items: [
      "ServiceTitan",
      "Autodesk Construction Cloud",
      "Bluebeam",
      "Buildertrend",
      "Housecall Pro",
      "Jobber",
      "Procore",
      "Other field service or construction system",
    ],
  },
  {
    category: "Files, documents & communication",
    items: [
      "Slack",
      "Email archive",
      "Google Workspace",
      "Microsoft 365",
      "Notion",
      "On-prem file server",
      "Scanned paper archive",
      "Adobe Acrobat",
      "Box",
      "Canva",
      "Confluence",
      "DocuSign",
      "Dropbox",
      "Evernote",
      "Figma",
      "Google Drive",
      "Google Meet",
      "Microsoft Teams",
      "Miro",
      "OneDrive",
      "SharePoint",
      "Webex",
      "Zoom",
      "Other file storage or comms tool",
    ],
  },
  {
    category: "Fleet, transport & logistics",
    items: [
      "Flexport",
      "Geotab",
      "McLeod Software",
      "Motive",
      "Samsara",
      "Other fleet or logistics system",
    ],
  },
  {
    category: "Imaging & diagnostics",
    items: [
      "Sectra PACS",
      "Whole-slide pathology images",
      "Fujifilm Synapse",
      "Radiology reporting system",
      "Other PACS or imaging archive",
    ],
  },
  {
    category: "Inventory, warehouse & procurement",
    items: [
      "Blue Yonder",
      "Cin7",
      "Coupa",
      "Fishbowl Inventory",
      "Katana",
      "Manhattan Associates",
      "SAP Ariba",
      "ShipStation",
      "Zoho Inventory",
      "Other inventory or warehouse system",
    ],
  },
  {
    category: "Manufacturing & design",
    items: [
      "SolidWorks",
      "Altium Designer",
      "AutoCAD",
      "MES (manufacturing execution)",
      "Onshape",
      "Plex",
      "Tulip",
      "Other CAD or manufacturing system",
    ],
  },
  {
    category: "People & payroll",
    items: [
      "ADP",
      "BambooHR",
      "Deel",
      "Greenhouse",
      "Gusto",
      "Justworks",
      "Lever",
      "Paychex",
      "Rippling",
      "TriNet",
      "UKG",
      "Workday",
      "Other payroll or HR system",
    ],
  },
  {
    category: "Point of sale, payments & e-commerce",
    items: [
      "Square",
      "Toast",
      "Adobe Commerce (Magento)",
      "Amazon Seller Central",
      "BigCommerce",
      "Clover",
      "Etsy",
      "Lightspeed",
      "PayPal",
      "Shopify",
      "Stripe",
      "WooCommerce",
      "Other POS or payments system",
    ],
  },
  {
    category: "Production & monitoring",
    items: [
      "Sentry",
      "PagerDuty",
      "Datadog",
      "Elastic",
      "Grafana",
      "New Relic",
      "Splunk",
      "Other monitoring or logging tool",
    ],
  },
  {
    category: "Projects & work tracking",
    items: [
      "Jira",
      "Linear",
      "Airtable",
      "Asana",
      "Basecamp",
      "ClickUp",
      "monday.com",
      "Smartsheet",
      "Trello",
      "Wrike",
      "Other project or work tracking tool",
    ],
  },
  {
    category: "Research & life sciences",
    items: [
      "Clinical trial data",
      "Illumina sequencing data",
      "Benchling",
      "LabWare LIMS",
      "Medidata Rave",
      "REDCap",
      "Registry data",
      "Veeva Vault",
      "Wearable / sensor data",
      "Other LIMS or research system",
    ],
  },
  {
    category: "Sales, marketing & support",
    items: [
      "Constant Contact",
      "Freshdesk",
      "Gong",
      "HubSpot",
      "Intercom",
      "Klaviyo",
      "Mailchimp",
      "Pipedrive",
      "Salesforce",
      "Twilio",
      "Zendesk",
      "Zoho CRM",
      "Other CRM or support system",
    ],
  },
];

/** Product names suggested in each system's "System and product" field. */
export const SYSTEM_SUGGESTIONS: readonly string[] = [
  ...new Set(
    SYSTEM_CATALOG.flatMap((group) => group.items).filter(
      (item) => !item.startsWith("Other "),
    ),
  ),
];

export const STATUS_OPTIONS: readonly string[] = [
  "Operating",
  "Winding down",
  "No longer operating",
  "Not sure",
];

export const REVENUE_OPTIONS: readonly string[] = [
  "Under $1M",
  "$1M to $5M",
  "$5M to $10M",
  "$10M to $25M",
  "$25M to $50M",
  "$50M to $100M",
  "$100M+",
  "Prefer not to say",
];

export const NO_PLANNING = "None of these";

export const PLANNING_OPTIONS: readonly string[] = [
  "Annual budget or plan",
  "Quarterly targets",
  "Monthly reviews",
  "Weekly team meetings",
  NO_PLANNING,
];

export const CUSTOMER_TYPE_OPTIONS: readonly string[] = [
  "B2B",
  "B2C",
  "Government",
  "Mixed",
];

export const LICENSING_OPTIONS: readonly string[] = [
  "Ready to discuss licensing",
  "Interested, internal review needed",
  "Exploring or not sure",
  "Not available for licensing",
];

export const TRANSFER_OPTIONS: readonly string[] = [
  "Within a week",
  "2 to 4 weeks",
  "Over a month",
  "Not sure",
];

export const EXPORT_ABILITY_OPTIONS: readonly string[] = [
  "Yes",
  "With some guidance",
  "We need help",
  "Not sure",
];

export const CODEBASE_OPTIONS: readonly string[] = ["No", "Not sure", "Yes"];

export const FORMER_EMPLOYEE_DATA_OPTIONS: readonly string[] = [
  "Kept",
  "Partly deleted",
  "Deleted",
  "Not sure",
];

/** Single-answer questions: each value must be empty or one of its options. */
export const CHOICE_FIELDS = {
  country: COUNTRIES,
  status: STATUS_OPTIONS,
  revenue: REVENUE_OPTIONS,
  licensingReadiness: LICENSING_OPTIONS,
  transfer: TRANSFER_OPTIONS,
  exportAbility: EXPORT_ABILITY_OPTIONS,
  codebase: CODEBASE_OPTIONS,
  formerEmployeeData: FORMER_EMPLOYEE_DATA_OPTIONS,
} as const;

/** Tick-all-that-apply questions. */
export const MULTI_CHOICE_FIELDS = {
  planningCycles: PLANNING_OPTIONS,
  customerTypes: CUSTOMER_TYPE_OPTIONS,
} as const;

export type TrackRecordRow = Record<keyof typeof TRACK_RECORD_MAX_LENGTH, string>;
export type Workflow = Record<keyof typeof WORKFLOW_MAX_LENGTH, string>;
export type IntakeSystem = Record<keyof typeof SYSTEM_MAX_LENGTH, string>;

export type TextField = keyof typeof MAX_LENGTH;
export type ChoiceField = keyof typeof CHOICE_FIELDS;
export type MultiChoiceField = keyof typeof MULTI_CHOICE_FIELDS;

export type IntakeData = Record<TextField | ChoiceField, string> &
  Record<MultiChoiceField, string[]> & {
    trackRecord: TrackRecordRow[];
    workflows: Workflow[];
    systems: IntakeSystem[];
    consent: boolean;
  };

export type IntakeField = keyof IntakeData;

export type FieldError = {
  field: IntakeField;
  message: string;
  /** Element to focus when it isn't the field's own input. */
  focusId?: string;
  /** Row the error belongs to, for list fields. */
  index?: number;
};

/** The PDF's "Systems to think through" prompts. */
export const SYSTEM_PROMPTS: readonly { usedFor: string; examples: string }[] = [
  { usedFor: "Email", examples: "Outlook, Gmail" },
  { usedFor: "Files and documents", examples: "SharePoint, Google Drive" },
  { usedFor: "Chat", examples: "Teams, Slack" },
  { usedFor: "Work management", examples: "Asana, Jira, Monday" },
  { usedFor: "Knowledge management", examples: "Confluence, Notion" },
  { usedFor: "BI and analytics", examples: "Power BI, Tableau" },
  { usedFor: "Legal system of record", examples: "iManage, Clio" },
  { usedFor: "Core operating software", examples: "POS, field service, lab" },
  { usedFor: "Accounting and AP", examples: "QuickBooks, Xero, NetSuite" },
  { usedFor: "Banking and treasury", examples: "Statements, card portals" },
  { usedFor: "CRM and sales", examples: "Salesforce, HubSpot" },
  { usedFor: "Payments and billing", examples: "Stripe, Square" },
  { usedFor: "HR and payroll", examples: "Workday, ADP, Gusto" },
  { usedFor: "Support and ticketing", examples: "Zendesk, Intercom" },
  { usedFor: "Phone and call recording", examples: "RingCentral, Aircall" },
  { usedFor: "Marketing and ads", examples: "Google Ads, Mailchimp" },
  { usedFor: "Reviews and reputation", examples: "Google, Trustpilot" },
  { usedFor: "Website and ecommerce", examples: "Shopify, your own app" },
  { usedFor: "Inventory and logistics", examples: "ShipStation, Samsara" },
  { usedFor: "Contracts and e-signature", examples: "DocuSign, Ironclad" },
  { usedFor: "Industry portals", examples: "Regulator or permit portals" },
  { usedFor: "Legacy systems", examples: "Old servers and databases" },
  { usedFor: "Paper archives", examples: "Scans, boxes in storage" },
  { usedFor: "Code", examples: "GitHub, GitLab, Bitbucket" },
];

/** The PDF's example rows, shown above the systems list. */
export const SYSTEM_EXAMPLES: readonly IntakeSystem[] = [
  {
    product: "QuickBooks Online",
    usedFor: "Accounting",
    department: "Finance",
    users: "4",
    start: "2019-01",
    end: "2024-09",
    exportSize: "35 GB",
    contents: "Invoices, POs, payments, general ledger",
    canExport: "Yes, CSV",
    notes: "Older years in Desktop",
  },
  {
    product: "Microsoft Outlook",
    usedFor: "Email",
    department: "All departments",
    users: "40",
    start: "2015-03",
    end: PRESENT,
    exportSize: "120 GB",
    contents: "1.2M emails across 40 mailboxes, with attachments",
    canExport: "Yes, PST",
    notes: "Includes former staff mailboxes",
  },
  {
    product: "SharePoint",
    usedFor: "Files and documents",
    department: "All departments",
    users: "55",
    start: "2017-06",
    end: PRESENT,
    exportSize: "2.4 TB",
    contents: "310K files: contracts, models, decks, reports",
    canExport: "Yes, folder export",
    notes: "Older files on a network drive",
  },
  {
    product: "Slack",
    usedFor: "Chat",
    department: "All departments",
    users: "50",
    start: "2018-02",
    end: PRESENT,
    exportSize: "15 GB",
    contents: "2.1M messages across 120 channels, with files",
    canExport: "Yes, JSON",
    notes: "Includes archived channels",
  },
];

const keysOf = <T extends object>(object: T) => Object.keys(object) as (keyof T & string)[];

function blankFields<K extends string>(keys: readonly K[]): Record<K, string> {
  return Object.fromEntries(keys.map((key) => [key, ""])) as Record<K, string>;
}

export const emptyTrackRecordRow = (): TrackRecordRow => blankFields(keysOf(TRACK_RECORD_MAX_LENGTH));
export const emptyWorkflow = (): Workflow => blankFields(keysOf(WORKFLOW_MAX_LENGTH));
export const emptySystem = (usedFor = ""): IntakeSystem => ({
  ...blankFields(keysOf(SYSTEM_MAX_LENGTH)),
  usedFor,
});

export const EMPTY_INTAKE: IntakeData = {
  ...blankFields(keysOf(MAX_LENGTH)),
  ...blankFields(keysOf(CHOICE_FIELDS)),
  planningCycles: [],
  customerTypes: [],
  trackRecord: [emptyTrackRecordRow(), emptyTrackRecordRow(), emptyTrackRecordRow()],
  workflows: [emptyWorkflow(), emptyWorkflow()],
  // The PDF's row 1 is always email.
  systems: [emptySystem("Email")],
  consent: false,
};

/** Which fields each step asks for, in the order they appear. */
export const STEP_FIELDS: readonly (readonly IntakeField[])[] = [
  ["companyName", "website", "contactName", "role", "email", "phone"],
  [
    "legalEntity", "sector", "country", "headquarters", "otherOffices", "yearFounded",
    "status", "closedDetails", "revenue", "planningCycles", "planningNotes",
    "whoYouServe", "clientsByCountry", "customerTypes", "employeeLocations", "languages",
  ],
  ["pitch", "productsServices"],
  ["licensingReadiness", "transfer", "exportAbility"],
  [
    ...TEAM_ROWS.flatMap((row) => TEAM_COLUMNS.map((column) => `${row.key}${column.key}` as TextField)),
    "trackRecord",
  ],
  ["workflows"],
  ["systems", "codebase", "codebaseSize", "formerEmployeeData", "totalVolume", "consent"],
];

function isBlank(value: string): boolean {
  return !value.trim();
}

/** True when any field of a list row is filled in, ignoring `ignore`. */
export function rowHasAnswers(row: Record<string, string>, ignore: readonly string[] = []): boolean {
  return Object.entries(row).some(([key, value]) => !ignore.includes(key) && !isBlank(value));
}

/** True when a system row has more than its pre-filled "Used for". */
export function systemHasAnswers(system: IntakeSystem): boolean {
  return rowHasAnswers(system, ["usedFor"]);
}

/** True when the visitor has answered anything on the step. */
export function stepHasAnswers(step: number, data: IntakeData): boolean {
  return STEP_FIELDS[step].some((field) => {
    if (field === "systems") return data.systems.some(systemHasAnswers);
    const value = data[field];
    if (typeof value === "boolean") return value;
    if (typeof value === "string") return !isBlank(value);
    return value.some((item) => (typeof item === "string" ? true : rowHasAnswers(item)));
  });
}

// ASCII only, with no stray dots or trailing punctuation: the address is
// used as the email's Reply-To, and SES rejects anything else.
const EMAIL_PATTERN =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
const DATE_PATTERN = /^(\d{4})(?:-(0[1-9]|1[0-2]))?$/;
const NOT_SURE = /^not sure$/i;

/** "YYYY" or "YYYY-MM" (1900 to this year) as a comparable month count, else null. */
function monthNumber(value: string): number | null {
  const match = DATE_PATTERN.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  if (year < 1900 || year > new Date().getFullYear()) return null;
  return year * 12 + (match[2] ? Number(match[2]) - 1 : 0);
}

/** Checks one system's dates; returns the problem and which date it's in. */
export function validateSystem(
  system: IntakeSystem,
  index: number,
): { message: string; key: "start" | "end" } | null {
  const product = system.product.trim();
  const name = `System ${index + 1}${product ? ` (${product})` : ""}`;
  const start = system.start.trim();
  const end = system.end.trim();
  const startMonth = monthNumber(start);
  const endMonth = monthNumber(end);

  if (start && !NOT_SURE.test(start) && startMonth === null) {
    return { key: "start", message: `${name}: write the start date as YYYY-MM, for example 2019-01.` };
  }
  if (end && !NOT_SURE.test(end) && end.toLowerCase() !== PRESENT.toLowerCase() && endMonth === null) {
    return { key: "end", message: `${name}: write the end date as YYYY-MM, or Present.` };
  }
  if (startMonth !== null && endMonth !== null && endMonth < startMonth) {
    return { key: "end", message: `${name}: the end date is before the start date.` };
  }
  return null;
}

function checkChoices(
  data: IntakeData,
  fields: readonly (ChoiceField | MultiChoiceField)[],
): FieldError | null {
  for (const field of fields) {
    if (field in CHOICE_FIELDS) {
      const value = data[field as ChoiceField];
      if (value && !CHOICE_FIELDS[field as ChoiceField].includes(value)) {
        return { field, message: "Please choose one of the listed options." };
      }
    } else {
      const values = data[field as MultiChoiceField];
      if (values.some((value) => !MULTI_CHOICE_FIELDS[field as MultiChoiceField].includes(value))) {
        return { field, message: "Please choose from the listed options." };
      }
    }
  }
  return null;
}

/** Returns the first problem on the given step, in the order fields appear. */
export function validateStep(step: number, data: IntakeData): FieldError | null {
  const fail = (field: IntakeField, message: string, extra: Partial<FieldError> = {}) => ({ field, message, ...extra });

  if (step === 0) {
    if (isBlank(data.companyName)) return fail("companyName", "Please add your company name.");
    if (isBlank(data.contactName)) return fail("contactName", "Please add the primary contact’s name.");
    const email = data.email.trim();
    if (email.length > MAX_LENGTH.email || !EMAIL_PATTERN.test(email)) {
      return fail("email", "Please enter a valid email address.");
    }
  }

  if (step === 1) {
    const country = checkChoices(data, ["country"]);
    if (country) return { ...country, message: "Please choose a country from the list." };
    const founded = data.yearFounded.trim();
    if (founded && !NOT_SURE.test(founded)) {
      const year = Number(founded);
      if (!/^\d{4}$/.test(founded) || year < 1600 || year > new Date().getFullYear()) {
        return fail("yearFounded", "Please write the year founded as four digits, for example 1998.");
      }
    }
    const choices = checkChoices(data, ["status", "revenue", "planningCycles", "customerTypes"]);
    if (choices) return choices;
    if (data.planningCycles.includes(NO_PLANNING) && data.planningCycles.length > 1) {
      return fail("planningCycles", `“${NO_PLANNING}” can’t be combined with other planning cycles.`);
    }
  }

  if (step === 3) {
    const choices = checkChoices(data, ["licensingReadiness", "transfer", "exportAbility"]);
    if (choices) return choices;
  }

  if (step === 4 && data.trackRecord.length > MAX_TRACK_RECORD) {
    return fail("trackRecord", `Please list at most ${MAX_TRACK_RECORD} numbers.`);
  }

  if (step === 5 && data.workflows.length !== WORKFLOW_COUNT) {
    return fail("workflows", "Please describe up to two workflows.");
  }

  if (step === 6) {
    if (data.systems.length > MAX_SYSTEMS) {
      return fail("systems", `Please list at most ${MAX_SYSTEMS} systems.`);
    }
    for (const [index, system] of data.systems.entries()) {
      const problem = validateSystem(system, index);
      if (problem) {
        return fail("systems", problem.message, { index, focusId: `di-system-${index}-${problem.key}` });
      }
    }
    const choices = checkChoices(data, ["codebase", "formerEmployeeData"]);
    if (choices) return choices;
    if (!data.consent) {
      return fail("consent", "Please tick the box to confirm you understand how AiPi treats these answers.");
    }
  }

  return null;
}

/** Validates every step, for the final server-side check. */
export function validateIntake(data: IntakeData): FieldError | null {
  for (let step = 0; step < STEPS.length; step++) {
    const error = validateStep(step, data);
    if (error) return error;
  }
  return null;
}
