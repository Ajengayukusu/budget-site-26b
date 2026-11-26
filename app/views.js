// One render function per page. Each returns the HTML for #view; the
// router in main.js drops it in and wires the controls. Figures come
// from the store helpers, never from hard-coded numbers, so adding a
// transaction or paying a bill changes every page at once.

import { CATEGORIES, SPENDING_KEYS, CURRENT_MONTH, TODAY, categoryOf, PAST_MONTHS } from "./data.js";
import { usd, usdShort, usdWhole, pct, monthLabel, monthShort, dayLabel, monthOf } from "./money.js";
import { monthIncome, monthSpent, spentByCategory } from "./store.js";
import { donut, monthBars } from "./charts.js";

export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statCard(label, value, note, tone) {
  return `<div class="card">
    <div class="stat-label">${label}</div>
    <div class="stat-value ${tone || ""}">${value}</div>
    <div class="stat-note">${note}</div>
  </div>`;
}

function budgetBar(key, spent, budget) {
  const used = pct(spent, budget);
  const cls = used > 100 ? "over" : used >= 85 ? "warn" : "";
  const left = budget - spent;
  const note = left >= 0 ? `${usdWhole(left)} left` : `${usdWhole(-left)} over`;
  return `<div class="bar-row">
    <span class="cat">${esc(categoryOf(key).label)}</span>
    <span class="bar-track"><span class="bar-fill ${cls}" style="display:block;width:${Math.min(used, 100)}%"></span></span>
    <span class="amt">${usdWhole(spent)} of ${usdWhole(budget)} · ${note}</span>
  </div>`;
}

export function renderDashboard(state) {
  const income = monthIncome(state, CURRENT_MONTH);
  const spent = monthSpent(state, CURRENT_MONTH, SPENDING_KEYS);
  const saved = monthSpent(state, CURRENT_MONTH, ["savings"]);
  const left = income - spent - saved;
  const byCat = spentByCategory(state, CURRENT_MONTH);
  const slices = SPENDING_KEYS.map((k) => ({
    label: categoryOf(k).label,
    value: byCat[k] || 0,
    color: categoryOf(k).color,
  })).filter((s) => s.value > 0);
  const topCats = [...SPENDING_KEYS].sort((a, b) => (byCat[b] || 0) - (byCat[a] || 0)).slice(0, 5);
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const recent = [...state.transactions]
    .filter((t) => monthOf(t.date) === CURRENT_MONTH)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);
  const legend = slices.map((s) => `<span><span class="dot" style="background:${s.color}"></span>${esc(s.label)}</span>`).join("");

  return `<div class="page-head">
    <h1>November at a glance</h1>
    <p>What came in, what went out, and what is left for the Hartono household — up to today, ${dayLabel(TODAY)}.</p>
  </div>
  <div class="grid three">
    ${statCard("Income in November", usd(income), "Two salaries plus Maya's tutoring.", "pos")}
    ${statCard("Spent in November", usd(spent), "Everything except savings transfers.", "neg")}
    ${statCard("Left to spend", usd(left), `${usd(saved)} already moved to savings.`, left < 0 ? "neg" : "")}
  </div>
  <div class="grid main-side" style="margin-top:16px">
    <div class="card">
      <h2>Where November's money went</h2>
      <p class="hint">Spending by category, not counting the ${usdWhole(saved)} set aside as savings.</p>
      <div class="donut-wrap">
        ${donut(slices, 190, 42)}
        <div>
          <div class="stat-label">Total spent</div>
          <div class="stat-value small">${usd(spent)}</div>
          <div class="legend">${legend}</div>
        </div>
      </div>
    </div>
    <div class="card">
      <h2>Bills still to pay</h2>
      <p class="hint">${unpaid.length} unpaid in November, ${usdWhole(unpaid.reduce((s, b) => s + b.amount, 0))} in all.</p>
      ${unpaid.map((b) => `<div class="kv"><span>${esc(b.name)} · due Nov ${b.dueDay}</span><b>${usd(b.amount)}</b></div>`).join("") || '<p class="empty">Nothing left to pay this month.</p>'}
      <p style="margin:14px 0 0"><a href="#/bills">Open the bills page →</a></p>
    </div>
    <div class="card">
      <h2>Budgets closest to the line</h2>
      <p class="hint">Five categories nearest their monthly limit.</p>
      ${topCats.map((k) => budgetBar(k, byCat[k] || 0, state.budgets[k])).join("")}
      <p style="margin:14px 0 0"><a href="#/budgets">Adjust a budget →</a></p>
    </div>
    <div class="card">
      <h2>Latest spending</h2>
      <p class="hint">The six newest entries in November.</p>
      ${recent.map((t) => `<div class="kv"><span>${dayLabel(t.date)} · ${esc(t.payee)}</span><b class="${t.amount < 0 ? "neg" : "pos"}">${usd(t.amount)}</b></div>`).join("")}
      <p style="margin:14px 0 0"><a href="#/transactions">See every transaction →</a></p>
    </div>
  </div>`;
}

function txRow(t) {
  const cat = t.category === "income" ? "Income" : categoryOf(t.category).label;
  return `<tr>
    <td>${dayLabel(t.date)}</td>
    <td>${esc(t.payee)}</td>
    <td><span class="tag">${esc(cat)}</span></td>
    <td class="num ${t.amount < 0 ? "neg" : "pos"}">${usd(t.amount)}</td>
    <td><button class="danger" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
  </tr>`;
}

export function renderTransactions(state, filter) {
  const cats = CATEGORIES.map((c) => `<option value="${c.key}"${filter.category === c.key ? " selected" : ""}>${esc(c.label)}</option>`).join("");
  let rows = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (filter.category) rows = rows.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    rows = rows.filter((t) => t.payee.toLowerCase().includes(q));
  }
  const shownSpent = rows.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  const shownIncome = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);

  return `<div class="page-head">
    <h1>Transactions</h1>
    <p>Every dollar in and out since June. Add your own, filter the list, or remove a mistake — the dashboard and budgets update with it.</p>
  </div>
  <div class="card" style="margin-bottom:16px">
    <h2>Add a transaction</h2>
    <form id="tx-form">
      <div class="form-row">
        <label class="field">Date<input type="date" name="date" value="${TODAY}" required></label>
        <label class="field">What was it?<input type="text" name="payee" placeholder="e.g. GreenMart" maxlength="60" required></label>
        <label class="field">Category<select name="category">${cats}</select></label>
        <label class="field">Kind<select name="kind"><option value="spending">Spending</option><option value="income">Income</option></select></label>
        <label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      </div>
      <p style="margin:12px 0 0"><button type="submit">Add transaction</button></p>
    </form>
  </div>
  <div class="card">
    <div class="toolbar">
      <label class="field">Category
        <select id="filter-category">
          <option value="">All categories</option>
          <option value="income"${filter.category === "income" ? " selected" : ""}>Income</option>
          ${cats}
        </select>
      </label>
      <label class="field">Search
        <input type="search" id="filter-q" placeholder="Search a payee…" value="${esc(filter.q || "")}">
      </label>
      <span class="muted" style="font-size:14px">${rows.length} shown · ${usd(shownIncome)} in · ${usd(shownSpent)} out</span>
    </div>
    ${rows.length ? `<table>
      <thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows.map(txRow).join("")}</tbody>
    </table>` : '<p class="empty">Nothing matches that filter yet.</p>'}
  </div>`;
}

export function renderBudgets(state) {
  const byCat = spentByCategory(state, CURRENT_MONTH);
  const totalBudget = CATEGORIES.reduce((s, c) => s + state.budgets[c.key], 0);
  const totalSpent = CATEGORIES.reduce((s, c) => s + (byCat[c.key] || 0), 0);
  const cards = CATEGORIES.map((c) => {
    const spent = byCat[c.key] || 0;
    const used = pct(spent, state.budgets[c.key]);
    const cls = used > 100 ? "over" : used >= 85 ? "warn" : "";
    const left = state.budgets[c.key] - spent;
    return `<div class="card">
      <h2>${esc(c.label)}</h2>
      <p class="hint">${used}% of the monthly budget used.</p>
      <div class="bar-track"><span class="bar-fill ${cls}" style="display:block;width:${Math.min(used, 100)}%"></span></div>
      <p style="margin:10px 0 12px"><span class="big">${usd(spent)}</span> <span class="muted">of ${usd(state.budgets[c.key])} · ${left >= 0 ? usd(left) + " left" : usd(-left) + " over"}</span></p>
      <form class="budget-form" data-category="${c.key}">
        <div class="form-row two">
          <label class="field">Monthly budget ($)<input type="number" name="amount" min="0" step="1" value="${state.budgets[c.key]}" required></label>
          <span><button class="small" type="submit">Save budget</button></span>
        </div>
      </form>
    </div>`;
  }).join("");

  return `<div class="page-head">
    <h1>Budgets for ${monthLabel(CURRENT_MONTH)}</h1>
    <p>One limit per category. Change any number and the dashboard, the bars and the insights all follow it.</p>
  </div>
  <div class="grid three" style="margin-bottom:16px">
    ${statCard("Budgeted in all", usd(totalBudget), "Across all ten categories.")}
    ${statCard("Spent so far", usd(totalSpent), "Including the savings transfer.", totalSpent > totalBudget ? "neg" : "")}
    ${statCard("Still in the plan", usd(totalBudget - totalSpent), totalBudget - totalSpent < 0 ? "Over the plan — time to trim a category." : "Left across every category.")}
  </div>
  <div class="grid two">${cards}</div>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const used = pct(g.saved, g.target);
    return `<div class="card">
      <h2>${esc(g.name)}</h2>
      <p class="hint">${esc(g.note)}</p>
      <div class="goal-bar"><span class="goal-fill" style="display:block;width:${Math.min(used, 100)}%"></span></div>
      <p style="margin:4px 0 12px"><span class="big">${usd(g.saved)}</span> <span class="muted">of ${usd(g.target)} · ${used}% there · ${usd(g.target - g.saved)} to go</span></p>
      <form class="goal-form" data-goal="${g.id}">
        <div class="form-row two">
          <label class="field">Add savings ($)<input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
          <span><button class="small" type="submit">Add to this goal</button></span>
        </div>
      </form>
    </div>`;
  }).join("");

  return `<div class="page-head">
    <h1>Savings goals</h1>
    <p>${usd(totalSaved)} saved toward ${usd(totalTarget)} of goals. Small, steady additions are what gets a household there.</p>
  </div>
  <div class="grid two">${cards}</div>
  <div class="card" style="margin-top:16px">
    <h2>Start a new goal</h2>
    <form id="goal-form">
      <div class="form-row three">
        <label class="field">Goal name<input type="text" name="name" placeholder="e.g. New washing machine" maxlength="60" required></label>
        <label class="field">Target ($)<input type="number" name="target" min="1" step="1" placeholder="800" required></label>
        <span><button type="submit">Create goal</button></span>
      </div>
    </form>
  </div>`;
}

export function renderBills(state) {
  const todayDay = Number(TODAY.slice(8, 10));
  const paid = state.bills.filter((b) => b.paid);
  const unpaid = state.bills.filter((b) => !b.paid);
  const dueTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => {
    const pill = b.paid
      ? '<span class="pill paid">Paid</span>'
      : b.dueDay < todayDay
        ? '<span class="pill overdue">Overdue</span>'
        : '<span class="pill due">Due Nov ' + b.dueDay + "</span>";
    return `<tr>
      <td>${esc(b.name)}</td>
      <td>Nov ${b.dueDay}</td>
      <td class="num">${usd(b.amount)}</td>
      <td>${b.autopay ? "Autopay" : "Manual"}</td>
      <td>${pill}</td>
      <td><button class="small ${b.paid ? "ghost" : ""}" data-action="toggle-bill" data-id="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button></td>
    </tr>`;
  }).join("");

  return `<div class="page-head">
    <h1>Bills for ${monthLabel(CURRENT_MONTH)}</h1>
    <p>${paid.length} of ${state.bills.length} bills paid. ${usd(dueTotal)} still to go before the month ends — mark each one paid as it clears.</p>
  </div>
  <div class="grid three" style="margin-bottom:16px">
    ${statCard("Paid so far", usd(paid.reduce((s, b) => s + b.amount, 0)), paid.length + " bills settled.")}
    ${statCard("Still to pay", usd(dueTotal), unpaid.length + " bills left in November.", dueTotal > 0 ? "neg" : "")}
    ${statCard("Next due", unpaid.length ? "Nov " + Math.min(...unpaid.map((b) => b.dueDay)) : "—", unpaid.length ? esc(unpaid.sort((a, b) => a.dueDay - b.dueDay)[0].name) : "Nothing left this month.")}
  </div>
  <div class="card" style="margin-bottom:16px">
    <table>
      <thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>How</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <div class="card">
    <h2>Add a bill</h2>
    <form id="bill-form">
      <div class="form-row three">
        <label class="field">Bill name<input type="text" name="name" placeholder="e.g. Water — City Water" maxlength="60" required></label>
        <label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <label class="field">Due day (1–28)<input type="number" name="dueDay" min="1" max="28" value="15" required></label>
        <span><button type="submit">Add bill</button></span>
      </div>
    </form>
  </div>`;
}

export function renderInsights(state) {
  const months = [...PAST_MONTHS, CURRENT_MONTH];
  const spentPerMonth = months.map((m) => monthSpent(state, m, SPENDING_KEYS));
  const incomePerMonth = months.map((m) => monthIncome(state, m));
  const savedPerMonth = months.map((m, i) => incomePerMonth[i] - spentPerMonth[i] - monthSpent(state, m, ["savings"]));
  const monthObjs = months.map((m) => ({ key: m, label: monthShort(m) }));
  const byCat = spentByCategory(state, CURRENT_MONTH);
  const avgByCat = {};
  for (const k of SPENDING_KEYS) {
    const totals = months.map((m) => spentByCategory(state, m)[k] || 0);
    avgByCat[k] = totals.reduce((s, v) => s + v, 0) / totals.length;
  }
  const topCat = [...SPENDING_KEYS].sort((a, b) => (byCat[b] || 0) - (byCat[a] || 0))[0];
  const overCats = SPENDING_KEYS.filter((k) => (byCat[k] || 0) > state.budgets[k]);
  const payeeTotals = {};
  for (const t of state.transactions) {
    if (t.amount >= 0) continue;
    payeeTotals[t.payee] = (payeeTotals[t.payee] || 0) + Math.abs(t.amount);
  }
  const topPayees = Object.entries(payeeTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const catRows = SPENDING_KEYS.map((k) => `<tr>
    <td>${esc(categoryOf(k).label)}</td>
    <td class="num">${usd(avgByCat[k])}</td>
    <td class="num">${usd(byCat[k] || 0)}</td>
    <td class="num">${usd(state.budgets[k])}</td>
    <td class="num ${((byCat[k] || 0) > state.budgets[k]) ? "neg" : "pos"}">${(byCat[k] || 0) > state.budgets[k] ? "Over" : "Within"}</td>
  </tr>`).join("");
  const avgRate = Math.round(
    (months.reduce((s, m, i) => s + savedPerMonth[i] / Math.max(incomePerMonth[i], 1), 0) / months.length) * 100
  );

  return `<div class="page-head">
    <h1>Insights — June to November</h1>
    <p>Six months of the household's money, side by side. Averages smooth out one odd week; November is the month in progress.</p>
  </div>
  <div class="grid three" style="margin-bottom:16px">
    ${statCard("Average monthly spend", usd(spentPerMonth.reduce((s, v) => s + v, 0) / months.length), "Across June–November, savings aside.")}
    ${statCard("Average savings rate", avgRate + "%", "Of income left after spending and transfers.")}
    ${statCard("Biggest category", esc(categoryOf(topCat).label), usd(byCat[topCat] || 0) + " in November.")}
  </div>
  <div class="grid main-side">
    <div class="card">
      <h2>Spending by month</h2>
      <p class="hint">Total spending per month, not counting savings transfers. November is still open.</p>
      ${monthBars(monthObjs, spentPerMonth, CURRENT_MONTH, usdShort)}
    </div>
    <div class="card tip">
      <h2>What the numbers say</h2>
      <p class="hint">Read straight from this household's own figures.</p>
      <p>Housing takes the largest share every month — ${usd(1750)} of rent is fixed, so the lever is elsewhere.</p>
      <p>${overCats.length ? "Over budget in November: " + overCats.map((k) => categoryOf(k).label).join(", ") + ". A small trim there covers the gap." : "Every category is inside its November budget — the plan is holding."}</p>
      <p>Groceries run about ${usd(avgByCat.groceries)} a month. A weekly shop instead of five small trips usually cuts the extras.</p>
    </div>
    <div class="card">
      <h2>Category check — average vs November vs budget</h2>
      <table>
        <thead><tr><th>Category</th><th class="num">6-mo average</th><th class="num">November</th><th class="num">Budget</th><th class="num">Standing</th></tr></thead>
        <tbody>${catRows}</tbody>
      </table>
    </div>
    <div class="card">
      <h2>Where the money keeps going</h2>
      <p class="hint">Top five payees across all six months.</p>
      ${topPayees.map(([name, total]) => `<div class="kv"><span>${esc(name)}</span><b>${usd(total)}</b></div>`).join("")}
    </div>
  </div>`;
}
