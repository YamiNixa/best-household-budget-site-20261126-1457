// NestEgg store: the household's money for November 2026, plus local
// persistence. Nothing leaves the browser: state lives in localStorage
// under one key, and the built-in sample month loads only on first run.

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2f6f8f' },
  { id: 'groceries', name: 'Groceries', color: '#2e7d4f' },
  { id: 'utilities', name: 'Utilities', color: '#7a6fb0' },
  { id: 'transport', name: 'Transport', color: '#c98a1b' },
  { id: 'dining', name: 'Dining out', color: '#b3402e' },
  { id: 'kids', name: 'Kids & school', color: '#3d8f7a' },
  { id: 'health', name: 'Health', color: '#8f5a3d' },
  { id: 'fun', name: 'Fun & treats', color: '#c25a8a' },
  { id: 'subs', name: 'Subscriptions', color: '#5d6b60' },
];

export const MONTH = 'November 2026';
export const STORAGE_KEY = 'nestegg-nov-2026-v1';

const SAMPLE_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', kind: 'income', category: 'Pay', note: 'Maya — salary, Maple Clinic', amount: 4800 },
  { id: 't02', date: '2026-11-02', kind: 'expense', category: 'housing', note: 'Rent — Maple Street apartment', amount: 1450 },
  { id: 't03', date: '2026-11-03', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 186 },
  { id: 't04', date: '2026-11-04', kind: 'expense', category: 'utilities', note: 'Electric bill — City Power', amount: 132 },
  { id: 't05', date: '2026-11-05', kind: 'expense', category: 'transport', note: 'Bus passes for two', amount: 96 },
  { id: 't06', date: '2026-11-06', kind: 'expense', category: 'dining', note: 'Pizza night with the kids', amount: 54 },
  { id: 't07', date: '2026-11-07', kind: 'expense', category: 'groceries', note: 'Farmers market', amount: 72 },
  { id: 't08', date: '2026-11-09', kind: 'income', category: 'Pay', note: 'Jon — freelance illustration', amount: 1050 },
  { id: 't09', date: '2026-11-10', kind: 'expense', category: 'kids', note: 'School trip fee — Leo', amount: 85 },
  { id: 't10', date: '2026-11-11', kind: 'expense', category: 'health', note: 'Pharmacy — flu medicine', amount: 41 },
  { id: 't11', date: '2026-11-12', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 204 },
  { id: 't12', date: '2026-11-13', kind: 'expense', category: 'subs', note: 'Streaming + music', amount: 32 },
  { id: 't13', date: '2026-11-14', kind: 'expense', category: 'fun', note: 'Cinema — family Saturday', amount: 48 },
  { id: 't14', date: '2026-11-15', kind: 'expense', category: 'transport', note: 'Fuel — family car', amount: 58 },
  { id: 't15', date: '2026-11-16', kind: 'expense', category: 'utilities', note: 'Internet — NorthNet', amount: 65 },
  { id: 't16', date: '2026-11-17', kind: 'expense', category: 'groceries', note: 'Weekly shop — GreenMart', amount: 178 },
  { id: 't17', date: '2026-11-18', kind: 'expense', category: 'dining', note: 'Lunch out — work friends', amount: 36 },
  { id: 't18', date: '2026-11-19', kind: 'expense', category: 'kids', note: 'New trainers — Mia', amount: 64 },
  { id: 't19', date: '2026-11-20', kind: 'expense', category: 'health', note: 'Dentist check-up — Jon', amount: 90 },
  { id: 't20', date: '2026-11-21', kind: 'expense', category: 'groceries', note: 'Weekly shop + pantry stock-up', amount: 231 },
  { id: 't21', date: '2026-11-22', kind: 'expense', category: 'fun', note: 'Board game night supplies', amount: 27 },
  { id: 't22', date: '2026-11-23', kind: 'expense', category: 'transport', note: 'Train tickets — visit to gran', amount: 44 },
  { id: 't23', date: '2026-11-24', kind: 'expense', category: 'utilities', note: 'Water bill', amount: 58 },
  { id: 't24', date: '2026-11-25', kind: 'expense', category: 'dining', note: 'Takeaway — busy Tuesday', amount: 43 },
  { id: 't25', date: '2026-11-26', kind: 'expense', category: 'groceries', note: 'Thanksgiving dinner ingredients', amount: 96 },
  { id: 't26', date: '2026-11-27', kind: 'expense', category: 'fun', note: 'Black Friday — board game deal', amount: 39 },
];

export const SAMPLE_BUDGETS = {
  housing: 1500, groceries: 850, utilities: 280, transport: 240,
  dining: 160, kids: 200, health: 150, fun: 140, subs: 40,
};

export const SAMPLE_BILLS = [
  { id: 'b1', name: 'Rent — Maple Street', amount: 1450, due: 'Dec 1', paid: true, note: 'Paid Nov 2' },
  { id: 'b2', name: 'City Power — electricity', amount: 132, due: 'Dec 5', paid: true, note: 'Paid Nov 4' },
  { id: 'b3', name: 'NorthNet — internet', amount: 65, due: 'Dec 8', paid: true, note: 'Paid Nov 16' },
  { id: 'b4', name: 'Water bill', amount: 58, due: 'Dec 10', paid: true, note: 'Paid Nov 24' },
  { id: 'b5', name: 'Family phone plan', amount: 74, due: 'Dec 12', paid: false, note: 'Auto-pay on Dec 12' },
  { id: 'b6', name: 'Home insurance', amount: 92, due: 'Dec 15', paid: false, note: 'Quarterly — set aside $92' },
  { id: 'b7', name: 'Streaming + music', amount: 32, due: 'Dec 13', paid: false, note: 'Renews automatically' },
];

export const SAMPLE_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4350, note: '$1,650 to go — about 4 months at this pace' },
  { id: 'g2', name: 'Summer holiday — coast trip', target: 2400, saved: 1180, note: 'Halfway there; $120 a month keeps it on track' },
  { id: 'g3', name: 'New fridge', target: 900, saved: 620, note: 'The old one rattles — nearly there' },
];

function sampleState() {
  return {
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SAMPLE_BUDGETS },
    bills: SAMPLE_BILLS.map((b) => ({ ...b })),
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // A damaged local copy falls back to the sample month.
  }
  return sampleState();
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the page still works for the session.
  }
}

export function resetState() {
  const fresh = sampleState();
  saveState(fresh);
  return fresh;
}

// ---- derived figures, shared by every page ----

export function totals(state) {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (t.kind === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, left: income - spent, rate: income > 0 ? (income - spent) / income : 0 };
}

export function spentByCategory(state) {
  const out = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.kind === 'expense' && out.has(t.category)) out.set(t.category, out.get(t.category) + t.amount);
  }
  return [...out.entries()]
    .map(([id, amount]) => ({ ...CATEGORIES.find((c) => c.id === id), amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function budgetStatus(state) {
  const spent = new Map(spentByCategory(state).map((c) => [c.id, c.amount]));
  return CATEGORIES.map((c) => {
    const limit = state.budgets[c.id] ?? 0;
    const used = spent.get(c.id) ?? 0;
    return { ...c, limit, used, left: limit - used, pct: limit > 0 ? used / limit : 0 };
  });
}

export function upcomingBills(state) {
  return state.bills.filter((b) => !b.paid);
}

export function totalUpcoming(state) {
  return upcomingBills(state).reduce((sum, b) => sum + b.amount, 0);
}
