// NestEgg boot + router: hash routes for the six pages, and the
// interactions that make the controls work — add and delete
// transactions, filter by category, mark bills paid, feed the goals.

import { loadState, resetState, saveState } from './store.js';
import { viewBills, viewBudgets, viewDashboard, viewGoals, viewInsights, viewTransactions } from './views.js';

const app = document.getElementById('app');
let state = loadState();
let txFilter = 'all';

const PAGES = {
  dashboard: () => viewDashboard(state),
  transactions: () => viewTransactions(state, txFilter),
  budgets: () => viewBudgets(state),
  bills: () => viewBills(state),
  goals: () => viewGoals(state),
  insights: () => viewInsights(state),
};

function route() {
  const name = (location.hash || '#/dashboard').replace('#/', '').split('/')[0];
  const page = PAGES[name] || PAGES.dashboard;
  app.innerHTML = page();
  for (const link of document.querySelectorAll('[data-nav]')) {
    link.classList.toggle('active', link.dataset.nav === (PAGES[name] ? name : 'dashboard'));
  }
  window.scrollTo(0, 0);
}

function todayIso() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

app.addEventListener('submit', (event) => {
  if (event.target.id !== 'add-form') return;
  event.preventDefault();
  const data = new FormData(event.target);
  const amount = Math.round(Number(data.get('amount')));
  const note = String(data.get('note') || '').trim();
  if (!note || !(amount > 0)) return;
  state.transactions.push({
    id: 't' + Date.now().toString(36),
    date: todayIso(),
    kind: data.get('kind') === 'income' ? 'income' : 'expense',
    category: String(data.get('category')),
    note,
    amount,
  });
  saveState(state);
  route();
});

app.addEventListener('click', (event) => {
  const target = event.target.closest('button');
  if (!target) return;

  if (target.dataset.filter !== undefined) {
    txFilter = target.dataset.filter;
    route();
    return;
  }
  if (target.dataset.delete) {
    state.transactions = state.transactions.filter((t) => t.id !== target.dataset.delete);
    saveState(state);
    route();
    return;
  }
  if (target.dataset.pay) {
    const bill = state.bills.find((b) => b.id === target.dataset.pay);
    if (bill) {
      bill.paid = true;
      bill.note = 'Paid ' + todayIso();
      saveState(state);
      route();
    }
    return;
  }
  if (target.dataset.addGoal) {
    const goal = state.goals.find((g) => g.id === target.dataset.addGoal);
    if (goal) {
      goal.saved = Math.min(goal.target, goal.saved + 50);
      saveState(state);
      route();
    }
    return;
  }
  if (target.id === 'reset-data') {
    state = resetState();
    txFilter = 'all';
    route();
  }
});

window.addEventListener('hashchange', route);
route();
