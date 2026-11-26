// Hearth Ledger — routing, rendering and every control on the site.
// State the household changes (budgets, paid bills, goal top-ups, added
// and deleted transactions) is kept in this browser's localStorage only.
import { HOUSEHOLD, CATEGORIES, MONTHS, MONTH_ORDER, TRANSACTIONS, BILLS, GOALS, TIPS } from "./data.js";
import { donutChart, monthBars, trendChart, progressBar } from "./charts.js";

const STORE_KEY = "hearth-ledger-v1";
const CAT = {};
for (const c of CATEGORIES) CAT[c.id] = c;

function loadState() {
  const blank = { budgets: {}, billsPaid: {}, goalsSaved: {}, extraTx: [], deletedTx: [] };
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return blank;
    const s = JSON.parse(raw);
    return { budgets: s.budgets || {}, billsPaid: s.billsPaid || {}, goalsSaved: s.goalsSaved || {}, extraTx: s.extraTx || [], deletedTx: s.deletedTx || [] };
  } catch (e) { return blank; }
}
let state = loadState();
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode: keep working in memory */ }
}

function money(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function money0(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function shortDate(d) {
  const parts = d.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[Number(parts[1]) - 1] + " " + Number(parts[2]);
}
function catLabel(id) { return CAT[id] ? CAT[id].label : id; }

// --- live figures, always computed from the transactions -----------------
function allTransactions() {
  const base = TRANSACTIONS.filter(function (t) { return state.deletedTx.indexOf(t.id) === -1; });
  return base.concat(state.extraTx).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
}
function novemberTotals() {
  let income = 0, spent = 0;
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.id] = 0;
  for (const t of allTransactions()) {
    if (t.kind === "income") income += t.amount;
    else { spent += t.amount; byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; }
  }
  return { income: income, spent: spent, saved: income - spent, byCat: byCat };
}
function budgetFor(id) { return state.budgets[id] !== undefined ? state.budgets[id] : CAT[id].budget; }
function billPaid(b) { return state.billsPaid[b.id] !== undefined ? state.billsPaid[b.id] : b.paid; }
function goalSaved(g) { return state.goalsSaved[g.id] !== undefined ? state.goalsSaved[g.id] : g.saved; }

// --- shared chrome --------------------------------------------------------
const NAV = [
  ["#/overview", "Overview"], ["#/budget", "Budget"], ["#/transactions", "Transactions"],
  ["#/bills", "Bills"], ["#/goals", "Goals"], ["#/reports", "Reports"]
];
function shell(route, inner) {
  const links = NAV.map(function (n) {
    return '<a href="' + n[0] + '"' + (n[0] === route ? ' aria-current="page" class="active"' : "") + ">" + n[1] + "</a>";
  }).join("");
  return '<nav class="topnav" aria-label="Sections">' + links + "</nav>" + inner;
}
function statCard(label, value, sub) {
  return '<div class="stat"><span class="stat-label">' + label + '</span><span class="stat-value">' + value + '</span><span class="stat-sub">' + sub + "</span></div>";
}

// --- Overview -------------------------------------------------------------
function viewOverview() {
  const t = novemberTotals();
  const spendingCats = CATEGORIES.filter(function (c) { return c.id !== "savings"; });
  const spendingTotal = spendingCats.reduce(function (s, c) { return s + t.byCat[c.id]; }, 0);
  const parts = spendingCats.map(function (c) { return { label: c.label, value: t.byCat[c.id], colour: c.colour }; });
  const upcoming = BILLS.filter(function (b) { return !billPaid(b); }).slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  const unpaidTotal = upcoming.reduce(function (s, b) { return s + b.amount; }, 0);
  const months = MONTH_ORDER.map(function (k) {
    const m = MONTHS[k];
    return { label: m.label, short: m.label.slice(0, 3), income: m.income, spent: m.spent };
  });
  const recent = allTransactions().slice(0, 8);
  const legend = parts.map(function (p) {
    const pct = Math.round(p.value / spendingTotal * 100);
    return '<li><span class="dot" style="background:' + p.colour + '"></span>' + p.label + ' <b>' + money0(p.value) + '</b> · ' + pct + "%</li>";
  }).join("");
  const tips = TIPS.map(function (tip) {
    return '<article class="tip"><h3>' + tip.title + "</h3><p>" + tip.body + "</p></article>";
  }).join("");
  const rows = recent.map(function (tx) {
    return "<tr><td>" + shortDate(tx.date) + "</td><td>" + esc(tx.desc) + "</td><td>" + catLabel(tx.cat) + "</td><td class=\"num " + tx.kind + "\">"
      + (tx.kind === "income" ? "+" : "−") + money(tx.amount) + "</td></tr>";
  }).join("");
  const billRows = upcoming.map(function (b) {
    return '<li><span>' + esc(b.name) + ' — due ' + shortDate(b.due) + "</span><b>" + money(b.amount) + "</b></li>";
  }).join("");
  return shell("#/overview",
    '<section class="hero"><h1>November 2026, at a glance</h1><p>' + HOUSEHOLD.name + " — " + HOUSEHOLD.members
    + ". Income, spending and saving for one real month, worked out to the cent.</p></section>"
    + '<section class="stats" aria-label="Month summary">'
    + statCard("Income", money0(t.income), "2 paycheques, interest & a refund")
    + statCard("Spent & moved to savings", money0(t.spent), "of a " + money0(CATEGORIES.reduce(function (s, c) { return s + budgetFor(c.id); }, 0)) + " budget")
    + statCard("Saved", money0(t.saved), Math.round(t.saved / t.income * 100) + "% of income stayed home")
    + statCard("Safe to spend", money0(t.saved - unpaidTotal), "after the " + money0(unpaidTotal) + " still due")
    + "</section>"
    + '<section class="grid2"><div class="card"><h2>Where the spending went</h2><p class="muted">'
    + money0(spendingTotal) + " of everyday spending, not counting the " + money0(t.byCat.savings) + " moved to savings.</p>"
    + '<div class="donut-wrap">' + donutChart(parts, spendingTotal, 260) + '<ul class="legend">' + legend + "</ul></div></div>"
    + '<div class="card"><h2>Income against spending</h2><p class="muted">June to November 2026. Green is income, amber is everything that left the account.</p>'
    + monthBars(months, 520, 260)
    + '<p class="legend-line"><span class="dot" style="background:#1e4d3b"></span> Income &nbsp; <span class="dot" style="background:#e8a33d"></span> Spent &amp; saved</p></div></section>'
    + '<section class="grid2"><div class="card"><h2>Still to pay</h2><ul class="plain">' + billRows + '</ul><p><a class="btn" href="#/bills">See all bills</a></p></div>'
    + '<div class="card"><h2>Latest transactions</h2><table class="tx"><tbody>' + rows + '</tbody></table><p><a class="btn" href="#/transactions">All 47 transactions</a></p></div></section>'
    + '<section><h2>Three things worth knowing</h2><div class="tips">' + tips + "</div></section>");
}

// --- Budget ---------------------------------------------------------------
let budgetMonth = "2026-11";
function viewBudget() {
  const m = MONTHS[budgetMonth];
  const live = budgetMonth === "2026-11";
  const t = novemberTotals();
  const totalBudget = CATEGORIES.reduce(function (s, c) { return s + budgetFor(c.id); }, 0);
  const totalSpent = live ? t.spent : m.spent;
  const options = MONTH_ORDER.slice().reverse().map(function (k) {
    return '<option value="' + k + '"' + (k === budgetMonth ? " selected" : "") + ">" + MONTHS[k].label + "</option>";
  }).join("");
  const cards = CATEGORIES.map(function (c) {
    const spent = live ? t.byCat[c.id] : m.byCategory[c.id];
    const budget = budgetFor(c.id);
    const pct = spent / budget * 100;
    const left = budget - spent;
    const leftText = left >= 0 ? money0(left) + " left" : money0(-left) + " over budget";
    const over = pct > 100 ? " over" : "";
    return '<article class="cat-card' + over + '"><div class="cat-head"><span class="dot" style="background:' + c.colour + '"></span><h3>' + c.label + "</h3>"
      + '<span class="cat-pct">' + Math.round(pct) + "%</span></div>"
      + '<p class="cat-figures"><b>' + money(spent) + "</b> of " + money(budget) + ' · <span class="' + (left >= 0 ? "ok" : "bad") + '">' + leftText + "</span></p>"
      + progressBar(pct, c.colour)
      + (live
        ? '<form class="adjust" data-cat="' + c.id + '"><label>Budget $<input type="number" min="0" step="5" value="' + budget + '" aria-label="Budget for ' + c.label + '"></label><button type="submit">Save</button></form>'
        : '<p class="muted small">Past month — budgets are set for November.</p>')
      + "</article>";
  }).join("");
  return shell("#/budget",
    '<section class="hero"><h1>Budget for ' + m.label + '</h1><p>Every dollar of the month has a job. Change a budget and the totals, the Overview and the Reports all move with it.</p></section>'
    + '<section class="toolbar"><label>Month <select id="monthPick">' + options + '</select></label>'
    + '<span class="toolbar-total">Spent <b>' + money(totalSpent) + "</b> of <b>" + money(totalBudget) + "</b> budgeted · <b>" + money(totalBudget - totalSpent) + "</b> unspent</span></section>"
    + '<p id="budgetNote" class="note" aria-live="polite"></p>'
    + '<section class="cats">' + cards + "</section>");
}

// --- Transactions ---------------------------------------------------------
let txSearch = "", txFilter = "all", txSort = "newest";
function viewTransactions() {
  const all = allTransactions();
  let list = all.filter(function (tx) {
    const q = txSearch.trim().toLowerCase();
    const hitQ = !q || tx.desc.toLowerCase().indexOf(q) !== -1 || (tx.note || "").toLowerCase().indexOf(q) !== -1;
    const hitC = txFilter === "all" || tx.cat === txFilter || (txFilter === "income" && tx.kind === "income");
    return hitQ && hitC;
  });
  if (txSort === "oldest") list = list.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  if (txSort === "amount-desc") list = list.slice().sort(function (a, b) { return b.amount - a.amount; });
  if (txSort === "amount-asc") list = list.slice().sort(function (a, b) { return a.amount - b.amount; });
  const shownTotal = list.reduce(function (s, tx) { return s + (tx.kind === "income" ? tx.amount : -tx.amount); }, 0);
  const catOptions = '<option value="all"' + (txFilter === "all" ? " selected" : "") + ">All categories</option>"
    + CATEGORIES.map(function (c) { return '<option value="' + c.id + '"' + (txFilter === c.id ? " selected" : "") + ">" + c.label + "</option>"; }).join("")
    + '<option value="income"' + (txFilter === "income" ? " selected" : "") + ">Income only</option>";
  const rows = list.map(function (tx) {
    return "<tr><td>" + shortDate(tx.date) + "</td><td>" + esc(tx.desc) + '<br><span class="muted small">' + esc(tx.note || "") + "</span></td><td>" + catLabel(tx.cat) + "</td>"
      + '<td class="num ' + tx.kind + '">' + (tx.kind === "income" ? "+" : "−") + money(tx.amount) + '</td><td><button class="del" data-del="' + tx.id + '" aria-label="Delete ' + esc(tx.desc) + '">Delete</button></td></tr>';
  }).join("");
  return shell("#/transactions",
    '<section class="hero"><h1>Transactions — November 2026</h1><p>' + all.length + " transactions. Search, filter and sort them, add one of your own, or delete a mistake — the totals everywhere update at once.</p></section>"
    + '<section class="card"><h2>Add a transaction</h2><form id="addTx" class="addform">'
    + '<label>Date <input type="date" name="date" value="2026-11-28" required></label>'
    + '<label>Description <input type="text" name="desc" placeholder="e.g. GreenMart weekly shop" required></label>'
    + '<label>Category <select name="cat">' + CATEGORIES.map(function (c) { return '<option value="' + c.id + '">' + c.label + "</option>"; }).join("") + "</select></label>"
    + '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>'
    + '<label>Type <select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>'
    + '<button type="submit">Add transaction</button></form><p id="addNote" class="note" aria-live="polite"></p></section>'
    + '<section class="toolbar"><label>Search <input type="search" id="txSearch" value="' + esc(txSearch) + '" placeholder="Shop, note, description…"></label>'
    + '<label>Category <select id="txFilter">' + catOptions + '</select></label>'
    + '<label>Sort <select id="txSort">'
    + '<option value="newest"' + (txSort === "newest" ? " selected" : "") + ">Newest first</option>"
    + '<option value="oldest"' + (txSort === "oldest" ? " selected" : "") + ">Oldest first</option>"
    + '<option value="amount-desc"' + (txSort === "amount-desc" ? " selected" : "") + ">Amount: high to low</option>"
    + '<option value="amount-asc"' + (txSort === "amount-asc" ? " selected" : "") + ">Amount: low to high</option>"
    + '</select></label>'
    + '<span class="toolbar-total">Showing <b>' + list.length + "</b> of <b>" + all.length + "</b> · Net in view <b>" + money(shownTotal) + "</b></span></section>"
    + '<section class="card"><table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>'
    + (rows || '<tr><td colspan="5">No transactions match — clear the search or pick another category.</td></tr>')
    + "</tbody></table></section>");
}

// --- Bills ----------------------------------------------------------------
let billFilter = "all";
function viewBills() {
  const paidSum = BILLS.filter(function (b) { return billPaid(b); }).reduce(function (s, b) { return s + b.amount; }, 0);
  const totalSum = BILLS.reduce(function (s, b) { return s + b.amount; }, 0);
  const unpaid = BILLS.filter(function (b) { return !billPaid(b); });
  let list = BILLS.slice();
  if (billFilter === "due") list = unpaid;
  if (billFilter === "paid") list = BILLS.filter(function (b) { return billPaid(b); });
  const rows = list.map(function (b) {
    const paid = billPaid(b);
    return '<article class="bill' + (paid ? " paid" : "") + '"><div><h3>' + esc(b.name) + "</h3><p class=\"muted\">Due " + shortDate(b.due) + " · " + esc(b.note)
      + " · " + (b.autopay ? "Autopay on" : "Pay manually") + "</p></div>"
      + '<div class="bill-right"><b>' + money(b.amount) + "</b>"
      + '<span class="badge ' + (paid ? "ok" : "due") + '">' + (paid ? "Paid" : "To pay") + "</span>"
      + '<button data-bill="' + b.id + '">' + (paid ? "Mark unpaid" : "Mark paid") + "</button></div></article>";
  }).join("");
  return shell("#/bills",
    '<section class="hero"><h1>Bills</h1><p>Every recurring bill, its due date and whether it is paid. Marking one paid updates the total here and the “still to pay” list on the Overview.</p></section>'
    + '<section class="stats"><div class="stat"><span class="stat-label">Paid so far</span><span class="stat-value">' + money(paidSum) + '</span><span class="stat-sub">' + BILLS.filter(function (b) { return billPaid(b); }).length + " of " + BILLS.length + ' bills</span></div>'
    + '<div class="stat"><span class="stat-label">Still to pay</span><span class="stat-value">' + money(totalSum - paidSum) + '</span><span class="stat-sub">' + unpaid.length + " bills · next: " + (unpaid[0] ? esc(unpaid[0].name) + " " + shortDate(unpaid[0].due) : "none") + "</span></div>"
    + '<div class="stat"><span class="stat-label">All bills this cycle</span><span class="stat-value">' + money(totalSum) + '</span><span class="stat-sub">Rent is ' + Math.round(1750 / totalSum * 100) + "% of the total</span></div></section>"
    + '<section class="toolbar" role="group" aria-label="Filter bills">'
    + '<button data-bfilter="all"' + (billFilter === "all" ? ' class="active"' : "") + ">All (" + BILLS.length + ")</button>"
    + '<button data-bfilter="due"' + (billFilter === "due" ? ' class="active"' : "") + ">Due soon (" + unpaid.length + ")</button>"
    + '<button data-bfilter="paid"' + (billFilter === "paid" ? ' class="active"' : "") + ">Paid (" + (BILLS.length - unpaid.length) + ")</button></section>"
    + '<section class="bills">' + rows + "</section>");
}

// --- Goals ----------------------------------------------------------------
function viewGoals() {
  const totalSaved = GOALS.reduce(function (s, g) { return s + goalSaved(g); }, 0);
  const totalTarget = GOALS.reduce(function (s, g) { return s + g.target; }, 0);
  const cards = GOALS.map(function (g) {
    const saved = goalSaved(g);
    const pct = saved / g.target * 100;
    return '<article class="goal-card"><h3>' + esc(g.name) + "</h3><p class=\"muted\">" + esc(g.note) + "</p>"
      + '<p class="goal-figures"><b>' + money(saved) + "</b> of " + money(g.target) + " · " + Math.round(pct) + "%</p>"
      + progressBar(pct, "#2f7d5b")
      + '<form class="adjust" data-goal="' + g.id + '"><label>Add $<input type="number" min="1" step="5" value="50" aria-label="Add money to ' + esc(g.name) + '"></label><button type="submit">Add money</button></form>'
      + "</article>";
  }).join("");
  return shell("#/goals",
    '<section class="hero"><h1>Savings goals</h1><p>' + money(totalSaved) + " saved towards " + money(totalTarget)
    + " of goals. Add money to a goal and watch its bar — and the household total — move.</p></section>"
    + '<section class="stats"><div class="stat"><span class="stat-label">Saved across goals</span><span class="stat-value">' + money(totalSaved) + '</span><span class="stat-sub">' + Math.round(totalSaved / totalTarget * 100) + "% of all goals</span></div>"
    + '<div class="stat"><span class="stat-label">Closest goal</span><span class="stat-value">Christmas</span><span class="stat-sub">' + money(goalSaved(GOALS[3])) + " of " + money(GOALS[3].target) + " · " + Math.round(goalSaved(GOALS[3]) / GOALS[3].target * 100) + "%</span></div>"
    + '<div class="stat"><span class="stat-label">This month to goals</span><span class="stat-value">' + money(novemberTotals().byCat.savings) + '</span><span class="stat-sub">Automatic transfer on payday</span></div></section>'
    + '<section class="goals">' + cards + "</section>"
    + '<p id="goalNote" class="note" aria-live="polite"></p>');
}

// --- Reports --------------------------------------------------------------
function viewReports() {
  const t = novemberTotals();
  const months = MONTH_ORDER.map(function (k) {
    const m = MONTHS[k];
    return { label: m.label, short: m.label.slice(0, 3), income: m.income, spent: m.spent, saved: m.income - m.spent };
  });
  const shareRows = CATEGORIES.filter(function (c) { return c.id !== "savings"; }).map(function (c) {
    const spent = t.byCat[c.id];
    return "<tr><td>" + c.label + "</td><td class=\"num\">" + money(spent) + '</td><td class="num">' + Math.round(spent / t.spent * 100) + "% of outflow</td><td class=\"num\">" + money(budgetFor(c.id) - spent) + " left</td></tr>";
  }).join("");
  const top = allTransactions().filter(function (tx) { return tx.kind === "expense"; }).slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);
  const topRows = top.map(function (tx, i) {
    return "<li><span>" + (i + 1) + ". " + esc(tx.desc) + " — " + shortDate(tx.date) + "</span><b>" + money(tx.amount) + "</b></li>";
  }).join("");
  const compRows = months.map(function (m) {
    return "<tr><td>" + m.label + '</td><td class="num">' + money(m.income) + '</td><td class="num">' + money(m.spent) + '</td><td class="num">' + money(m.saved) + "</td></tr>";
  }).join("");
  return shell("#/reports",
    '<section class="hero"><h1>Reports — June to November 2026</h1><p>Six months of the household, side by side. Spending is the green bars; the coral line is what was saved each month.</p></section>'
    + '<section class="grid2"><div class="card"><h2>Spending and saving by month</h2>' + trendChart(months, 520, 280)
    + '<p class="legend-line"><span class="dot" style="background:#2f7d5b"></span> Spent &nbsp; <span class="dot" style="background:#d96c47"></span> Saved</p></div>'
    + '<div class="card"><h2>Biggest expenses in November</h2><ul class="plain">' + topRows + '</ul><p class="muted">Rent and the savings transfer are two-thirds of the month’s outflow; the next biggest single purchase was $118.75 at Costco.</p></div></section>'
    + '<section class="card"><h2>Where November’s money went</h2><table class="tx"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">Budget left</th></tr></thead><tbody>' + shareRows + "</tbody></table></section>"
    + '<section class="card"><h2>Month by month</h2><table class="tx"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th></tr></thead><tbody>' + compRows + '</tbody></table>'
    + '<p class="muted">Best saving month: September, $1,790 saved. Tightest: August, $1,560 — the school holidays pushed dining and kids’ spending up.</p>'
    + '<p><button id="csvBtn" class="btn">Download November transactions as CSV</button> <span id="csvNote" class="note"></span></p></section>');
}

// --- routing + wiring ------------------------------------------------------
const VIEWS = { "#/overview": viewOverview, "#/budget": viewBudget, "#/transactions": viewTransactions, "#/bills": viewBills, "#/goals": viewGoals, "#/reports": viewReports };

function route() {
  const hash = location.hash || "#/overview";
  const view = VIEWS[hash.split("?")[0]] || viewOverview;
  const key = VIEWS[hash.split("?")[0]] ? hash.split("?")[0] : "#/overview";
  document.getElementById("view").innerHTML = view();
  document.title = "Hearth Ledger — " + (key === "#/overview" ? "Overview" : key.slice(2).charAt(0).toUpperCase() + key.slice(3));
  window.scrollTo(0, 0);
  wire(key);
}

function rerender() { route(); }

function wire(key) {
  if (key === "#/budget") {
    const pick = document.getElementById("monthPick");
    if (pick) pick.addEventListener("change", function () { budgetMonth = pick.value; rerender(); });
    document.querySelectorAll("form.adjust[data-cat]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        const v = Number(f.querySelector("input").value);
        if (!v || v < 0) { document.getElementById("budgetNote").textContent = "Enter a budget of $0 or more."; return; }
        state.budgets[f.dataset.cat] = v; saveState();
        document.getElementById("budgetNote").textContent = catLabel(f.dataset.cat) + " budget set to " + money(v) + ". Totals updated.";
        rerender();
        const note = document.getElementById("budgetNote");
        if (note) note.textContent = catLabel(f.dataset.cat) + " budget set to " + money(v) + ". Totals updated.";
      });
    });
  }
  if (key === "#/transactions") {
    const form = document.getElementById("addTx");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const d = new FormData(form);
      const amount = Number(d.get("amount"));
      const desc = String(d.get("desc") || "").trim();
      const note = document.getElementById("addNote");
      if (!desc || !amount || amount <= 0) { note.textContent = "Give the transaction a description and an amount over $0."; return; }
      const id = Date.now();
      state.extraTx.push({ id: id, date: String(d.get("date") || "2026-11-28"), desc: desc, cat: String(d.get("cat")), amount: amount, kind: String(d.get("kind")), note: "Added by you" });
      saveState();
      note.textContent = "Added “" + desc + "” for " + money(amount) + ".";
      rerender();
      const n2 = document.getElementById("addNote");
      if (n2) n2.textContent = "Added “" + desc + "” for " + money(amount) + ".";
    });
    document.getElementById("txSearch").addEventListener("input", function (e) { txSearch = e.target.value; const pos = e.target.selectionStart; rerender(); const s = document.getElementById("txSearch"); if (s) { s.focus(); s.setSelectionRange(pos, pos); } });
    document.getElementById("txFilter").addEventListener("change", function (e) { txFilter = e.target.value; rerender(); });
    document.getElementById("txSort").addEventListener("change", function (e) { txSort = e.target.value; rerender(); });
    document.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = Number(btn.dataset.del);
        state.extraTx = state.extraTx.filter(function (tx) { return tx.id !== id; });
        if (TRANSACTIONS.some(function (tx) { return tx.id === id; })) state.deletedTx.push(id);
        saveState(); rerender();
      });
    });
  }
  if (key === "#/bills") {
    document.querySelectorAll("[data-bill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const b = BILLS.find(function (x) { return x.id === btn.dataset.bill; });
        state.billsPaid[b.id] = !billPaid(b); saveState(); rerender();
      });
    });
    document.querySelectorAll("[data-bfilter]").forEach(function (btn) {
      btn.addEventListener("click", function () { billFilter = btn.dataset.bfilter; rerender(); });
    });
  }
  if (key === "#/goals") {
    document.querySelectorAll("form.adjust[data-goal]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        const v = Number(f.querySelector("input").value);
        if (!v || v <= 0) return;
        const g = GOALS.find(function (x) { return x.id === f.dataset.goal; });
        state.goalsSaved[g.id] = goalSaved(g) + v; saveState();
        rerender();
        const note = document.getElementById("goalNote");
        if (note) note.textContent = "Added " + money(v) + " to " + g.name + " — now " + money(goalSaved(g)) + " of " + money(g.target) + ".";
      });
    });
  }
  if (key === "#/reports") {
    const btn = document.getElementById("csvBtn");
    if (btn) btn.addEventListener("click", function () {
      const lines = ["date,description,category,amount,kind,note"];
      for (const tx of allTransactions().slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; })) {
        lines.push([tx.date, '"' + tx.desc.replace(/"/g, '""') + '"', catLabel(tx.cat), tx.amount.toFixed(2), tx.kind, '"' + (tx.note || "").replace(/"/g, '""') + '"'].join(","));
      }
      const blob = new Blob([lines.join("\n")], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "hearth-ledger-november-2026.csv";
      document.body.appendChild(a); a.click(); a.remove();
      document.getElementById("csvNote").textContent = "Downloaded " + (lines.length - 1) + " transactions as CSV.";
    });
  }
}

window.addEventListener("hashchange", route);
route();
