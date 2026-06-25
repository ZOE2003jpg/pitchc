// Mock application store. Designed so each field maps cleanly to a PHP/MySQL
// backend column — replace getAll/getById/update with fetch calls later.
export type AppStatus = "Pending" | "Under Review" | "Approved" | "Rejected";

export type TimelineEvent = {
  label: string;
  at: string; // ISO
  note?: string;
};

export type Application = {
  id: string;
  // personal
  passport: string;
  surname: string;
  firstName: string;
  middleName?: string;
  dob: string;
  gender: string;
  maritalStatus: string;
  address: string;
  phone: string;
  email: string;
  // employment
  ippis: string;
  employer: string;
  dateOfEmployment: string;
  dateOfRetirement: string;
  paypoint: string;
  monthlyIncome: number;
  // loan
  amountRequested: number;
  tenor: string;
  purpose: string;
  // guarantor / NOK
  nokName: string;
  nokRelationship: string;
  nokPhone: string;
  nokAddress: string;
  // bank
  bank: string;
  accountNo: string;
  altAccount?: string;
  bvn: string;
  // documents
  documents: { name: string; type: string; url: string }[];
  // meta
  submittedAt: string;
  status: AppStatus;
  // review
  approvedAmount?: number;
  interestRate?: number;
  repaymentDuration?: string;
  reviewNotes?: string;
  reviewedAt?: string;
  timeline: TimelineEvent[];
};

const PASSPORTS = [
  "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1463453091185-61582044d556?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
];

const FIRST = ["Adaeze", "Chinedu", "Oluwaseun", "Ibrahim", "Fatima", "Emeka", "Ngozi", "Kunle", "Aisha", "Tunde", "Halima", "Obinna"];
const SURNAMES = ["Okafor", "Adebayo", "Mohammed", "Eze", "Bello", "Okoro", "Ogunleye", "Yusuf", "Abubakar", "Nwosu", "Ahmed", "Olawale"];
const PAYPOINTS = ["Federal Government (IPPIS)", "State Government", "Military / Paramilitary", "Parastatal", "Local Government"];
const BANKS = ["Access Bank", "GTBank", "Zenith Bank", "UBA", "First Bank of Nigeria", "Fidelity Bank"];
const STATUSES: AppStatus[] = ["Pending", "Under Review", "Approved", "Rejected", "Pending", "Pending", "Approved", "Under Review"];

function seed(): Application[] {
  const out: Application[] = [];
  for (let i = 0; i < 24; i++) {
    const first = FIRST[i % FIRST.length];
    const last = SURNAMES[(i * 3) % SURNAMES.length];
    const status = STATUSES[i % STATUSES.length];
    const amount = (Math.floor(Math.random() * 45) + 5) * 100_000;
    const submitted = new Date(Date.now() - i * 86_400_000 * (Math.random() * 2 + 0.5));
    const timeline: TimelineEvent[] = [
      { label: "Application Submitted", at: submitted.toISOString() },
    ];
    if (status !== "Pending") {
      timeline.push({ label: "Reviewed by Admin", at: new Date(submitted.getTime() + 3600_000).toISOString() });
    }
    if (status === "Under Review") {
      timeline.push({ label: "Marked Under Review", at: new Date(submitted.getTime() + 7200_000).toISOString() });
    }
    if (status === "Approved") {
      timeline.push({ label: "Marked Under Review", at: new Date(submitted.getTime() + 7200_000).toISOString() });
      timeline.push({ label: "Loan Approved", at: new Date(submitted.getTime() + 86_400_000).toISOString(), note: "Approved at requested amount" });
    }
    if (status === "Rejected") {
      timeline.push({ label: "Loan Rejected", at: new Date(submitted.getTime() + 86_400_000).toISOString(), note: "Insufficient repayment capacity" });
    }
    out.push({
      id: `PC-${(10001 + i).toString()}`,
      passport: PASSPORTS[i % PASSPORTS.length],
      surname: last,
      firstName: first,
      middleName: "",
      dob: new Date(1980 + (i % 20), i % 12, (i % 27) + 1).toISOString(),
      gender: i % 2 === 0 ? "Female" : "Male",
      maritalStatus: ["Single", "Married", "Divorced"][i % 3],
      address: `${i + 1} Independence Avenue, Abuja`,
      phone: `+23480${(10000000 + i * 7919).toString().slice(0, 8)}`,
      email: `${first}.${last}`.toLowerCase() + "@example.com",
      ippis: `IPPIS${100000 + i}`,
      employer: "Federal Ministry of Finance",
      dateOfEmployment: new Date(2010 + (i % 10), i % 12, 15).toISOString(),
      dateOfRetirement: new Date(2040 + (i % 10), i % 12, 15).toISOString(),
      paypoint: PAYPOINTS[i % PAYPOINTS.length],
      monthlyIncome: 150_000 + (i % 10) * 50_000,
      amountRequested: amount,
      tenor: ["6 months", "12 months", "18 months", "24 months"][i % 4],
      purpose: ["Home renovation", "Children school fees", "Medical expenses", "Business expansion", "Vehicle purchase"][i % 5],
      nokName: `${FIRST[(i + 3) % FIRST.length]} ${last}`,
      nokRelationship: ["Spouse", "Sibling", "Parent"][i % 3],
      nokPhone: `+23481${(20000000 + i * 6131).toString().slice(0, 8)}`,
      nokAddress: `${i + 4} Aso Drive, Abuja`,
      bank: BANKS[i % BANKS.length],
      accountNo: (1000000000 + i * 1234567).toString().slice(0, 10),
      altAccount: "",
      bvn: (20000000000 + i * 9876543).toString().slice(0, 11),
      documents: [
        { name: "ID Card.pdf", type: "Identification", url: "#" },
        { name: "Payslip.pdf", type: "Payslip", url: "#" },
        { name: "Employment Letter.pdf", type: "Employment", url: "#" },
      ],
      submittedAt: submitted.toISOString(),
      status,
      approvedAmount: status === "Approved" ? amount : undefined,
      interestRate: status === "Approved" ? 12 : undefined,
      repaymentDuration: status === "Approved" ? ["6 months", "12 months", "18 months"][i % 3] : undefined,
      reviewNotes: status === "Rejected" ? "Insufficient repayment capacity" : status === "Approved" ? "Approved at requested amount" : undefined,
      reviewedAt: status !== "Pending" ? new Date(submitted.getTime() + 86_400_000).toISOString() : undefined,
      timeline,
    });
  }
  return out;
}

const KEY = "pc_admin_apps_v1";
let cache: Application[] | null = null;

function load(): Application[] {
  if (cache) return cache;
  if (typeof window === "undefined") {
    cache = seed();
    return cache;
  }
  const raw = window.localStorage.getItem(KEY);
  if (raw) {
    try {
      cache = JSON.parse(raw);
      return cache!;
    } catch {
      // fall through
    }
  }
  cache = seed();
  window.localStorage.setItem(KEY, JSON.stringify(cache));
  return cache;
}

function persist() {
  if (typeof window !== "undefined" && cache) {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  }
}

export function getAllApplications(): Application[] {
  return load();
}

export function getApplicationById(id: string): Application | undefined {
  return load().find((a) => a.id === id);
}

export function updateApplication(id: string, patch: Partial<Application>) {
  const list = load();
  const idx = list.findIndex((a) => a.id === id);
  if (idx === -1) return;
  list[idx] = { ...list[idx], ...patch };
  cache = list;
  persist();
}

export function appendTimeline(id: string, event: TimelineEvent) {
  const app = getApplicationById(id);
  if (!app) return;
  updateApplication(id, { timeline: [...app.timeline, event] });
}

export function formatNaira(n: number | undefined) {
  if (n === undefined || n === null) return "—";
  return "₦" + n.toLocaleString("en-NG");
}
