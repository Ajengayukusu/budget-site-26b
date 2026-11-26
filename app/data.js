// Seed data for HomeLedger. The Hartono household: Maya (teacher) and
// Dimas (engineer), with kids Kirana and Bima. November 2026 is the
// current month; June–October are kept as history for the Insights page.
// Spending is negative, income positive. All figures are US dollars.

export const CURRENT_MONTH = "2026-11";
export const TODAY = "2026-11-26";
export const HOUSEHOLD = "The Hartono household";

export const CATEGORIES = [
  { key: "housing", label: "Housing", color: "#1f5c46", budget: 1850 },
  { key: "groceries", label: "Groceries", color: "#2e7d4f", budget: 720 },
  { key: "utilities", label: "Utilities", color: "#2f6f8f", budget: 260 },
  { key: "transport", label: "Transport", color: "#7a5c2e", budget: 310 },
  { key: "dining", label: "Dining out", color: "#b3402e", budget: 240 },
  { key: "fun", label: "Fun & outings", color: "#8a5fb0", budget: 180 },
  { key: "health", label: "Health", color: "#3a7d7a", budget: 150 },
  { key: "kids", label: "Kids", color: "#c97b2d", budget: 320 },
  { key: "clothing", label: "Clothing", color: "#5b6b8c", budget: 120 },
  { key: "savings", label: "Savings", color: "#e8a13a", budget: 900 },
];

export function categoryOf(key) {
  return CATEGORIES.find((c) => c.key === key) || { key, label: key, color: "#888888", budget: 0 };
}

export const SPENDING_KEYS = CATEGORIES.filter((c) => c.key !== "savings").map((c) => c.key);

const PAYEES = {
  housing: ["Hartono Property — rent"],
  groceries: ["GreenMart", "FreshBox Market", "Pasar Pagi"],
  utilities: ["City Power", "City Water", "NetHome"],
  transport: ["Shell Station", "CityTransit", "GoRide"],
  dining: ["Warung Sari", "Kopi Kita", "Bakso Pak Budi"],
  fun: ["Cineplex", "BookHaven", "GameZone"],
  health: ["VitaPlus Pharmacy", "DentalCare", "FitGym"],
  kids: ["Piano lessons — Kirana", "SportZone", "School Supplies Co"],
  clothing: ["ModaCo", "Uniqlo", "Thrift Corner"],
  savings: ["Transfer to emergency fund"],
};

// November 2026, written out in full: this is the month the
// dashboard, transactions and budgets pages show.
export const NOVEMBER_TRANSACTIONS = [
  { id: "n01", date: "2026-11-01", payee: "Maya — salary", category: "income", amount: 1700 },
  { id: "n02", date: "2026-11-01", payee: "Hartono Property — rent", category: "housing", amount: -1750 },
  { id: "n03", date: "2026-11-02", payee: "GreenMart", category: "groceries", amount: -86.4 },
  { id: "n04", date: "2026-11-03", payee: "Shell Station", category: "transport", amount: -42 },
  { id: "n05", date: "2026-11-04", payee: "Warung Sari", category: "dining", amount: -38.5 },
  { id: "n06", date: "2026-11-05", payee: "Dimas — salary", category: "income", amount: 2050 },
  { id: "n07", date: "2026-11-06", payee: "City Power", category: "utilities", amount: -118 },
  { id: "n08", date: "2026-11-07", payee: "GreenMart", category: "groceries", amount: -94.2 },
  { id: "n09", date: "2026-11-08", payee: "SportZone — sneakers for Bima", category: "kids", amount: -68 },
  { id: "n10", date: "2026-11-09", payee: "VitaPlus Pharmacy", category: "health", amount: -34.8 },
  { id: "n11", date: "2026-11-10", payee: "Cineplex — movie night", category: "fun", amount: -32 },
  { id: "n12", date: "2026-11-12", payee: "NetHome — internet", category: "utilities", amount: -65 },
  { id: "n13", date: "2026-11-13", payee: "GreenMart", category: "groceries", amount: -77.9 },
  { id: "n14", date: "2026-11-14", payee: "CityTransit — bus passes", category: "transport", amount: -48 },
  { id: "n15", date: "2026-11-15", payee: "Maya — salary", category: "income", amount: 1700 },
  { id: "n16", date: "2026-11-15", payee: "Transfer to emergency fund", category: "savings", amount: -450 },
  { id: "n17", date: "2026-11-16", payee: "Kopi Kita", category: "dining", amount: -24.6 },
  { id: "n18", date: "2026-11-17", payee: "City Water", category: "utilities", amount: -46 },
  { id: "n19", date: "2026-11-18", payee: "ModaCo — winter jackets", category: "clothing", amount: -112 },
  { id: "n20", date: "2026-11-19", payee: "GreenMart", category: "groceries", amount: -102.3 },
  { id: "n21", date: "2026-11-20", payee: "Dimas — salary", category: "income", amount: 2050 },
  { id: "n22", date: "2026-11-21", payee: "Tutoring — Maya", category: "income", amount: 120 },
  { id: "n23", date: "2026-11-22", payee: "Shell Station", category: "transport", amount: -38.75 },
  { id: "n24", date: "2026-11-23", payee: "Piano lessons — Kirana", category: "kids", amount: -90 },
  { id: "n25", date: "2026-11-24", payee: "Warung Sari", category: "dining", amount: -41.2 },
  { id: "n26", date: "2026-11-25", payee: "GreenMart", category: "groceries", amount: -88.1 },
  { id: "n27", date: "2026-11-26", payee: "VitaPlus Pharmacy", category: "health", amount: -22.4 },
];

// Monthly spending totals for June–October 2026, used to build the
// history the Insights page charts. Each month's total per category is
// split across two ordinary purchases below.
const PAST_MONTH_TOTALS = {
  "2026-06": { housing: 1750, groceries: 668, utilities: 244, transport: 296, dining: 212, fun: 164, health: 88, kids: 274, clothing: 96 },
  "2026-07": { housing: 1750, groceries: 702, utilities: 238, transport: 322, dining: 268, fun: 196, health: 132, kids: 301, clothing: 154 },
  "2026-08": { housing: 1750, groceries: 655, utilities: 271, transport: 288, dining: 198, fun: 148, health: 74, kids: 356, clothing: 62 },
  "2026-09": { housing: 1750, groceries: 711, utilities: 252, transport: 305, dining: 231, fun: 171, health: 118, kids: 289, clothing: 138 },
  "2026-10": { housing: 1750, groceries: 689, utilities: 247, transport: 341, dining: 254, fun: 183, health: 96, kids: 312, clothing: 84 },
};

export const PAST_MONTHS = Object.keys(PAST_MONTH_TOTALS);

export const SEED_GOALS = [
  { id: "g1", name: "Emergency fund", saved: 4350, target: 6000, note: "Six months of essentials, for a rainy day." },
  { id: "g2", name: "Family holiday — Lombok", saved: 1150, target: 2400, note: "Flights and a beach house next July." },
  { id: "g3", name: "Laptop for Kirana", saved: 520, target: 900, note: "For schoolwork and her coding club." },
];

export const SEED_BILLS = [
  { id: "b1", name: "Rent — Hartono Property", amount: 1750, dueDay: 1, autopay: true, paid: true },
  { id: "b2", name: "Electricity — City Power", amount: 118, dueDay: 12, autopay: true, paid: true },
  { id: "b3", name: "Water — City Water", amount: 46, dueDay: 15, autopay: true, paid: true },
  { id: "b4", name: "Internet — NetHome", amount: 65, dueDay: 18, autopay: true, paid: true },
  { id: "b5", name: "Home insurance", amount: 132, dueDay: 27, autopay: false, paid: false },
  { id: "b6", name: "Phone — Dimas", amount: 84, dueDay: 28, autopay: false, paid: false },
  { id: "b7", name: "Gym — FitGym", amount: 45, dueDay: 8, autopay: true, paid: true },
  { id: "b8", name: "Streaming — CineStream", amount: 16, dueDay: 9, autopay: true, paid: true },
];

function round2(n) {
  return Math.round(n * 100) / 100;
}

// Build the full history: November's written-out rows plus, for each
// earlier month, two ordinary purchases per category that add up to
// that month's totals, and the two salaries each month.
export function buildSeed() {
  const transactions = [...NOVEMBER_TRANSACTIONS];
  PAST_MONTHS.forEach((month, mi) => {
    const totals = PAST_MONTH_TOTALS[month];
    for (const cat of Object.keys(totals)) {
      const total = totals[cat];
      const names = PAYEES[cat];
      const first = round2(total * 0.55);
      const second = round2(total - first);
      transactions.push({
        id: `h-${month}-${cat}-a`,
        date: `${month}-06`,
        payee: names[mi % names.length],
        category: cat,
        amount: -first,
      });
      transactions.push({
        id: `h-${month}-${cat}-b`,
        date: `${month}-19`,
        payee: names[(mi + 1) % names.length],
        category: cat,
        amount: -second,
      });
    }
    transactions.push({ id: `h-${month}-inc-a`, date: `${month}-01`, payee: "Maya — salary", category: "income", amount: 1700 });
    transactions.push({ id: `h-${month}-inc-b`, date: `${month}-05`, payee: "Dimas — salary", category: "income", amount: 2050 });
    transactions.push({ id: `h-${month}-inc-c`, date: `${month}-15`, payee: "Maya — salary", category: "income", amount: 1700 });
    transactions.push({ id: `h-${month}-inc-d`, date: `${month}-20`, payee: "Dimas — salary", category: "income", amount: 2050 });
    transactions.push({ id: `h-${month}-sav`, date: `${month}-15`, payee: "Transfer to emergency fund", category: "savings", amount: -450 });
  });
  transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return {
    transactions,
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.key, c.budget])),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
  };
}
