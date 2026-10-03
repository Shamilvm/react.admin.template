import { sleep } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────

export const EMPLOYMENT_TYPES = ["full_time", "part_time", "contract", "intern"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const EMPLOYEE_STATUSES = ["active", "on_leave", "probation", "terminated"] as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];

export const WORK_MODES = ["onsite", "hybrid", "remote"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export interface Employee {
  id: string;
  employeeNo: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  departmentId: string;
  managerId: string | null;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  status: EmployeeStatus;
  hireDate: string;
  birthday: string;
  /** Annual base salary, USD. */
  salary: number;
  skills: string[];
  address: string;
  emergencyContact: { name: string; relation: string; phone: string };
}

export interface Department {
  id: string;
  name: string;
  headId: string;
  description: string;
  location: string;
  /** Annual people budget, USD. */
  budget: number;
  openRoles: number;
}

export const ATTENDANCE_CODES = ["present", "late", "remote", "absent", "leave", "holiday", "weekend"] as const;
export type AttendanceCode = (typeof ATTENDANCE_CODES)[number];

export interface AttendanceRow {
  employeeId: string;
  /** One code per day of the month. */
  days: AttendanceCode[];
}

export interface TodayCheckIn {
  employeeId: string;
  checkIn: string | null;
  checkOut: string | null;
  status: "present" | "late" | "remote" | "absent" | "leave";
  hours: number;
}

export const LEAVE_TYPES = ["annual", "sick", "personal", "parental", "unpaid"] as const;
export type LeaveType = (typeof LEAVE_TYPES)[number];
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  start: string;
  end: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  requestedAt: string;
}

export interface LeaveBalance {
  type: LeaveType;
  entitled: number;
  used: number;
  pending: number;
}

export type PayRunStatus = "draft" | "processing" | "paid";

export interface PayRun {
  id: string;
  period: string;
  periodStart: string;
  periodEnd: string;
  payDate: string;
  status: PayRunStatus;
  employees: number;
  gross: number;
  deductions: number;
  net: number;
}

export interface Payslip {
  id: string;
  runId: string;
  employeeId: string;
  basic: number;
  earnings: { key: "housing" | "transport" | "overtime" | "bonus"; amount: number }[];
  deductions: { key: "tax" | "social" | "health" | "retirement"; amount: number }[];
  workedDays: number;
  paidLeave: number;
}

export const JOB_STATUSES = ["open", "on_hold", "closed", "draft"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export interface JobOpening {
  id: string;
  title: string;
  departmentId: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  status: JobStatus;
  postedAt: string;
  salaryMin: number;
  salaryMax: number;
  hiringManagerId: string;
}

export const CANDIDATE_STAGES = ["applied", "screening", "interview", "offer", "hired"] as const;
export type CandidateStage = (typeof CANDIDATE_STAGES)[number];

export interface Candidate {
  id: string;
  name: string;
  email: string;
  jobId: string;
  stage: CandidateStage;
  rating: number;
  appliedAt: string;
  source: string;
  experience: number;
}

// ─── Seed: departments & people ──────────────────────────────────────

export const DEPARTMENTS: Department[] = [
  { id: "exec", name: "Executive", headId: "e1", description: "Company strategy and leadership.", location: "San Francisco", budget: 1_450_000, openRoles: 0 },
  { id: "eng", name: "Engineering", headId: "e2", description: "Builds and runs the product platform.", location: "San Francisco", budget: 3_200_000, openRoles: 3 },
  { id: "product", name: "Product", headId: "e3", description: "Roadmap, research and product strategy.", location: "New York", budget: 820_000, openRoles: 1 },
  { id: "design", name: "Design", headId: "e4", description: "Brand, UX and product design.", location: "Remote", budget: 610_000, openRoles: 1 },
  { id: "marketing", name: "Marketing", headId: "e5", description: "Demand generation, content and brand.", location: "New York", budget: 740_000, openRoles: 1 },
  { id: "sales", name: "Sales", headId: "e6", description: "New business and account management.", location: "Austin", budget: 1_180_000, openRoles: 2 },
  { id: "finance", name: "Finance", headId: "e7", description: "Accounting, FP&A and payroll.", location: "San Francisco", budget: 520_000, openRoles: 0 },
  { id: "hr", name: "People", headId: "e8", description: "Hiring, culture and employee experience.", location: "Remote", budget: 460_000, openRoles: 1 },
  { id: "ops", name: "Operations", headId: "e9", description: "Workplace, IT and customer support.", location: "Austin", budget: 690_000, openRoles: 0 },
];

type Seed = [
  name: string, title: string, dept: string, manager: string | null, location: string,
  type: EmploymentType, mode: WorkMode, status: EmployeeStatus, hired: string, birthday: string, salary: number, skills: string[],
];

const PEOPLE: Seed[] = [
  ["Olivia Carter", "Chief Executive Officer", "exec", null, "San Francisco, CA", "full_time", "onsite", "active", "2018-03-12", "1979-10-04", 285_000, ["Strategy", "Fundraising", "Leadership"]],
  ["Daniel Brooks", "VP of Engineering", "eng", "e1", "San Francisco, CA", "full_time", "hybrid", "active", "2019-01-07", "1984-06-18", 245_000, ["Architecture", "Hiring", "Go"]],
  ["Priya Nair", "Head of Product", "product", "e1", "New York, NY", "full_time", "hybrid", "active", "2019-08-19", "1987-10-11", 215_000, ["Roadmapping", "Discovery", "Analytics"]],
  ["Mateo Rossi", "Design Director", "design", "e1", "Lisbon, PT", "full_time", "remote", "active", "2020-02-03", "1988-02-27", 185_000, ["Design systems", "Figma", "Branding"]],
  ["Hannah Kim", "VP of Marketing", "marketing", "e1", "New York, NY", "full_time", "hybrid", "active", "2020-05-11", "1985-10-02", 198_000, ["Demand gen", "Brand", "SEO"]],
  ["Marcus Johnson", "VP of Sales", "sales", "e1", "Austin, TX", "full_time", "onsite", "active", "2019-11-18", "1982-12-09", 210_000, ["Enterprise sales", "Negotiation"]],
  ["Fatima Al-Sayed", "Finance Director", "finance", "e1", "San Francisco, CA", "full_time", "onsite", "active", "2020-09-14", "1986-10-21", 176_000, ["FP&A", "Audit", "NetSuite"]],
  ["Grace Liu", "Head of People", "hr", "e1", "Remote — Denver, CO", "full_time", "remote", "active", "2021-01-25", "1990-04-15", 158_000, ["Talent", "Culture", "HRIS"]],
  ["Samuel Okafor", "Operations Manager", "ops", "e1", "Austin, TX", "full_time", "onsite", "active", "2021-04-05", "1983-07-30", 132_000, ["Vendor management", "IT"]],
  ["Ethan Walker", "Engineering Manager", "eng", "e2", "San Francisco, CA", "full_time", "hybrid", "active", "2020-06-22", "1989-10-08", 192_000, ["TypeScript", "Mentoring"]],
  ["Aisha Rahman", "Senior Frontend Engineer", "eng", "e10", "Toronto, CA", "full_time", "remote", "active", "2021-03-15", "1993-01-19", 168_000, ["React", "TypeScript", "Accessibility"]],
  ["Lucas Meyer", "Backend Engineer", "eng", "e10", "Berlin, DE", "full_time", "remote", "on_leave", "2022-07-11", "1994-09-02", 142_000, ["Go", "PostgreSQL", "Kafka"]],
  ["Sophie Martin", "Frontend Engineer", "eng", "e10", "San Francisco, CA", "full_time", "hybrid", "active", "2023-02-06", "1996-11-23", 128_000, ["React", "CSS", "Testing"]],
  ["Noah Patel", "DevOps Engineer", "eng", "e2", "San Francisco, CA", "full_time", "onsite", "active", "2021-10-04", "1991-05-07", 156_000, ["Kubernetes", "Terraform", "AWS"]],
  ["Chloe Dubois", "QA Engineer", "eng", "e10", "Montreal, CA", "contract", "remote", "active", "2024-01-15", "1995-10-30", 96_000, ["Playwright", "Test plans"]],
  ["Ryan Chen", "Software Engineer", "eng", "e10", "San Francisco, CA", "full_time", "hybrid", "probation", "2026-07-20", "1998-03-14", 118_000, ["Node.js", "React"]],
  ["Maya Goldberg", "Engineering Intern", "eng", "e14", "San Francisco, CA", "intern", "onsite", "active", "2026-06-01", "2003-08-25", 48_000, ["Python", "Linux"]],
  ["Oliver Bennett", "Senior Product Manager", "product", "e3", "New York, NY", "full_time", "hybrid", "active", "2021-09-13", "1988-12-01", 172_000, ["B2B SaaS", "Pricing"]],
  ["Zara Ahmed", "Product Analyst", "product", "e3", "New York, NY", "full_time", "hybrid", "active", "2023-05-22", "1997-10-17", 104_000, ["SQL", "Amplitude"]],
  ["Leo Fischer", "Product Designer", "design", "e4", "Remote — Munich, DE", "full_time", "remote", "active", "2022-03-28", "1992-06-06", 132_000, ["UX", "Prototyping"]],
  ["Isabella Costa", "Brand Designer", "design", "e4", "Lisbon, PT", "part_time", "remote", "active", "2023-09-04", "1994-02-12", 72_000, ["Illustration", "Motion"]],
  ["James O'Connor", "Content Marketing Lead", "marketing", "e5", "Dublin, IE", "full_time", "remote", "active", "2022-01-10", "1990-10-26", 118_000, ["Writing", "SEO"]],
  ["Emily Davis", "Growth Marketer", "marketing", "e5", "New York, NY", "full_time", "hybrid", "on_leave", "2023-03-20", "1995-01-08", 98_000, ["Paid ads", "Experimentation"]],
  ["Carlos Mendez", "Account Executive", "sales", "e6", "Austin, TX", "full_time", "onsite", "active", "2022-08-15", "1991-09-29", 112_000, ["Mid-market", "Salesforce"]],
  ["Nina Petrova", "Account Executive", "sales", "e6", "Austin, TX", "full_time", "onsite", "active", "2023-06-12", "1993-04-03", 108_000, ["Enterprise", "Demos"]],
  ["Tom Harris", "Sales Development Rep", "sales", "e6", "Austin, TX", "full_time", "onsite", "probation", "2026-08-03", "2000-10-14", 68_000, ["Prospecting"]],
  ["Yuki Tanaka", "Customer Success Manager", "sales", "e6", "Remote — Seattle, WA", "full_time", "remote", "active", "2022-11-07", "1992-07-21", 102_000, ["Onboarding", "Renewals"]],
  ["Ahmed Hassan", "Senior Accountant", "finance", "e7", "San Francisco, CA", "full_time", "onsite", "active", "2021-12-06", "1989-10-05", 118_000, ["GAAP", "Reconciliation"]],
  ["Laura Schmidt", "Payroll Specialist", "finance", "e7", "Remote — Chicago, IL", "full_time", "remote", "active", "2023-10-02", "1994-11-11", 86_000, ["Payroll", "Compliance"]],
  ["Diego Alvarez", "Talent Partner", "hr", "e8", "Remote — Miami, FL", "full_time", "remote", "active", "2022-05-16", "1993-10-09", 98_000, ["Recruiting", "Sourcing"]],
  ["Amara Obi", "People Operations Specialist", "hr", "e8", "Remote — Atlanta, GA", "full_time", "remote", "active", "2024-02-19", "1996-05-28", 82_000, ["Onboarding", "Benefits"]],
  ["Kevin Nguyen", "IT Support Specialist", "ops", "e9", "Austin, TX", "full_time", "onsite", "active", "2023-01-30", "1997-12-19", 74_000, ["Jamf", "Networking"]],
  ["Rachel Green", "Support Team Lead", "ops", "e9", "Austin, TX", "full_time", "onsite", "terminated", "2020-10-12", "1990-10-31", 88_000, ["Zendesk", "Coaching"]],
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "");

export const EMPLOYEES: Employee[] = PEOPLE.map(
  ([name, title, dept, manager, location, type, mode, status, hired, birthday, salary, skills], i) => ({
    id: `e${i + 1}`,
    employeeNo: `EMP-${String(1001 + i)}`,
    name,
    email: `${slug(name)}@adminkit.dev`,
    phone: `+1 555-${String(2100 + i * 7).padStart(4, "0")}`,
    title,
    departmentId: dept,
    managerId: manager,
    location,
    employmentType: type,
    workMode: mode,
    status,
    hireDate: hired,
    birthday,
    salary,
    skills,
    address: `${120 + i * 11} ${["Oak", "Maple", "Cedar", "Pine", "Elm"][i % 5]} Street, ${location.replace(/^Remote — /, "")}`,
    emergencyContact: {
      name: ["Michael", "Sarah", "David", "Laura", "Chris"][i % 5] + " " + name.split(" ").slice(-1)[0],
      relation: ["spouse", "parent", "sibling", "partner", "parent"][i % 5],
      phone: `+1 555-${String(7300 + i * 13).padStart(4, "0")}`,
    },
  }),
);

export const employeeById = (id: string | null | undefined) => EMPLOYEES.find((e) => e.id === id);
export const departmentById = (id: string) => DEPARTMENTS.find((d) => d.id === id);
export const activeEmployees = () => EMPLOYEES.filter((e) => e.status !== "terminated");

// ─── Attendance ──────────────────────────────────────────────────────

/** September 2026 — 1st is a Tuesday. Labor Day is Sep 7. */
export const ATTENDANCE_MONTH = { year: 2026, month: 8, days: 30 };
const HOLIDAYS = [7];

function attendanceFor(emp: Employee, index: number): AttendanceCode[] {
  const { year, month, days } = ATTENDANCE_MONTH;
  return Array.from({ length: days }, (_, d) => {
    const day = d + 1;
    const dow = new Date(year, month, day).getDay();
    if (dow === 0 || dow === 6) return "weekend";
    if (HOLIDAYS.includes(day)) return "holiday";
    if (emp.status === "on_leave" && day >= 14) return "leave";
    const seed = (index * 31 + day * 17) % 41;
    if (seed === 3 || seed === 29) return "leave";
    if (seed === 11) return "absent";
    if (seed % 9 === 0) return "late";
    if (emp.workMode === "remote" || (emp.workMode === "hybrid" && (dow === 1 || dow === 5))) return "remote";
    return "present";
  });
}

// ─── Leave ───────────────────────────────────────────────────────────

const LEAVE: [string, LeaveType, string, string, number, string, LeaveStatus, string][] = [
  ["e11", "annual", "2026-10-12", "2026-10-16", 5, "Family trip to Vancouver", "pending", "2026-09-28"],
  ["e19", "sick", "2026-09-30", "2026-10-01", 2, "Flu — doctor's note attached", "pending", "2026-09-30"],
  ["e24", "personal", "2026-10-05", "2026-10-05", 1, "Moving apartments", "pending", "2026-09-27"],
  ["e13", "annual", "2026-10-20", "2026-10-24", 5, "Wedding abroad", "pending", "2026-09-25"],
  ["e30", "annual", "2026-11-23", "2026-11-27", 5, "Thanksgiving with family", "pending", "2026-09-26"],
  ["e12", "parental", "2026-09-14", "2026-12-11", 65, "Parental leave", "approved", "2026-07-30"],
  ["e23", "sick", "2026-09-21", "2026-10-02", 10, "Medical recovery", "approved", "2026-09-20"],
  ["e20", "annual", "2026-09-29", "2026-10-02", 4, "Hiking in the Alps", "approved", "2026-09-01"],
  ["e27", "annual", "2026-10-06", "2026-10-09", 4, "Visiting parents", "approved", "2026-09-15"],
  ["e4", "annual", "2026-10-19", "2026-10-23", 5, "Autumn break", "approved", "2026-09-10"],
  ["e25", "personal", "2026-09-18", "2026-09-18", 1, "Car repair", "approved", "2026-09-16"],
  ["e16", "unpaid", "2026-10-26", "2026-10-30", 5, "Extended travel", "rejected", "2026-09-22"],
  ["e32", "sick", "2026-09-08", "2026-09-09", 2, "Dental surgery", "approved", "2026-09-08"],
  ["e22", "annual", "2026-08-17", "2026-08-21", 5, "Summer holiday", "approved", "2026-07-20"],
  ["e29", "annual", "2026-10-01", "2026-10-02", 2, "Long weekend", "approved", "2026-09-12"],
];

let LEAVE_REQUESTS: LeaveRequest[] = LEAVE.map(([employeeId, type, start, end, days, reason, status, requestedAt], i) => ({
  id: `lv${i + 1}`,
  employeeId, type, start, end, days, reason, status, requestedAt,
}));

// ─── Payroll ─────────────────────────────────────────────────────────

const RUN_MONTHS = [
  ["2026-10", "October 2026", "draft"],
  ["2026-09", "September 2026", "processing"],
  ["2026-08", "August 2026", "paid"],
  ["2026-07", "July 2026", "paid"],
  ["2026-06", "June 2026", "paid"],
  ["2026-05", "May 2026", "paid"],
] as const;

function payslipFor(emp: Employee, runId: string, bump: number): Payslip {
  const basic = Math.round((emp.salary / 12) * 0.8);
  const housing = Math.round((emp.salary / 12) * 0.15);
  const transport = emp.workMode === "remote" ? 0 : 250;
  const overtime = emp.departmentId === "ops" || emp.departmentId === "eng" ? 180 + bump * 20 : 0;
  const bonus = emp.departmentId === "sales" ? 1_200 + bump * 150 : 0;
  const gross = basic + housing + transport + overtime + bonus;
  return {
    id: `${runId}-${emp.id}`,
    runId,
    employeeId: emp.id,
    basic,
    earnings: [
      { key: "housing" as const, amount: housing },
      { key: "transport" as const, amount: transport },
      { key: "overtime" as const, amount: overtime },
      { key: "bonus" as const, amount: bonus },
    ].filter((e) => e.amount > 0),
    deductions: [
      { key: "tax", amount: Math.round(gross * 0.18) },
      { key: "social", amount: Math.round(gross * 0.062) },
      { key: "health", amount: 210 },
      { key: "retirement", amount: Math.round(basic * 0.05) },
    ],
    workedDays: 21 - (bump % 2),
    paidLeave: bump % 3,
  };
}

export const payslipTotals = (p: Payslip) => {
  const gross = p.basic + p.earnings.reduce((s, e) => s + e.amount, 0);
  const deductions = p.deductions.reduce((s, d) => s + d.amount, 0);
  return { gross, deductions, net: gross - deductions };
};

const PAYSLIPS: Payslip[] = RUN_MONTHS.flatMap(([id], r) =>
  activeEmployees().map((e) => payslipFor(e, id, r)),
);

const PAY_RUNS: PayRun[] = RUN_MONTHS.map(([id, period, status]) => {
  const slips = PAYSLIPS.filter((p) => p.runId === id).map(payslipTotals);
  const [y, m] = id.split("-").map(Number);
  const end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return {
    id,
    period,
    periodStart: `${id}-01`,
    periodEnd: end,
    payDate: end,
    status,
    employees: slips.length,
    gross: slips.reduce((s, p) => s + p.gross, 0),
    deductions: slips.reduce((s, p) => s + p.deductions, 0),
    net: slips.reduce((s, p) => s + p.net, 0),
  };
});

// ─── Recruitment ─────────────────────────────────────────────────────

let JOBS: JobOpening[] = [
  { id: "j1", title: "Senior Backend Engineer", departmentId: "eng", location: "Remote — Americas", employmentType: "full_time", workMode: "remote", status: "open", postedAt: "2026-08-25", salaryMin: 150_000, salaryMax: 185_000, hiringManagerId: "e10" },
  { id: "j2", title: "Site Reliability Engineer", departmentId: "eng", location: "San Francisco, CA", employmentType: "full_time", workMode: "hybrid", status: "open", postedAt: "2026-09-08", salaryMin: 145_000, salaryMax: 175_000, hiringManagerId: "e2" },
  { id: "j3", title: "Mobile Engineer (React Native)", departmentId: "eng", location: "Remote — Europe", employmentType: "contract", workMode: "remote", status: "on_hold", postedAt: "2026-07-14", salaryMin: 90_000, salaryMax: 120_000, hiringManagerId: "e10" },
  { id: "j4", title: "Product Manager, Growth", departmentId: "product", location: "New York, NY", employmentType: "full_time", workMode: "hybrid", status: "open", postedAt: "2026-09-15", salaryMin: 140_000, salaryMax: 165_000, hiringManagerId: "e3" },
  { id: "j5", title: "Senior Product Designer", departmentId: "design", location: "Remote", employmentType: "full_time", workMode: "remote", status: "open", postedAt: "2026-09-02", salaryMin: 125_000, salaryMax: 150_000, hiringManagerId: "e4" },
  { id: "j6", title: "Enterprise Account Executive", departmentId: "sales", location: "Austin, TX", employmentType: "full_time", workMode: "onsite", status: "open", postedAt: "2026-08-18", salaryMin: 110_000, salaryMax: 140_000, hiringManagerId: "e6" },
  { id: "j7", title: "Sales Development Rep", departmentId: "sales", location: "Austin, TX", employmentType: "full_time", workMode: "onsite", status: "closed", postedAt: "2026-06-10", salaryMin: 60_000, salaryMax: 72_000, hiringManagerId: "e6" },
  { id: "j8", title: "Lifecycle Marketing Manager", departmentId: "marketing", location: "New York, NY", employmentType: "full_time", workMode: "hybrid", status: "open", postedAt: "2026-09-21", salaryMin: 105_000, salaryMax: 125_000, hiringManagerId: "e5" },
  { id: "j9", title: "People Partner", departmentId: "hr", location: "Remote — US", employmentType: "full_time", workMode: "remote", status: "draft", postedAt: "2026-09-29", salaryMin: 95_000, salaryMax: 115_000, hiringManagerId: "e8" },
];

const CANDIDATE_NAMES = [
  "Ava Thompson", "Benjamin Lee", "Camila Ortiz", "Dev Sharma", "Elena Popescu", "Felix Wagner", "Gabriela Silva",
  "Hiro Yamamoto", "Ines Moreau", "Jonah Weiss", "Kira Ivanova", "Liam O'Brien", "Mila Novak", "Nate Robinson",
  "Omar Khalil", "Paula Romero", "Quinn Adams", "Rosa Bianchi", "Sven Larsen", "Tara Singh", "Umar Farouk",
  "Vera Kozlova", "Will Turner", "Ximena Ruiz",
];
const SOURCES = ["LinkedIn", "Referral", "Careers page", "Indeed", "Agency", "Wellfound"];

let CANDIDATES: Candidate[] = CANDIDATE_NAMES.map((name, i) => ({
  id: `c${i + 1}`,
  name,
  email: `${slug(name)}@mail.com`,
  jobId: ["j1", "j2", "j4", "j5", "j6", "j8", "j1", "j5"][i % 8],
  stage: (["applied", "screening", "applied", "interview", "screening", "offer", "applied", "interview", "hired", "screening", "applied", "interview"] as const)[i % 12],
  rating: [4, 3, 5, 4, 2, 5, 3, 4, 5, 3, 4, 2][i % 12],
  appliedAt: new Date(Date.UTC(2026, 8, 29 - i)).toISOString().slice(0, 10),
  source: SOURCES[i % SOURCES.length],
  experience: 2 + ((i * 3) % 11),
}));

// ─── Dashboard ───────────────────────────────────────────────────────

export interface HrOverview {
  kpis: Record<"headcount" | "newHires" | "turnover" | "attendance", { value: number; delta: number; trend: number[] }>;
  headcountTrend: { month: string; headcount: number; hires: number; exits: number }[];
  byDepartment: { departmentId: string; count: number }[];
  byType: { type: EmploymentType; count: number }[];
  today: Record<TodayCheckIn["status"], number>;
  outToday: { employeeId: string; type: LeaveType; until: string }[];
  pendingLeave: LeaveRequest[];
  celebrations: { employeeId: string; kind: "birthday" | "anniversary"; date: string; years?: number }[];
  openJobs: { job: JobOpening; candidates: number }[];
}

export async function fetchHrOverview(): Promise<HrOverview> {
  await sleep(350);
  const active = activeEmployees();
  const today = await fetchTodayAttendance();
  const counts = { present: 0, late: 0, remote: 0, absent: 0, leave: 0 };
  today.forEach((r) => counts[r.status]++);

  const monthKeys = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2025, 9 + i, 1)).toISOString().slice(0, 10));
  const hires = [1, 0, 1, 0, 1, 1, 0, 1, 2, 0, 1, 1];
  const exits = [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0];
  let headcount = active.length - hires.reduce((s, v) => s + v, 0) + exits.reduce((s, v) => s + v, 0);
  const headcountTrend = monthKeys.map((month, i) => {
    headcount += hires[i] - exits[i];
    return { month, headcount, hires: hires[i], exits: exits[i] };
  });

  const celebrations: HrOverview["celebrations"] = [];
  for (const e of active) {
    const bday = `2026-${e.birthday.slice(5)}`;
    if (bday >= "2026-09-30" && bday <= "2026-10-31") celebrations.push({ employeeId: e.id, kind: "birthday", date: bday });
    const anniv = `2026-${e.hireDate.slice(5)}`;
    if (anniv >= "2026-09-30" && anniv <= "2026-10-31" && e.hireDate < "2026-01-01")
      celebrations.push({ employeeId: e.id, kind: "anniversary", date: anniv, years: 2026 - Number(e.hireDate.slice(0, 4)) });
  }
  celebrations.sort((a, b) => a.date.localeCompare(b.date));

  return {
    kpis: {
      headcount: { value: active.length, delta: 6.3, trend: headcountTrend.slice(-8).map((h) => h.headcount) },
      newHires: { value: hires.slice(-3).reduce((s, v) => s + v, 0), delta: 100, trend: [1, 2, 1, 1, 2, 3, 1, 2] },
      turnover: { value: 4.8, delta: -1.2, trend: [6.1, 5.9, 5.6, 5.8, 5.2, 5.1, 4.9, 4.8] },
      attendance: { value: 94.2, delta: 1.4, trend: [91.8, 92.4, 92.1, 93.0, 93.4, 92.9, 93.8, 94.2] },
    },
    headcountTrend,
    byDepartment: DEPARTMENTS.map((d) => ({ departmentId: d.id, count: active.filter((e) => e.departmentId === d.id).length }))
      .sort((a, b) => b.count - a.count),
    byType: EMPLOYMENT_TYPES.map((type) => ({ type, count: active.filter((e) => e.employmentType === type).length })),
    today: counts,
    outToday: LEAVE_REQUESTS.filter((l) => l.status === "approved" && l.start <= "2026-09-30" && l.end >= "2026-09-30").map((l) => ({
      employeeId: l.employeeId,
      type: l.type,
      until: l.end,
    })),
    pendingLeave: LEAVE_REQUESTS.filter((l) => l.status === "pending"),
    celebrations: celebrations.slice(0, 6),
    openJobs: JOBS.filter((j) => j.status === "open").map((job) => ({
      job,
      candidates: CANDIDATES.filter((c) => c.jobId === job.id).length,
    })),
  };
}

// ─── API ─────────────────────────────────────────────────────────────

export async function fetchEmployees(): Promise<Employee[]> {
  await sleep(300);
  return [...EMPLOYEES];
}

export async function fetchEmployee(id: string): Promise<Employee | null> {
  await sleep(250);
  return employeeById(id) ?? null;
}

export async function fetchDepartments(): Promise<Department[]> {
  await sleep(250);
  return [...DEPARTMENTS];
}

export async function fetchAttendance(): Promise<AttendanceRow[]> {
  await sleep(300);
  return activeEmployees().map((e, i) => ({ employeeId: e.id, days: attendanceFor(e, i) }));
}

export async function fetchTodayAttendance(): Promise<TodayCheckIn[]> {
  await sleep(200);
  return activeEmployees().map((e, i) => {
    const onLeave = LEAVE_REQUESTS.some((l) => l.employeeId === e.id && l.status === "approved" && l.start <= "2026-09-30" && l.end >= "2026-09-30");
    if (onLeave || e.status === "on_leave") return { employeeId: e.id, checkIn: null, checkOut: null, status: "leave" as const, hours: 0 };
    if (i % 13 === 5) return { employeeId: e.id, checkIn: null, checkOut: null, status: "absent" as const, hours: 0 };
    const late = i % 6 === 2;
    const inMin = late ? 9 * 60 + 18 + (i % 4) * 7 : 8 * 60 + 30 + (i % 5) * 6;
    const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    const out = i % 3 === 0 ? null : inMin + 8 * 60 + 40 + (i % 4) * 10;
    return {
      employeeId: e.id,
      checkIn: fmt(inMin),
      checkOut: out ? fmt(out) : null,
      status: late ? ("late" as const) : e.workMode === "remote" ? ("remote" as const) : ("present" as const),
      hours: out ? Math.round(((out - inMin) / 60) * 10) / 10 : Math.round(((14 * 60 + 30 - inMin) / 60) * 10) / 10,
    };
  });
}

export async function fetchLeaveRequests(): Promise<LeaveRequest[]> {
  await sleep(300);
  return [...LEAVE_REQUESTS];
}

export async function fetchLeaveBalances(): Promise<LeaveBalance[]> {
  await sleep(200);
  return [
    { type: "annual", entitled: 24, used: 11, pending: 5 },
    { type: "sick", entitled: 10, used: 2, pending: 0 },
    { type: "personal", entitled: 5, used: 1, pending: 0 },
    { type: "parental", entitled: 60, used: 0, pending: 0 },
  ];
}

export type LeaveInput = Pick<LeaveRequest, "type" | "start" | "end" | "days" | "reason">;

export async function createLeaveRequest(input: LeaveInput, employeeId: string): Promise<LeaveRequest> {
  await sleep(450);
  const request: LeaveRequest = { ...input, id: `lv${Date.now()}`, employeeId, status: "pending", requestedAt: "2026-09-30" };
  LEAVE_REQUESTS = [request, ...LEAVE_REQUESTS];
  return request;
}

export async function updateLeaveStatus(ids: string[], status: LeaveStatus): Promise<void> {
  await sleep(350);
  LEAVE_REQUESTS = LEAVE_REQUESTS.map((l) => (ids.includes(l.id) ? { ...l, status } : l));
}

export async function fetchPayRuns(): Promise<PayRun[]> {
  await sleep(300);
  return [...PAY_RUNS];
}

export async function fetchPayslips(runId: string): Promise<Payslip[]> {
  await sleep(300);
  return PAYSLIPS.filter((p) => p.runId === runId);
}

export async function fetchPayslip(id: string): Promise<Payslip | null> {
  await sleep(250);
  return PAYSLIPS.find((p) => p.id === id) ?? null;
}

export async function updatePayRunStatus(id: string, status: PayRunStatus): Promise<void> {
  await sleep(400);
  const run = PAY_RUNS.find((r) => r.id === id);
  if (run) run.status = status;
}

export async function fetchJobs(): Promise<JobOpening[]> {
  await sleep(250);
  return [...JOBS];
}

export async function createJob(input: Omit<JobOpening, "id" | "postedAt">): Promise<JobOpening> {
  await sleep(450);
  const job: JobOpening = { ...input, id: `j${Date.now()}`, postedAt: "2026-09-30" };
  JOBS = [job, ...JOBS];
  return job;
}

export async function fetchCandidates(): Promise<Candidate[]> {
  await sleep(300);
  return [...CANDIDATES];
}

export async function moveCandidate(id: string, stage: CandidateStage): Promise<void> {
  await sleep(150);
  CANDIDATES = CANDIDATES.map((c) => (c.id === id ? { ...c, stage } : c));
}
