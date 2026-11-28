// NestEgg views: one renderer per page. Each page is a hash route and
// renders from the shared store, so every figure on screen is live.

import { CATEGORIES, MONTH, budgetStatus, spentByCategory, totals, totalUpcoming, upcomingBills } from './store.js';
import { esc, money, pct, shortDate } from './format.js';
import { barList, donutChart, weekBars } from './charts.js';

function head(title, intro) {
  return `<div class="page-head"><h1>${title}</h1><p>${intro}</p></div>`;
}

function budgetPill(b) {
  if (b.pct >= 1) return '<span class="pill red">Over budget</span>';
  if (b.pct >= 0.85) return '<span class="pill amber">Almost there</span>';
  return '<span class="pill green">On track</span>';
}

export function viewDashboard(state) {
  const t = totals(state);
  const byCat = spentByCategory(state);
  const budgets = budgetStatus(state);
  const over = budgets.filter((b) => b.pct >= 1);
  const due = upcomingBills(state);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const topGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];

  const recentRows = recent
    .map((tx) => {
      const cat = CATEGORIES.find((c) => c.id === tx.category);
      const sign = tx.kind === 'income' ? '+' : '−';
      const cls = tx.kind === 'income' ? 'good' : '';
      return `<tr><td>${shortDate(tx.date)}</td><td>${esc(tx.note)}</td>
        <td>${cat ? `<span class="dot" style="background:${cat.color}"></span>${cat.name}` : 'Income'}</td>
        <td class="num ${cls}">${sign}${money(tx.amount)}</td></tr>`;
    })
    .join('');

  const billRows = due
    .map(
      (b) => `<div class="bill"><div><b>${esc(b.name)}</b><span>Due ${esc(b.due)} · ${esc(b.note)}</span></div>
        <span class="amt">${money(b.amount)}</span></div>`,
    )
    .join('');

  return `
  ${head('Good evening, Maple Street household', `${MONTH} so far — here is where the money stands, what is due next, and what is left to spend.`)}
  <div class="grid four">
    <div class="card"><p class="label">Income in</p><p class="big">${money(t.income)}</p><p class="sub">Salary + freelance</p></div>
    <div class="card"><p class="label">Spent so far</p><p class="big">${money(t.spent)}</p><p class="sub">${pct(t.spent / t.income)} of income</p></div>
    <div class="card"><p class="label">Left to spend</p><p class="big good">${money(t.left)}</p><p class="sub">Before December 1</p></div>
    <div class="card"><p class="label">Savings rate</p><p class="big">${pct(t.rate)}</p><p class="sub">${money(t.left)} kept of ${money(t.income)}</p></div>
  </div>
  <div class="grid two" style="margin-top:16px">
    <div class="card">
      <h2>Where the money went</h2>
      <p class="sub">Spending by category, ${MONTH.toLowerCase()}.</p>
      <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">
        ${donutChart(byCat, t.spent)}
        <ul class="legend" style="flex:1;min-width:200px">
          ${byCat.map((c) => `<li><span><span class="dot" style="background:${c.color}"></span>${c.name}</span><span class="amt">${money(c.amount)}</span></li>`).join('')}
        </ul>
      </div>
    </div>
    <div class="card">
      <h2>Budgets at a glance</h2>
      <p class="sub">${over.length === 0 ? 'Every category is inside its limit.' : `${over.length} categor${over.length > 1 ? 'ies are' : 'y is'} over budget — see below.`}</p>
      ${budgets.slice(0, 5).map((b) => `<div class="meter-row"><span>${b.name}</span><b>${money(b.used)} of ${money(b.limit)}</b></div>
        <div class="meter"><span class="${b.pct >= 1 ? 'red' : b.pct >= 0.85 ? 'amber' : ''}" style="width:${Math.min(100, Math.round(b.pct * 100))}%"></span></div>`).join('')}
      <p style="margin:14px 0 0"><a href="#/budgets">See all budgets →</a></p>
    </div>
    <div class="card">
      <h2>Bills coming up</h2>
      <p class="sub">${money(totalUpcoming(state))} still to pay before mid-December.</p>
      ${billRows}
      <p style="margin:14px 0 0"><a href="#/bills">All bills →</a></p>
    </div>
    <div class="card">
      <h2>Closest goal: ${esc(topGoal.name)}</h2>
      <p class="sub">${money(topGoal.saved)} saved of ${money(topGoal.target)} — ${pct(topGoal.saved / topGoal.target)} there.</p>
      <div class="meter"><span style="width:${Math.round((topGoal.saved / topGoal.target) * 100)}%"></span></div>
      <p>${esc(topGoal.note)}</p>
      <p style="margin:14px 0 0"><a href="#/goals">All savings goals →</a></p>
    </div>
    <div class="card wide">
      <h2>Recent transactions</h2>
      <p class="sub">The latest money in and out.</p>
      <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recentRows}</tbody></table>
      <p style="margin:14px 0 0"><a href="#/transactions">All transactions →</a></p>
    </div>
  </div>`;
}

export function viewTransactions(state, filter = 'all') {
  const counts = { all: state.transactions.length };
  for (const c of CATEGORIES) counts[c.id] = state.transactions.filter((t) => t.category === c.id).length;
  const shown = [...state.transactions]
    .filter((t) => filter === 'all' || t.category === filter)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const spentShown = shown.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const inShown = shown.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);

  const chips = [`<button class="chip" data-filter="all" aria-pressed="${filter === 'all'}">All (${counts.all})</button>`]
    .concat(
      CATEGORIES.filter((c) => counts[c.id] > 0).map(
        (c) => `<button class="chip" data-filter="${c.id}" aria-pressed="${filter === c.id}">${c.name} (${counts[c.id]})</button>`,
      ),
    )
    .join('');

  const rows = shown
    .map((tx) => {
      const cat = CATEGORIES.find((c) => c.id === tx.category);
      const sign = tx.kind === 'income' ? '+' : '−';
      const cls = tx.kind === 'income' ? 'good' : '';
      return `<tr><td>${shortDate(tx.date)}</td><td>${esc(tx.note)}</td>
        <td>${cat ? `<span class="dot" style="background:${cat.color}"></span>${cat.name}` : 'Income'}</td>
        <td class="num ${cls}">${sign}${money(tx.amount)}</td>
        <td><button class="danger" data-delete="${tx.id}">Delete</button></td></tr>`;
    })
    .join('');

  return `
  ${head('Transactions', `Every dollar in and out in ${MONTH}. Add a new one below — it saves on this device straight away.`)}
  <div class="card" style="margin-bottom:16px">
    <h2>Add a transaction</h2>
    <form class="add" id="add-form">
      <label class="f">What was it?<input name="note" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart"></label>
      <label class="f">Amount ($)<input name="amount" type="number" min="1" step="1" required placeholder="85"></label>
      <label class="f">Category
        <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
      </label>
      <label class="f">Type
        <select name="kind"><option value="expense">Spending</option><option value="income">Income</option></select>
      </label>
      <button type="submit">Add it</button>
    </form>
    <p class="hint">Saved in your browser only. Use Delete on any row to undo a mistake, or Reset below to bring back the sample month.</p>
  </div>
  <div class="chip-row" id="filters">${chips}</div>
  <div class="card">
    <h2>${shown.length} transactions · ${money(inShown)} in · ${money(spentShown)} out</h2>
    <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>${rows || '<tr><td colspan="5">Nothing in this category yet.</td></tr>'}</tbody></table>
    <p style="margin:16px 0 0"><button class="ghost" id="reset-data">Reset to the sample month</button></p>
  </div>`;
}

export function viewBudgets(state) {
  const budgets = budgetStatus(state);
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalUsed = budgets.reduce((s, b) => s + b.used, 0);
  const over = budgets.filter((b) => b.pct >= 1);

  const rows = budgets
    .map(
      (b) => `<div class="card">
        <div class="goal-head"><b>${b.name}</b>${budgetPill(b)}</div>
        <p class="big" style="margin:8px 0 0">${money(b.used)} <small>of ${money(b.limit)}</small></p>
        <div class="meter"><span class="${b.pct >= 1 ? 'red' : b.pct >= 0.85 ? 'amber' : ''}" style="width:${Math.min(100, Math.round(b.pct * 100))}%"></span></div>
        <div class="meter-row"><span>${pct(b.pct)} used</span><b class="${b.left < 0 ? 'over' : 'good'}">${b.left < 0 ? money(-b.left) + ' over' : money(b.left) + ' left'}</b></div>
        <p class="hint">${b.pct >= 1 ? 'Over the line — move money from a category with room, or trim next week.' : b.pct >= 0.85 ? 'Nearly there — a calm week will keep it inside.' : 'Comfortably inside the limit.'}</p>
      </div>`,
    )
    .join('');

  const overNote = over.length === 0
    ? 'nothing is over yet.'
    : over.map((b) => b.name).join(' and ') + (over.length > 1 ? ' need' : ' needs') + ' attention.';

  return `
  ${head('Budgets', `Monthly limits for ${MONTH}. ${money(totalUsed)} of ${money(totalLimit)} planned spending is used — ${overNote}`)}
  <div class="grid three">${rows}</div>
  <div class="card tip" style="margin-top:16px">
    <h2>How we set these limits</h2>
    <p>Housing and utilities are fixed, so they get what the bill says. Groceries get $850 because the weekly shop runs about $200. Everything fun — dining, treats, cinema — shares one small pot so a good week never eats the month. When a category goes over, we move money from another pot instead of pretending it did not happen.</p>
  </div>`;
}

export function viewBills(state) {
  const due = upcomingBills(state);
  const paid = state.bills.filter((b) => b.paid);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);

  const dueRows = due
    .map(
      (b) => `<div class="bill"><div><b>${esc(b.name)}</b><span>Due ${esc(b.due)} · ${esc(b.note)}</span></div>
        <span><span class="amt">${money(b.amount)}</span> <button class="ghost" data-pay="${b.id}">Mark paid</button></span></div>`,
    )
    .join('');
  const paidRows = paid
    .map(
      (b) => `<div class="bill"><div><b>${esc(b.name)}</b><span>Paid · ${esc(b.note)}</span></div><span class="amt">${money(b.amount)}</span></div>`,
    )
    .join('');

  return `
  ${head('Bills', `What is still due, and what is already settled. ${money(totalUpcoming(state))} is left to pay before mid-December.`)}
  <div class="grid two">
    <div class="card">
      <h2>Still to pay — ${money(totalUpcoming(state))}</h2>
      <p class="sub">Tap “Mark paid” when the money leaves the account.</p>
      ${dueRows || '<p>Nothing due — everything is paid.</p>'}
    </div>
    <div class="card">
      <h2>Already paid — ${money(paidTotal)}</h2>
      <p class="sub">Settled this month.</p>
      ${paidRows}
    </div>
    <div class="card wide callout">
      <h2>Never miss a bill</h2>
      <p>Rent, power and internet are the three that hurt if they slip. The household keeps a $300 cushion in the current account just for bills, and every bill above is checked off the moment it is paid — not at the end of the month, when it is too late to remember.</p>
    </div>
  </div>`;
}

export function viewGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  const cards = state.goals
    .map(
      (g) => `<div class="card">
        <div class="goal-head"><b>${esc(g.name)}</b><span class="pill blue">${pct(g.saved / g.target)}</span></div>
        <p class="big" style="margin:8px 0 0">${money(g.saved)} <small>of ${money(g.target)}</small></p>
        <div class="meter"><span style="width:${Math.round((g.saved / g.target) * 100)}%"></span></div>
        <div class="meter-row"><span>${money(g.target - g.saved)} to go</span><b>${pct(g.saved / g.target)} saved</b></div>
        <p>${esc(g.note)}</p>
        <button class="ghost" data-add-goal="${g.id}">Add $50 to this goal</button>
      </div>`,
    )
    .join('');

  return `
  ${head('Savings goals', `${money(totalSaved)} saved toward ${money(totalTarget)} of goals. Small, steady amounts beat big promises — $50 a week adds up to $2,600 a year.`)}
  <div class="grid three">${cards}</div>
  <div class="card tip" style="margin-top:16px">
    <h2>Why the emergency fund comes first</h2>
    <p>A broken boiler or a missed paycheque should be an annoyance, not a crisis. The fund covers three months of the bills on the Bills page. Once it reaches $6,000, the same monthly amount moves to the holiday pot instead.</p>
  </div>`;
}

export function viewInsights(state) {
  const t = totals(state);
  const byCat = spentByCategory(state);
  const biggest = byCat[0];
  const weeks = [
    { label: 'Week 1', amount: 0 },
    { label: 'Week 2', amount: 0 },
    { label: 'Week 3', amount: 0 },
    { label: 'Week 4', amount: 0 },
  ];
  for (const tx of state.transactions) {
    if (tx.kind !== 'expense') continue;
    const day = Number(tx.date.slice(8, 10));
    weeks[Math.min(3, Math.floor((day - 1) / 7))].amount += tx.amount;
  }
  const dining = byCat.find((c) => c.id === 'dining');
  const groceries = byCat.find((c) => c.id === 'groceries');
  const topThree = byCat.slice(0, 3);
  const topThreeShare = Math.round((topThree.reduce((s, c) => s + c.amount, 0) / Math.max(1, t.spent)) * 100);

  return `
  ${head('Insights', `What ${MONTH} actually looked like — the patterns worth acting on, not just the totals.`)}
  <div class="grid two">
    <div class="card">
      <h2>Spending by week</h2>
      <p class="sub">Week 1 carries the rent, so it always looks biggest.</p>
      ${weekBars(weeks)}
    </div>
    <div class="card">
      <h2>Where it goes</h2>
      <p class="sub">The three biggest categories take ${topThreeShare}% of all spending.</p>
      ${barList(byCat.slice(0, 6), t.spent)}
    </div>
    <div class="card">
      <h2>Biggest single category: ${biggest.name}</h2>
      <p class="sub">${money(biggest.amount)} — ${pct(biggest.amount / t.spent)} of everything spent.</p>
      <p>Housing is fixed, so the lever is not the rent. The flexible money is groceries (${money(groceries.amount)}), dining out (${money(dining.amount)}) and treats — together they are where a household actually chooses, week by week.</p>
    </div>
    <div class="card">
      <h2>Three things to try next month</h2>
      <p class="sub">Small changes, in order of payoff.</p>
      <p><b>1. One takeaway less a week.</b> Dining out is ${money(dining.amount)} this month; skipping one takeaway a week saves about $170 a month.</p>
      <p><b>2. Shop with a list.</b> The pantry stock-up week cost $231 — the biggest single shop. A list keeps the weekly shop near $180.</p>
      <p><b>3. Move savings on payday.</b> ${money(t.left)} is left now, but it is easier to keep when it moves to the emergency fund on the 1st, not the 30th.</p>
    </div>
    <div class="card wide callout">
      <h2>The month in one line</h2>
      <p>${money(t.income)} came in, ${money(t.spent)} went out, and ${money(t.left)} stayed — a ${pct(t.rate)} savings rate. That is a healthy month for a household of four, and the goals page shows exactly where the kept money is going.</p>
    </div>
  </div>`;
}
