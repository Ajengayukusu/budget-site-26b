// HomeLedger's router: hash routes, one page per section, and the
// wiring that makes every control on every page do what it says.

import { CURRENT_MONTH } from "./data.js";
import { monthLabel } from "./money.js";
import { loadState, addTransaction, deleteTransaction, setBudget, addToGoal, addGoal, setBillPaid, addBill } from "./store.js";
import { renderDashboard, renderTransactions, renderBudgets, renderGoals, renderBills, renderInsights } from "./views.js";

const state = loadState();
const view = document.getElementById("view");
const monthPill = document.getElementById("month-pill");
monthPill.textContent = monthLabel(CURRENT_MONTH);

// The transactions page keeps its filter while the list re-renders.
const txFilter = { category: "", q: "" };

const ROUTES = {
  "": () => renderDashboard(state),
  transactions: () => renderTransactions(state, txFilter),
  budgets: () => renderBudgets(state),
  goals: () => renderGoals(state),
  bills: () => renderBills(state),
  insights: () => renderInsights(state),
};

function route() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  const name = Object.prototype.hasOwnProperty.call(ROUTES, hash) ? hash : "";
  view.innerHTML = ROUTES[name]();
  document.querySelectorAll(".nav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === name);
  });
  window.scrollTo(0, 0);
}

function rerender() {
  route();
}

// Buttons that act on one row: delete a transaction, flip a bill.
view.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  if (button.dataset.action === "delete-tx") {
    deleteTransaction(state, button.dataset.id);
    rerender();
  }
  if (button.dataset.action === "toggle-bill") {
    const bill = state.bills.find((b) => b.id === button.dataset.id);
    if (bill) setBillPaid(state, bill.id, !bill.paid);
    rerender();
  }
});

// Forms live inside #view, so one submit listener covers them all.
view.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === "tx-form") {
    addTransaction(state, {
      date: data.get("date"),
      payee: data.get("payee"),
      category: data.get("category"),
      kind: data.get("kind"),
      amount: Number(data.get("amount")),
    });
    txFilter.category = "";
    txFilter.q = "";
  }
  if (form.classList.contains("budget-form")) {
    setBudget(state, form.dataset.category, Number(data.get("amount")));
  }
  if (form.classList.contains("goal-form")) {
    addToGoal(state, form.dataset.goal, Number(data.get("amount")));
  }
  if (form.id === "goal-form") {
    addGoal(state, data.get("name"), Number(data.get("target")));
  }
  if (form.id === "bill-form") {
    addBill(state, data.get("name"), Number(data.get("amount")), Number(data.get("dueDay")));
  }
  rerender();
});

// The filter controls re-render the list as the user types or picks.
view.addEventListener("input", (event) => {
  if (event.target.id === "filter-q") {
    txFilter.q = event.target.value;
    const pos = event.target.selectionStart;
    rerender();
    const again = document.getElementById("filter-q");
    if (again) {
      again.focus();
      again.setSelectionRange(pos, pos);
    }
  }
});

view.addEventListener("change", (event) => {
  if (event.target.id === "filter-category") {
    txFilter.category = event.target.value;
    rerender();
  }
});

window.addEventListener("hashchange", route);
route();
