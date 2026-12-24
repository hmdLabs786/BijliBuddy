import {
  auditScannedBill,
  type AuditResult,
  type ScannedBillData,
  type UtilityCode,
} from "./tariff-engine";
import { SAMPLE_BILL_SHAHEEN_179 } from "./sample-bills";

export const STORAGE_KEY = "bijli-buddy:workspace:v1";

export type ApplianceIconKind =
  | "ac"
  | "fan"
  | "fridge"
  | "motor"
  | "iron"
  | "led"
  | "custom";

export interface ApplianceItem {
  id: string;
  name: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
  enabled: boolean;
  icon: ApplianceIconKind;
}

export interface HomeProfile {
  id: string;
  name: string;
  utility: UtilityCode;
  feederName: string;
  appliances: ApplianceItem[];
  createdAt: string;
}

export interface SavedBillRecord {
  id: string;
  homeId: string;
  savedAt: string;
  billingMonth: string;
  utility: UtilityCode;
  units: number;
  printedTotalPkr: number;
  auditedTotalPkr: number;
  isSample: boolean;
  scanned: ScannedBillData;
  audit: AuditResult;
}

export interface MeterReadingRecord {
  id: string;
  homeId: string;
  date: string; // ISO date string
  readingKwh: number;
  source: "manual" | "photo";
}

export interface AuthUser {
  name: string;
  email: string;
  roleLabel: string;
}

export interface LocalUserAccount extends AuthUser {
  password: string; // Demo-grade localStorage only — not production encryption
  sampleKey?: "protected145" | "shaheen179" | "high310";
}

export const JUDGE_DEMO_ACCOUNTS: readonly LocalUserAccount[] = [
  {
    name: "Amina & Family",
    email: "demo.family@bijlibuddy.pk",
    password: "Bijli@123",
    roleLabel: "Protected Family · 145 kWh",
    sampleKey: "protected145",
  },
  {
    name: "Saeed Ahmed",
    email: "demo.highbill@bijlibuddy.pk",
    password: "Bijli@123",
    roleLabel: "High-Bill Non-Filer · 310 kWh",
    sampleKey: "high310",
  },
];

export interface WorkspaceState {
  version: 1;
  activeHomeId: string;
  profiles: HomeProfile[];
  savedBills: SavedBillRecord[];
  meterReadings: MeterReadingRecord[];
  demoMode: boolean;
  solarSource: "bill" | "calc";
  onboardingCompleted: boolean;
  currentUser: AuthUser | null;
  users: LocalUserAccount[];
}

export const DEFAULT_APPLIANCES: ApplianceItem[] = [
  { id: "ac", name: "Inverter AC (1.5 Ton)", watts: 1100, qty: 1, hoursPerDay: 4, enabled: true, icon: "ac" },
  { id: "fan", name: "Ceiling Fans", watts: 70, qty: 3, hoursPerDay: 12, enabled: true, icon: "fan" },
  { id: "fridge", name: "Inverter Fridge", watts: 140, qty: 1, hoursPerDay: 14, enabled: true, icon: "fridge" },
  { id: "motor", name: "Water Motor (1 HP)", watts: 750, qty: 1, hoursPerDay: 0.5, enabled: true, icon: "motor" },
  { id: "iron", name: "Electric Iron", watts: 1000, qty: 1, hoursPerDay: 0.5, enabled: true, icon: "iron" },
  { id: "led", name: "LED Lights", watts: 12, qty: 6, hoursPerDay: 6, enabled: true, icon: "led" },
];

export const APPLIANCE_PRESETS: Array<{
  name: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
  icon: ApplianceIconKind;
}> = [
  { name: "Non-Inverter AC (1.5T)", watts: 1800, qty: 1, hoursPerDay: 3, icon: "ac" },
  { name: "0.5 HP Motor", watts: 375, qty: 1, hoursPerDay: 0.5, icon: "motor" },
  { name: "1 HP Motor", watts: 750, qty: 1, hoursPerDay: 0.5, icon: "motor" },
  { name: "1.5 HP Motor", watts: 1120, qty: 1, hoursPerDay: 0.5, icon: "motor" },
  { name: "Microwave Oven", watts: 1200, qty: 1, hoursPerDay: 0.5, icon: "custom" },
  { name: "Electric Geyser", watts: 1500, qty: 1, hoursPerDay: 1, icon: "custom" },
  { name: "PC / Laptop Setup", watts: 250, qty: 1, hoursPerDay: 6, icon: "custom" },
  { name: "Room Cooler", watts: 180, qty: 1, hoursPerDay: 8, icon: "fan" },
];

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function computeApplianceMonthlyUnits(appliances: readonly ApplianceItem[]): number {
  const raw = appliances.reduce((sum, item) => {
    if (!item.enabled || item.qty <= 0 || item.hoursPerDay <= 0 || item.watts <= 0) {
      return sum;
    }
    return sum + (item.watts * item.qty * item.hoursPerDay * 30) / 1000;
  }, 0);
  return Math.round(raw);
}

export function cloneDefaultAppliances(): ApplianceItem[] {
  return DEFAULT_APPLIANCES.map((a) => ({ ...a }));
}

export function createSampleBillRecord(homeId: string): SavedBillRecord {
  const audit = auditScannedBill(SAMPLE_BILL_SHAHEEN_179);
  return {
    id: "sample-shaheen-179",
    homeId,
    savedAt: new Date().toISOString(),
    billingMonth: SAMPLE_BILL_SHAHEEN_179.billing_month,
    utility: SAMPLE_BILL_SHAHEEN_179.utility,
    units: SAMPLE_BILL_SHAHEEN_179.units_consumed_kwh,
    printedTotalPkr: Math.round(
      SAMPLE_BILL_SHAHEEN_179.printed_charges.total_payable_within_due_date
    ),
    auditedTotalPkr: Math.round(audit.expectedEstimate.totalPayableWithinDueDate),
    isSample: true,
    scanned: SAMPLE_BILL_SHAHEEN_179,
    audit,
  };
}

export function createDefaultWorkspace(): WorkspaceState {
  const defaultHomeId = "home-default";
  return {
    version: 1,
    activeHomeId: defaultHomeId,
    profiles: [
      {
        id: defaultHomeId,
        name: "My Home",
        utility: "KE",
        feederName: "Shaheen",
        appliances: cloneDefaultAppliances(),
        createdAt: new Date().toISOString(),
      },
    ],
    savedBills: [createSampleBillRecord(defaultHomeId)],
    meterReadings: [],
    demoMode: true,
    solarSource: "bill",
    onboardingCompleted: false,
    currentUser: null,
    users: JUDGE_DEMO_ACCOUNTS.map((u) => ({ ...u })),
  };
}

export function loadWorkspace(): WorkspaceState {
  if (typeof window === "undefined") {
    return createDefaultWorkspace();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultWorkspace();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    if (
      !parsed ||
      !Array.isArray(parsed.profiles) ||
      parsed.profiles.length === 0 ||
      typeof parsed.activeHomeId !== "string"
    ) {
      return createDefaultWorkspace();
    }
    const activeExists = parsed.profiles.some((p) => p.id === parsed.activeHomeId);
    const existingUsers = Array.isArray(parsed.users) ? parsed.users : [];
    const mergedUsers: LocalUserAccount[] = [...existingUsers];
    for (const demo of JUDGE_DEMO_ACCOUNTS) {
      if (!mergedUsers.some((u) => u.email.toLowerCase() === demo.email.toLowerCase())) {
        mergedUsers.push({ ...demo });
      }
    }
    return {
      version: 1,
      activeHomeId: activeExists ? parsed.activeHomeId : parsed.profiles[0].id,
      profiles: parsed.profiles,
      savedBills: Array.isArray(parsed.savedBills) ? parsed.savedBills : [],
      meterReadings: Array.isArray(parsed.meterReadings) ? parsed.meterReadings : [],
      demoMode: typeof parsed.demoMode === "boolean" ? parsed.demoMode : false,
      solarSource: parsed.solarSource === "calc" ? "calc" : "bill",
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      currentUser: parsed.currentUser ?? null,
      users: mergedUsers,
    };
  } catch {
    return createDefaultWorkspace();
  }
}

export function saveWorkspace(state: WorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / privacy mode errors gracefully
  }
}

export function exportWorkspaceJson(state: WorkspaceState): string {
  return JSON.stringify(state, null, 2);
}
