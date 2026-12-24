export type FeederStatus = "ON" | "OUT" | "PEAK";

export interface OutageWindow {
  startHour: number; // 0..23
  endHour: number;   // 1..24
  label: string;
}

export interface FeederInfo {
  id: string;
  name: string;
  zone: string;
  isExempt: boolean;
  outageWindows: OutageWindow[];
  peakWindow: { startHour: number; endHour: number };
}

export interface HourlyGridPoint {
  hour: string;
  hourNum: number;
  status: FeederStatus;
  statusValue: number; // 100 ON, 120 PEAK demand, 15 OUT
  label: string;
}

export const KARACHI_FEEDERS: readonly FeederInfo[] = [
  {
    id: "shaheen",
    name: "Shaheen",
    zone: "Korangi / Shah Faisal",
    isExempt: false,
    outageWindows: [
      { startHour: 3, endHour: 4.5, label: "03:00 – 04:30 AM" },
      { startHour: 13, endHour: 15, label: "01:00 – 03:00 PM" },
      { startHour: 22.5, endHour: 24, label: "10:30 PM – 12:00 AM" },
    ],
    peakWindow: { startHour: 18, endHour: 22 },
  },
  {
    id: "fb12-nazimabad",
    name: "FB-12 Nazimabad",
    zone: "Federal B Area / Nazimabad",
    isExempt: false,
    outageWindows: [
      { startHour: 6, endHour: 7.5, label: "06:00 – 07:30 AM" },
      { startHour: 14, endHour: 16, label: "02:00 – 04:00 PM" },
    ],
    peakWindow: { startHour: 18, endHour: 22 },
  },
  {
    id: "gulshan-iqbal",
    name: "Gulshan-e-Iqbal",
    zone: "Gulshan Block 7",
    isExempt: false,
    outageWindows: [
      { startHour: 10, endHour: 11.5, label: "10:00 – 11:30 AM" },
      { startHour: 16, endHour: 17.5, label: "04:00 – 05:30 PM" },
    ],
    peakWindow: { startHour: 18, endHour: 22 },
  },
  {
    id: "bahadurabad",
    name: "Bahadurabad",
    zone: "PECHS / Bahadurabad",
    isExempt: true,
    outageWindows: [],
    peakWindow: { startHour: 18, endHour: 22 },
  },
  {
    id: "clifton",
    name: "Clifton",
    zone: "Clifton Block 4",
    isExempt: true,
    outageWindows: [],
    peakWindow: { startHour: 18, endHour: 22 },
  },
  {
    id: "north-karachi",
    name: "North Karachi",
    zone: "Sector 11-B",
    isExempt: false,
    outageWindows: [
      { startHour: 2, endHour: 4, label: "02:00 – 04:00 AM" },
      { startHour: 11, endHour: 13, label: "11:00 AM – 01:00 PM" },
      { startHour: 19, endHour: 20.5, label: "07:00 – 08:30 PM" },
    ],
    peakWindow: { startHour: 18, endHour: 22 },
  },
];

export function findFeederByName(name?: string): FeederInfo {
  if (!name) return KARACHI_FEEDERS[0];
  const lower = name.toLowerCase();
  return (
    KARACHI_FEEDERS.find(
      (f) => f.name.toLowerCase().includes(lower) || lower.includes(f.name.toLowerCase())
    ) ?? KARACHI_FEEDERS[0]
  );
}

export function getFeederStatusAt(feeder: FeederInfo, date: Date): FeederStatus {
  const hourFloat = date.getHours() + date.getMinutes() / 60;
  for (const w of feeder.outageWindows) {
    if (hourFloat >= w.startHour && hourFloat < w.endHour) return "OUT";
  }
  if (hourFloat >= feeder.peakWindow.startHour && hourFloat < feeder.peakWindow.endHour) {
    return "PEAK";
  }
  return "ON";
}

export function getNextEventCountdown(
  feeder: FeederInfo,
  now: Date
): { label: string; countdown: string; isOutNow: boolean } {
  const curMinutes = now.getHours() * 60 + now.getMinutes();

  if (feeder.outageWindows.length === 0) {
    return {
      label: "Exempt Feeder · 24/7 Power",
      countdown: "00h 00m",
      isOutNow: false,
    };
  }

  for (const w of feeder.outageWindows) {
    const startMin = w.startHour * 60;
    const endMin = w.endHour * 60;
    if (curMinutes >= startMin && curMinutes < endMin) {
      const diff = Math.max(0, Math.round(endMin - curMinutes));
      const h = String(Math.floor(diff / 60)).padStart(2, "0");
      const m = String(diff % 60).padStart(2, "0");
      return { label: "Power returns in", countdown: `${h}h ${m}m`, isOutNow: true };
    }
  }

  const upcoming = feeder.outageWindows
    .map((w) => {
      const startMin = w.startHour * 60;
      const diff = startMin > curMinutes ? startMin - curMinutes : 1440 - curMinutes + startMin;
      return { diff, window: w };
    })
    .sort((a, b) => a.diff - b.diff)[0];

  const diff = Math.round(upcoming.diff);
  const h = String(Math.floor(diff / 60)).padStart(2, "0");
  const m = String(diff % 60).padStart(2, "0");
  return {
    label: `Next outage (${upcoming.window.label})`,
    countdown: `${h}h ${m}m`,
    isOutNow: false,
  };
}

export function buildHourlyTimeline(feeder: FeederInfo): HourlyGridPoint[] {
  const points: HourlyGridPoint[] = [];
  for (let h = 0; h < 24; h++) {
    const sample = h + 0.25;
    let status: FeederStatus = "ON";
    for (const w of feeder.outageWindows) {
      if (sample >= w.startHour && sample < w.endHour) {
        status = "OUT";
        break;
      }
    }
    if (status === "ON" && h >= feeder.peakWindow.startHour && h < feeder.peakWindow.endHour) {
      status = "PEAK";
    }
    const label12 =
      h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`;
    points.push({
      hour: label12,
      hourNum: h,
      status,
      statusValue: status === "OUT" ? 18 : status === "PEAK" ? 96 : 68,
      label: status === "OUT" ? "Outage" : status === "PEAK" ? "Peak Hours" : "Grid ON",
    });
  }
  return points;
}
