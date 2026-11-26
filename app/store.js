// HomeLedger's store: a single state object, written to localStorage on
// every change, plus the sums each page needs. The first visit seeds the
// starter household from data.js; from then on, the household's own
// figures are the ones that count.

import { seedState, EXPENSE_CATEGORIES } from './data.js';
import { monthKeyOf, recentMonths } from './money.js';

const STORAGE_KEY = 'homeledger-state-v1';

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // A damaged save must never lock a household out of its own budget.
  }
  const fresh = seedState();
  persist(fresh);
  return fresh;
}

function persist(next = state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the site still works for this visit.
  }
}

export function getState() {
  return state;
}

export function resetToStarter() {
  state = seedState();
  persist();
}

// --- Transactions -----------------------------------------------------------

export function addTransaction({ date, type, category, note, amount }) {
  const entry = {
    id: `tx-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
    date,
    type,
    category,
    note: note.trim(),
    amount,
  };
  state.transactions.push(entry);
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : 1));
  persist();
  return entry;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  persist();
}

export function transactionsInMonth(monthKey) {
  return state.transactions.filter((t) => monthKeyOf(t.date) === monthKey);
}

export function sumByType(list, type) {
  return list.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0);
}

// Money in, money out and what is left, for one month.
export function monthTotals(monthKey) {
  const list = transactionsInMonth(monthKey);
  const income = sumByType(list, 'income');
  const spent = sumByType(list, 'expense');
  return { income, spent, left: income - spent, count: list.length };
}

// Spending per expense category for one month, biggest first, zeros dropped.
export function categoryTotals(monthKey) {
  const totals = new Map();
  for (const t of transactionsInMonth(monthKey)) {
    if (t.type !== 'expense') continue;
    totals.set(t.category, (totals.get(t.category) || 0) + t.amount);
  }
  return [...totals.entries()]
    .map(([id, total]) => ({ id, total }))
    .sort((a, b) => b.total - a.total);
}

// Money in against money out for the last n months ending at monthKey.
export function monthlySeries(monthKey, n = 6) {
  return recentMonths(monthKey, n).map((key) => ({ key, ...monthTotals(key) }));
}

// Average spend per day so far in a month, and the month-end total the
// household reaches if it keeps spending at that pace.
export function dailyPace(monthKey) {
  const { spent } = monthTotals(monthKey);
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const now = new Date();
  const isCurrent = monthKeyOf(now) === monthKey;
  const elapsed = isCurrent ? now.getDate() : daysInMonth;
  const perDay = elapsed > 0 ? spent / elapsed : 0;
  return { perDay, projected: perDay * daysInMonth, daysInMonth, elapsed };
}

// --- Budgets ----------------------------------------------------------------

export function budgetFor(categoryId) {
  return state.budgets[categoryId] || 0;
}

export function setBudget(categoryId, amount) {
  if (amount > 0) state.budgets[categoryId] = amount;
  else delete state.budgets[categoryId];
  persist();
}

// Every expense category with its limit, its spend and what is left, for a month.
export function budgetRows(monthKey) {
  const spent = new Map(categoryTotals(monthKey).map((row) => [row.id, row.total]));
  return EXPENSE_CATEGORIES.map((cat) => {
    const limit = budgetFor(cat.id);
    const used = spent.get(cat.id) || 0;
    return { ...cat, limit, used, left: limit - used, ratio: limit > 0 ? used / limit : 0 };
  });
}

// --- Goals ------------------------------------------------------------------

export function addGoal({ name, target, due }) {
  state.goals.push({
    id: `goal-${Date.now().toString(36)}`,
    name: name.trim(),
    target,
    saved: 0,
    due: due || '',
  });
  persist();
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return;
  goal.saved = Math.max(0, Math.round((goal.saved + amount) * 100) / 100);
  persist();
}

export function deleteGoal(id) {
  state.goals = state.goals.filter((g) => g.id !== id);
  persist();
}

// --- Bills ------------------------------------------------------------------

export function toggleBillPaid(id, monthKey) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return;
  bill.paidMonths = bill.paidMonths || {};
  if (bill.paidMonths[monthKey]) delete bill.paidMonths[monthKey];
  else bill.paidMonths[monthKey] = true;
  persist();
}

export function addBill({ name, amount, day, category }) {
  state.bills.push({
    id: `bill-${Date.now().toString(36)}`,
    name: name.trim(),
    amount,
    day,
    category,
    paidMonths: {},
  });
  persist();
}

export function deleteBill(id) {
  state.bills = state.bills.filter((b) => b.id !== id);
  persist();
}
