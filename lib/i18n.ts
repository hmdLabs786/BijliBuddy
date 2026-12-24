import type { ExplainLanguage } from "./validation";

export interface Translations {
  brand: string;
  nav: {
    home: string;
    scan: string;
    meter: string;
    calc: string;
    solar: string;
  };
  header: {
    asaan: string;
    pro: string;
    getApk: string;
  };
  status: {
    powerOn: string;
    powerOut: string;
    peakOn: string;
    protected: string;
    unprotected: string;
    prepReminder: string;
  };
  home: {
    greeting: string;
    safePrefix: string;
    attentionPrefix: string;
    duePrefix: string;
    avoidLate: string;
    lateFeeRisk: string;
    powerReturnsIn: string;
    nextOutage: string;
    exemptFeeder: string;
    radarTitle: string;
    radarSub: string;
    kwhThisCycle: string;
    headroomText: (left: number) => string;
    spikeText: (spike: number) => string;
    exceededText: string;
    quickScan: string;
    quickMeter: string;
    quickSplit: string;
    quickVoice: string;
    speaking: string;
    trendTitle: string;
    trendSub6m: string;
    trendSub7d: string;
    range7d: string;
    range6m: string;
    shieldLabel: string;
  };
  scan: {
    title: string;
    subtitle: string;
    zeroStorage: string;
    uploadTitle: string;
    scanningTitle: string;
    uploadSub: string;
    uploadBtn: string;
    auditingBtn: string;
    demoTitle: string;
    demoSub: string;
    maskedAccount: string;
    auditTitle: string;
    sunoBtn: string;
    thinkingBtn: string;
    complaintBtn: string;
    colCharge: string;
    colPrinted: string;
    colAudit: string;
    colDelta: string;
    totalPayable: string;
    reconcileDiff: string;
    modalTitle: string;
    copyDraft: string;
    copied: string;
  };
  asaan: {
    billStatusSafe: string;
    billStatusCheck: string;
    avoidLateShort: string;
    sunoSummary: string;
    speaking: string;
    shieldTitle: string;
    shieldSub: string;
    timelineTitle: string;
    exemptNote: string;
    actionsTitle: string;
    actScan: string;
    actScanHint: string;
    actMeter: string;
    actMeterHint: string;
    actSplit: string;
    actSplitHint: string;
    actCalc: string;
    actCalcHint: string;
    actSolar: string;
    actSolarHint: string;
    actCall: string;
    actCallHint: string;
    tipLabel: string;
    tipPlay: string;
  };
  calc: {
    title: string;
    subtitle: string;
    projectedBill: string;
    monthlyUnits: string;
    avgRate: string;
    topChanges: string;
  };
  meter: {
    title: string;
    subtitle: string;
    paceTitle: string;
    lastReading: string;
    onTrack: string;
    atRisk: string;
    todayReading: string;
    daysElapsed: string;
    usedSoFar: string;
    projected: string;
    splitterTitle: string;
    splitterSub: string;
    groundFloor: string;
    upperFloor: string;
    blendedRate: string;
    shareWhatsapp: string;
  };
  solar: {
    title: string;
    subtitle: string;
    peakStrip: string;
    peakBadge: string;
    timelineTitle: string;
    exemptSub: string;
    legendOn: string;
    legendPeak: string;
    legendOut: string;
    gridSpend: string;
    annualSpend: string;
    upsToggle: string;
    solarTitle: string;
    helplineTitle: string;
    helplineSub: string;
    smsTitle: string;
    smsSub: string;
  };
  apkModal: {
    title: string;
    body: string;
    cta: string;
  };
}

const EN: Translations = {
  brand: "Bijli Buddy",
  nav: { home: "Home", scan: "Scan", meter: "Meter", calc: "Calc", solar: "Solar" },
  header: { asaan: "Asaan", pro: "Pro", getApk: "Get APK" },
  status: {
    powerOn: "Grid Power ON",
    powerOut: "Power OUT",
    peakOn: "Peak Tariff ON",
    protected: "Protected",
    unprotected: "Unprotected",
    prepReminder: "30-Min Prep Reminder",
  },
  home: {
    greeting: "Assalam-o-Alaikum",
    safePrefix: "Your bill is safe",
    attentionPrefix: "Review bill",
    duePrefix: "Due",
    avoidLate: "Avoid 5% late fee",
    lateFeeRisk: "Late Fee Risk (1–3 days)",
    powerReturnsIn: "Power returns in",
    nextOutage: "Next Load Shedding",
    exemptFeeder: "Exempt Feeder · 24/7 Power",
    radarTitle: "Protected Cliff Radar",
    radarSub: "200 kWh rolling 6-month shield",
    kwhThisCycle: "kWh this cycle",
    headroomText: (left) => `${left} kWh headroom left before losing Protected rate.`,
    spikeText: (spike) => `Prior spike of ${spike} kWh broke your 6-month shield.`,
    exceededText: "Exceeded 200 kWh Protected threshold.",
    quickScan: "Scan Bill",
    quickMeter: "Check Meter",
    quickSplit: "Split Bill",
    quickVoice: "Listen Voice",
    speaking: "Speaking…",
    trendTitle: "Consumption Trend",
    trendSub6m: "Monthly kWh vs 200-unit Protected limit",
    trendSub7d: "Daily estimated kWh usage (last 7 days)",
    range7d: "7-Day",
    range6m: "6-Month",
    shieldLabel: "200 kWh Shield",
  },
  scan: {
    title: "AI Bill Scanner & Auditor",
    subtitle: "Zero-storage OCR check + deterministic Pakistan slab audit",
    zeroStorage: "Zero-Storage · In-Memory Only",
    uploadTitle: "Snap or upload your electricity bill",
    scanningTitle: "Scanning bill securely…",
    uploadSub: "Supports K-Electric, LESCO, IESCO, MEPCO, HESCO, SEPCO, and PESCO (JPG, PNG, WebP · max 4 MB).",
    uploadBtn: "Upload Bill Photo",
    auditingBtn: "Auditing…",
    demoTitle: "Try Offline Demo Bills",
    demoSub: "Instant deterministic audit without camera or API key.",
    maskedAccount: "Masked Account",
    auditTitle: "Audit Result",
    sunoBtn: "Listen",
    thinkingBtn: "Thinking…",
    complaintBtn: "Draft 118 / NEPRA Complaint",
    colCharge: "Charge Line",
    colPrinted: "Printed",
    colAudit: "Engine Audit",
    colDelta: "Delta",
    totalPayable: "Total Payable (Within Due Date)",
    reconcileDiff: "Reconcile diff",
    modalTitle: "Draft 118 / NEPRA Complaint",
    copyDraft: "Copy Draft",
    copied: "Copied!",
  },
  asaan: {
    billStatusSafe: "Your bill is safe",
    billStatusCheck: "Please review this bill",
    avoidLateShort: "Pay before due date to avoid 5% late fee",
    sunoSummary: "Play Voice Summary",
    speaking: "Speaking…",
    shieldTitle: "200-Unit Protected Shield",
    shieldSub: "Keep monthly usage at or below 200 kWh for lower rates.",
    timelineTitle: "Today's Load Shedding Schedule",
    exemptNote: "This feeder is exempt — 24/7 power expected today.",
    actionsTitle: "Quick Actions",
    actScan: "Scan Bill Photo",
    actScanHint: "Audit charges in seconds",
    actMeter: "Check Meter Reading",
    actMeterHint: "See month-end estimate",
    actSplit: "Split Tenant Bill",
    actSplitHint: "Fair unit-wise WhatsApp share",
    actCalc: "Appliance Calculator",
    actCalcHint: "Estimate AC & fan cost",
    actSolar: "Peak Hours & Solar",
    actSolarHint: "Load shedding times & ROI",
    actCall: "118 Helpline",
    actCallHint: "Call complaint desk directly",
    tipLabel: "Smart Next Step",
    tipPlay: "Listen",
  },
  calc: {
    title: "Appliance Calculator & Slab Cliff Simulator",
    subtitle: "Adjust daily hours to stay safely below the next tariff cliff.",
    projectedBill: "Projected Monthly Bill",
    monthlyUnits: "Monthly Units",
    avgRate: "Avg Rate",
    topChanges: "Top 3 Money-Saving Changes",
  },
  meter: {
    title: "Live Meter Check & Kirayedar Splitter",
    subtitle: "Track mid-month pace against 200 kWh and split shared bills fairly.",
    paceTitle: "Live Meter Pace Check",
    lastReading: "Last printed reading",
    onTrack: "On track for Protected",
    atRisk: "Risk of breaking 200 kWh",
    todayReading: "Today's Meter Reading",
    daysElapsed: "Days Elapsed in Cycle",
    usedSoFar: "Used so far",
    projected: "Projected",
    splitterTitle: "Kirayedar Sub-Meter Splitter",
    splitterSub: "Fair proportional unit-wise split — zero tenant dispute.",
    groundFloor: "Ground / Main Floor",
    upperFloor: "Upper / Sub-Meter Floor",
    blendedRate: "Effective blended rate",
    shareWhatsapp: "Share WhatsApp Receipt",
  },
  solar: {
    title: "Load Shedding Schedule, Peak Hours & Solar ROI",
    subtitle: "24-hour feeder timeline and 5 kW rooftop solar payback estimate.",
    peakStrip: "Peak Hours: 6:00 PM – 10:00 PM · Avoid running AC, iron, or water motor during peak tariff.",
    peakBadge: "Peak Tariff",
    timelineTitle: "24-Hour Timeline",
    exemptSub: "Load shedding exempt feeder (24/7 grid supply).",
    legendOn: "ON",
    legendPeak: "Peak",
    legendOut: "Load Shedding",
    gridSpend: "Current Grid Spend",
    annualSpend: "Annual spend",
    upsToggle: "Include UPS / Generator Cost (+Rs 3,500/mo)",
    solarTitle: "5 kW Rooftop Solar (On-Grid)",
    helplineTitle: "118 Helpline",
    helplineSub: "Tap to call power complaint desk",
    smsTitle: "8119 Free SMS Alerts",
    smsSub: "Text your Account # to 8119 for load shedding updates",
  },
  apkModal: {
    title: "Bijli Buddy Android APK",
    body: "The Capacitor Android APK build is scheduled for Phase 5 packaging. Until then, you can use all 6 interactive screens directly in your mobile browser.",
    cta: "Got it",
  },
};

const ROMAN: Translations = {
  brand: "Bijli Buddy",
  nav: { home: "Home", scan: "Scan", meter: "Meter", calc: "Hisaab", solar: "Solar" },
  header: { asaan: "Asaan", pro: "Pro", getApk: "Get APK" },
  status: {
    powerOn: "Light ON hai",
    powerOut: "Light Band hai",
    peakOn: "Peak Time ON",
    protected: "Protected",
    unprotected: "Unprotected",
    prepReminder: "30-Min Prep Reminder",
  },
  home: {
    greeting: "Assalam-o-Alaikum",
    safePrefix: "Aap ka bill safe hai",
    attentionPrefix: "Bill check karein",
    duePrefix: "Last date",
    avoidLate: "5% late fee se bachein",
    lateFeeRisk: "Late Fee Khatra (1–3 din)",
    powerReturnsIn: "Light wapis aayegi",
    nextOutage: "Agli loadshedding",
    exemptFeeder: "Exempt Feeder · 24/7 Light",
    radarTitle: "Protected Cliff Radar",
    radarSub: "200 kWh pichle 6 mahino ka shield",
    kwhThisCycle: "kWh is mahine",
    headroomText: (left) => `Protected rate bachane ke liye ${left} kWh baqi hain.`,
    spikeText: (spike) => `Pichle mahino mein ${spike} kWh hone ki wajah se shield toot gaya tha.`,
    exceededText: "200 kWh Protected limit cross ho chuki hai.",
    quickScan: "Bill Scan",
    quickMeter: "Meter Check",
    quickSplit: "Bill Split",
    quickVoice: "Suno Voice",
    speaking: "Bol raha hai…",
    trendTitle: "Consumption Trend",
    trendSub6m: "Mahana kWh vs 200-unit Protected limit",
    trendSub7d: "Rozana kWh istemaal (pichle 7 din)",
    range7d: "7-Din",
    range6m: "6-Mahine",
    shieldLabel: "200 kWh Shield",
  },
  scan: {
    title: "AI Bill Scanner & Auditor",
    subtitle: "Zero-storage OCR check + pakka Pakistan slab audit",
    zeroStorage: "Zero-Storage · Sirf Memory Mein",
    uploadTitle: "Apne bijli bill ki photo kheenchein ya upload karein",
    scanningTitle: "Bill scan ho raha hai…",
    uploadSub: "KE, LESCO, IESCO, MEPCO, HESCO, SEPCO, PESCO sab supported (JPG, PNG, WebP · max 4 MB).",
    uploadBtn: "Bill Photo Upload Karein",
    auditingBtn: "Audit ho raha hai…",
    demoTitle: "Offline Demo Bills Try Karein",
    demoSub: "Bina camera ya API key ke foran audit dekhein.",
    maskedAccount: "Masked Account",
    auditTitle: "Audit Nateeja",
    sunoBtn: "Suno",
    thinkingBtn: "Soch raha hai…",
    complaintBtn: "118 / NEPRA Shikayat Draft",
    colCharge: "Charge",
    colPrinted: "Printed",
    colAudit: "Engine Audit",
    colDelta: "Farq",
    totalPayable: "Kul Bill (Due Date Tak)",
    reconcileDiff: "Hisaab farq",
    modalTitle: "118 / NEPRA Shikayat Draft",
    copyDraft: "Draft Copy Karein",
    copied: "Copy ho gaya!",
  },
  asaan: {
    billStatusSafe: "Aap ka bill safe hai",
    billStatusCheck: "Is bill ka jaiza zaroori hai",
    avoidLateShort: "5% late fee se bachne ke liye due date se pehle jama karwayein",
    sunoSummary: "Sunain (Poora Khulasa)",
    speaking: "Bol raha hai…",
    shieldTitle: "200-Unit Protected Shield",
    shieldSub: "Kam rate ke liye mahana istemaal 200 units ke andar rakhein.",
    timelineTitle: "Aaj ki Loadshedding Timing",
    exemptNote: "Ye feeder loadshedding se free hai — aaj 24 ghante light expect hai.",
    actionsTitle: "Zaroori Kaam",
    actScan: "Bill ki Photo",
    actScanHint: "Chand second mein audit",
    actMeter: "Meter Reading Check",
    actMeterHint: "Mahine ke end ka andaza",
    actSplit: "Kirayedar Bill Split",
    actSplitHint: "WhatsApp par barabar hisaab",
    actCalc: "Appliances Hisaab",
    actCalcHint: "AC aur pankhon ka kharcha",
    actSolar: "Peak Hours aur Solar",
    actSolarHint: "Timing aur solar bachhat",
    actCall: "118 Helpline",
    actCallHint: "Seedhi complaint call",
    tipLabel: "Agla Smart Qadam",
    tipPlay: "Sunain",
  },
  calc: {
    title: "Appliance Calculator & Slab Simulator",
    subtitle: "Rozana ghante adjust karein taake agle mehngay slab se bach sakein.",
    projectedBill: "Andazan Mahana Bill",
    monthlyUnits: "Mahana Units",
    avgRate: "Ausat Rate",
    topChanges: "Top 3 Bachat Tips",
  },
  meter: {
    title: "Live Meter Check & Kirayedar Splitter",
    subtitle: "Mahine ke darmiyan pace dekhein aur kirayedar ka bill barabar taqseem karein.",
    paceTitle: "Live Meter Pace Check",
    lastReading: "Aakhri printed reading",
    onTrack: "Protected ke andar track par",
    atRisk: "200 kWh tootne ka khatra",
    todayReading: "Aaj ki Meter Reading",
    daysElapsed: "Guzre hue din",
    usedSoFar: "Ab tak istemaal",
    projected: "Andaza",
    splitterTitle: "Kirayedar Sub-Meter Splitter",
    splitterSub: "Barabar unit-wise taqseem — zero jhagra.",
    groundFloor: "Ground / Main Floor",
    upperFloor: "Upper / Sub-Meter Floor",
    blendedRate: "Effective rate",
    shareWhatsapp: "WhatsApp Receipt Share",
  },
  solar: {
    title: "Load Shedding Schedule, Peak Hours & Solar ROI",
    subtitle: "24-ghante feeder timeline aur 5 kW solar payback andaza.",
    peakStrip: "Peak Hours: Shaam 6:00 se Raat 10:00 · AC, istari aur motor peak time mein band rakhein.",
    peakBadge: "Peak Tariff",
    timelineTitle: "24-Ghante Timeline",
    exemptSub: "Load shedding exempt feeder (24/7 bijli).",
    legendOn: "ON",
    legendPeak: "Peak",
    legendOut: "Load Shedding",
    gridSpend: "Maujooda Grid Kharcha",
    annualSpend: "Salana kharcha",
    upsToggle: "UPS / Generator Kharcha Shamil (+Rs 3,500/mo)",
    solarTitle: "5 kW Rooftop Solar (On-Grid)",
    helplineTitle: "118 Helpline",
    helplineSub: "Seedhi complaint call ke liye tap karein",
    smsTitle: "8119 Free SMS Alerts",
    smsSub: "Load shedding updates ke liye Account # 8119 par SMS karein",
  },
  apkModal: {
    title: "Bijli Buddy Android APK",
    body: "Capacitor Android APK Phase 5 mein tayyar hoga. Tab tak tamam 6 screens browser mein use kar sakte hain.",
    cta: "Theek hai",
  },
};

const UR: Translations = {
  brand: "بجلی بڈی",
  nav: { home: "ہوم", scan: "اسکین", meter: "میٹر", calc: "حساب", solar: "سولر" },
  header: { asaan: "آسان", pro: "پرو", getApk: "APK حاصل کریں" },
  status: {
    powerOn: "بجلی موجود ہے",
    powerOut: "لوڈشیڈنگ جاری ہے",
    peakOn: "پیک آور جاری",
    protected: "محفوظ (Protected)",
    unprotected: "غیر محفوظ",
    prepReminder: "30 منٹ پہلے یاددہانی",
  },
  home: {
    greeting: "السلام علیکم",
    safePrefix: "آپ کا بل محفوظ ہے",
    attentionPrefix: "بل چیک کریں",
    duePrefix: "آخری تاریخ",
    avoidLate: "5% لیٹ فیس سے بچیں",
    lateFeeRisk: "لیٹ فیس خطرہ (1 تا 3 دن)",
    powerReturnsIn: "بجلی واپس آئے گی",
    nextOutage: "اگلی لوڈشیڈنگ",
    exemptFeeder: "مستثنیٰ فیڈر · 24 گھنٹے بجلی",
    radarTitle: "پروٹیکٹڈ ریڈار",
    radarSub: "200 یونٹس — پچھلے 6 مہینے کا تحفظ",
    kwhThisCycle: "یونٹس اس مہینے",
    headroomText: (left) => `محفوظ رعایت بچانے کے لیے ${left} یونٹس باقی ہیں۔`,
    spikeText: (spike) => `پچھلے مہینوں میں ${spike} یونٹس کی وجہ سے رعایت ختم ہوئی تھی۔`,
    exceededText: "200 یونٹس کی محفوظ حد عبور ہو چکی ہے۔",
    quickScan: "بل اسکین",
    quickMeter: "میٹر چیک",
    quickSplit: "بل تقسیم",
    quickVoice: "آواز سنیں",
    speaking: "بولا جا رہا ہے…",
    trendTitle: "بجلی کے استعمال کا رجحان",
    trendSub6m: "ماہانہ یونٹس بمقابلہ 200 یونٹس حد",
    trendSub7d: "روزانہ اندازاً استعمال (آخری 7 دن)",
    range7d: "7 دن",
    range6m: "6 مہینے",
    shieldLabel: "200 یونٹ حد",
  },
  scan: {
    title: "اے آئی بل اسکینر اور آڈیٹر",
    subtitle: "بغیر اسٹوریج کے محفوظ OCR اور مستند پاکستانی ٹیرف حساب",
    zeroStorage: "زیرو اسٹوریج · صرف میموری میں",
    uploadTitle: "بجلی کے بل کی تصویر کھینچیں یا اپلوڈ کریں",
    scanningTitle: "بل اسکین ہو رہا ہے…",
    uploadSub: "کے الیکٹرک، لیسکو، آئیسکو، میپکو، حیسکو، سیپکو اور پیسکو (زیادہ سے زیادہ 4 MB)۔",
    uploadBtn: "بل کی تصویر اپلوڈ کریں",
    auditingBtn: "آڈٹ جاری ہے…",
    demoTitle: "آف لائن ڈیمو بل آزمائیں",
    demoSub: "بغیر کیمرہ یا انٹرنیٹ کی کے فوری آڈٹ دیکھیں۔",
    maskedAccount: "محفوظ اکاؤنٹ نمبر",
    auditTitle: "آڈٹ نتیجہ",
    sunoBtn: "سنیں",
    thinkingBtn: "تیار ہو رہا ہے…",
    complaintBtn: "118 / نیپرا شکایت ڈرافٹ",
    colCharge: "مد",
    colPrinted: "پرنٹ شدہ",
    colAudit: "انجن آڈٹ",
    colDelta: "فرق",
    totalPayable: "کل واجب الادا (مقررہ تاریخ تک)",
    reconcileDiff: "حساب کا فرق",
    modalTitle: "118 / نیپرا شکایت ڈرافٹ",
    copyDraft: "ڈرافٹ کاپی کریں",
    copied: "کاپی ہو گیا!",
  },
  asaan: {
    billStatusSafe: "آپ کا بل محفوظ ہے",
    billStatusCheck: "اس بل کا جائزہ ضروری ہے",
    avoidLateShort: "5% لیٹ فیس سے بچنے کے لیے آخری تاریخ سے پہلے ادا کریں",
    sunoSummary: "سنیں (مکمل خلاصہ)",
    speaking: "بولا جا رہا ہے…",
    shieldTitle: "200 یونٹ پروٹیکٹڈ تحفظ",
    shieldSub: "کم نرخ کے لیے ماہانہ استعمال 200 یونٹس کے اندر رکھیں۔",
    timelineTitle: "آج کی لوڈشیڈنگ ٹائمنگ",
    exemptNote: "یہ فیڈر لوڈشیڈنگ سے مستثنیٰ ہے — آج 24 گھنٹے بجلی متوقع ہے۔",
    actionsTitle: "فوری سہولیات",
    actScan: "بل کی تصویر",
    actScanHint: "چند سیکنڈ میں بل آڈٹ",
    actMeter: "میٹر ریڈنگ چیک",
    actMeterHint: "مہینے کے آخر کا اندازہ",
    actSplit: "کرایہ دار بل تقسیم",
    actSplitHint: "واٹس ایپ پر برابر حساب",
    actCalc: "آلات کا حساب",
    actCalcHint: "اے سی اور پنکھے کا خرچ",
    actSolar: "پیک آورز اور سولر",
    actSolarHint: "ٹائمنگ اور سولر بچت",
    actCall: "118 ہیلپ لائن",
    actCallHint: "براہ راست شکایت کال",
    tipLabel: "اگلا مفید قدم",
    tipPlay: "سنیں",
  },
  calc: {
    title: "اپلائنس کیلکولیٹر اور سلیب سمیولیٹر",
    subtitle: "اگلے مہنگے سلیب سے بچنے کے لیے روزانہ گھنٹے تبدیل کریں۔",
    projectedBill: "اندازاً ماہانہ بل",
    monthlyUnits: "ماہانہ یونٹس",
    avgRate: "اوسط ریٹ",
    topChanges: "بچت کی 3 بہترین تجاویز",
  },
  meter: {
    title: "لائیو میٹر چیک اور کرایہ دار اسپلٹر",
    subtitle: "200 یونٹس کے مقابلے میں رفتار دیکھیں اور مشترکہ بل برابر تقسیم کریں۔",
    paceTitle: "لائیو میٹر اسپیڈ چیک",
    lastReading: "پچھلی ریڈنگ",
    onTrack: "محفوظ حد کے اندر",
    atRisk: "200 یونٹ سے بڑھنے کا خطرہ",
    todayReading: "آج کی میٹر ریڈنگ",
    daysElapsed: "گزشتہ دن",
    usedSoFar: "اب تک استعمال",
    projected: "اندازاً",
    splitterTitle: "کرایہ دار سب میٹر اسپلٹر",
    splitterSub: "برابر یونٹ کے حساب سے تقسیم — کوئی تنازعہ نہیں۔",
    groundFloor: "گراؤنڈ / مین فلور",
    upperFloor: "اوپر / سب میٹر فلور",
    blendedRate: "اوسط یونٹ ریٹ",
    shareWhatsapp: "واٹس ایپ رسید بھیجیں",
  },
  solar: {
    title: "لوڈشیڈنگ شیڈول، پیک آورز اور سولر ROI",
    subtitle: "24 گھنٹے فیڈر ٹائم لائن اور 5 کلو واٹ سولر کی بچت کا اندازہ۔",
    peakStrip: "پیک آورز: شام 6:00 سے رات 10:00 — اس وقت بھاری آلات کم چلائیں۔",
    peakBadge: "پیک ٹیرف",
    timelineTitle: "24 گھنٹے ٹائم لائن",
    exemptSub: "لوڈشیڈنگ سے مستثنیٰ فیڈر (24/7 بجلی)۔",
    legendOn: "آن",
    legendPeak: "پیک",
    legendOut: "بند",
    gridSpend: "موجودہ گرڈ خرچ",
    annualSpend: "سالانہ خرچ",
    upsToggle: "یو پی ایس / جنریٹر خرچ شامل کریں (+Rs 3,500/ماہ)",
    solarTitle: "5 کلو واٹ روف ٹاپ سولر",
    helplineTitle: "118 ہیلپ لائن",
    helplineSub: "شکایت کے لیے براہ راست کال کریں",
    smsTitle: "8119 مفت ایس ایم ایس الرٹ",
    smsSub: "لوڈشیڈنگ اطلاع کے لیے اکاؤنٹ نمبر 8119 پر بھیجیں",
  },
  apkModal: {
    title: "بجلی بڈی اینڈرائیڈ APK",
    body: "اینڈرائیڈ APK فیز 5 میں دستیاب ہوگا۔ فی الحال تمام 6 اسکرینز براؤزر میں دستیاب ہیں۔",
    cta: "سمجھ گیا",
  },
};

export function getTranslations(language: ExplainLanguage): Translations {
  if (language === "ur") return UR;
  if (language === "en") return EN;
  return ROMAN;
}
