// HomeLedger's state: one object kept in localStorage, seeded from
// data.js on first visit. Every change goes through the helpers here
// so the pages always render from the same figures.

import { buildSeed, CURRENT_MONTH } from "./data.js";
import { monthOf } from "./money.js";

const STORAGE_KEY = "homeledger-v1";

function freshState() {
  const seed = buildSeed();
  return {
    transactions: seed.transactions,
    budgets: seed.budgets,
    goals: seed.goals,
    bills: seed.bills,
    seededAt: CURRENT_MONTH,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets) return parsed;
    }
  } catch (err) {
    // A damaged save falls back to the seed rather than a blank page.
  }
  const state = freshState();
  saveState(state);
  return state;
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const state = freshState();
  saveState(state);
  return state;
}

export function monthTransactions(state, month) {
  return state.transactions.filter((t) => monthOf(t.date) === month);
}

export function monthIncome(state, month) {
  return monthTransactions(state, month)
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpent(state, month, keys) {
  return monthTransactions(state, month)
    .filter((t) => t.amount < 0 && (!keys || keys.includes(t.category)))
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
}

export function spentByCategory(state, month) {
  const out = {};
  for (const t of monthTransactions(state, month)) {
    if (t.amount >= 0 || t.category === "income") continue;
    out[t.category] = (out[t.category] || 0) + Math.abs(t.amount);
  }
  return out;
}

export function addTransaction(state, fields) {
  const tx = {
    id: "u" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
    date: fields.date,
    payee: fields.payee.trim(),
    category: fields.category,
    amount: fields.kind === "income" ? Math.abs(fields.amount) : -Math.abs(fields.amount),
  };
  state.transactions.unshift(tx);
  saveState(state);
  return tx;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudget(state, key, amount) {
  state.budgets[key] = Math.max(0, Math.round(amount));
  saveState(state);
}

export function addToGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return null;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  saveState(state);
  return goal;
}

export function addGoal(state, name, target) {
  const goal = {
    id: "u" + Date.now().toString(36),
    name: name.trim(),
    saved: 0,
    target: Math.max(1, Math.round(target)),
    note: "A new goal for the household.",
  };
  state.goals.push(goal);
  saveState(state);
  return goal;
}

export function setBillPaid(state, id, paid) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return null;
  bill.paid = paid;
  saveState(state);
  return bill;
}

export function addBill(state, name, amount, dueDay) {
  const bill = {
    id: "u" + Date.now().toString(36),
    name: name.trim(),
    amount: Math.round(amount * 100) / 100,
    dueDay: Math.min(28, Math.max(1, dueDay)),
    autopay: false,
    paid: false,
  };
  state.bills.push(bill);
  saveState(state);
  return bill;
}
