'use client';

import { useMemo, useState } from 'react';

type Expense = {
  id: number;
  date: string; // ISO format yyyy-mm-dd
  category: 'Housing' | 'Food' | 'Transport' | 'Health' | 'Leisure' | 'Utilities' | 'Misc';
  amount: number;
  note?: string;
};

const initialExpenses: Expense[] = [
  { id: 1, date: '2024-01-04', category: 'Housing', amount: 1200, note: 'Rent' },
  { id: 2, date: '2024-01-09', category: 'Food', amount: 145.6, note: 'Groceries' },
  { id: 3, date: '2024-01-18', category: 'Transport', amount: 48.2, note: 'Monthly pass' },
  { id: 4, date: '2024-01-26', category: 'Leisure', amount: 62, note: 'Cinema night' },
  { id: 5, date: '2024-02-02', category: 'Housing', amount: 1200, note: 'Rent' },
  { id: 6, date: '2024-02-08', category: 'Food', amount: 178.9, note: 'Groceries' },
  { id: 7, date: '2024-02-14', category: 'Leisure', amount: 95, note: 'Dinner out' },
  { id: 8, date: '2024-02-22', category: 'Health', amount: 120, note: 'Dentist' },
  { id: 9, date: '2024-02-27', category: 'Transport', amount: 40, note: 'Fuel' },
  { id: 10, date: '2024-03-03', category: 'Housing', amount: 1200, note: 'Rent' },
  { id: 11, date: '2024-03-10', category: 'Food', amount: 162.4, note: 'Groceries' },
  { id: 12, date: '2024-03-15', category: 'Utilities', amount: 89.7, note: 'Electricity' },
  { id: 13, date: '2024-03-19', category: 'Transport', amount: 55.5, note: 'Ride share' },
  { id: 14, date: '2024-03-23', category: 'Health', amount: 45, note: 'Pharmacy' },
  { id: 15, date: '2024-03-26', category: 'Leisure', amount: 120, note: 'Weekend escape' }
];

const categoryPalette: Record<Expense['category'], string> = {
  Housing: '#38bdf8',
  Food: '#f472b6',
  Transport: '#fb923c',
  Health: '#34d399',
  Leisure: '#a855f7',
  Utilities: '#fde047',
  Misc: '#cbd5f5'
};

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});

function monthKey(date: string) {
  return date.slice(0, 7);
}

function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1));
}

export default function ExpenseDashboard() {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const months = useMemo(() => {
    const unique = new Set(expenses.map((e) => monthKey(e.date)));
    return Array.from(unique).sort();
  }, [expenses]);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const todayKey = monthKey(new Date().toISOString());
    if (months.includes(todayKey)) return todayKey;
    return months[months.length - 1];
  });

  const filtered = useMemo(() => expenses.filter((expense) => monthKey(expense.date) === selectedMonth), [expenses, selectedMonth]);

  const totals = useMemo(() => {
    const total = filtered.reduce((sum, expense) => sum + expense.amount, 0);
    const categories = filtered.reduce((acc, expense) => {
      const current = acc[expense.category] ?? 0;
      acc[expense.category] = current + expense.amount;
      return acc;
    }, {} as Record<string, number>);
    const days = new Set(filtered.map((expense) => expense.date)).size || 1;
    const avgDaily = total / days;

    const previousIndex = months.indexOf(selectedMonth) - 1;
    const previousKey = previousIndex >= 0 ? months[previousIndex] : undefined;
    const previousTotal = previousKey
      ? expenses.filter((expense) => monthKey(expense.date) === previousKey).reduce((sum, expense) => sum + expense.amount, 0)
      : undefined;

    return {
      total,
      avgDaily,
      categories,
      previousTotal
    };
  }, [filtered, months, expenses, selectedMonth]);

  const monthlyTrend = useMemo(() => {
    return months.map((key) => {
      const total = expenses
        .filter((expense) => monthKey(expense.date) === key)
        .reduce((sum, expense) => sum + expense.amount, 0);
      return { key, total };
    });
  }, [expenses, months]);
  const maxTrendTotal = useMemo(
    () => Math.max(1, ...monthlyTrend.map((item) => item.total)),
    [monthlyTrend]
  );

  const [formState, setFormState] = useState({
    date: selectedMonth ? `${selectedMonth}-15` : new Date().toISOString().slice(0, 10),
    category: 'Food' as Expense['category'],
    amount: '0',
    note: ''
  });

  const handleAddExpense = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = parseFloat(formState.amount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) return;
    const nextExpense: Expense = {
      id: Date.now(),
      date: formState.date,
      category: formState.category,
      amount: parsedAmount,
      note: formState.note?.trim() || undefined
    };

    setExpenses((current) => [...current, nextExpense]);

    const nextMonthKey = monthKey(formState.date);
    setSelectedMonth(nextMonthKey);
    setFormState((state) => ({ ...state, amount: '0', note: '' }));
  };

  const budget = 2000;
  const budgetUsage = Math.min(100, Math.round((totals.total / budget) * 100));
  const difference = totals.previousTotal !== undefined ? totals.total - totals.previousTotal : undefined;
  const differenceLabel = difference !== undefined ? `${difference > 0 ? '+' : ''}${currency.format(difference)}` : '—';
  const pillClass = difference === undefined ? 'pill' : difference > 0 ? 'pill negative' : 'pill positive';

  return (
    <main>
      <div className="shell">
        <header className="header">
          <div className="titles">
            <p className="eyebrow">Expense Flow</p>
            <h1>Monthly spending overview</h1>
          </div>
          <div className="controls">
            <label className="select-label" htmlFor="month">Month</label>
            <select
              id="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            >
              {months.map((month) => (
                <option key={month} value={month}>
                  {monthLabel(month)}
                </option>
              ))}
            </select>
          </div>
        </header>

        <section className="grid">
          <article className="card">
            <p className="card-label">Total spent</p>
            <h2>{currency.format(totals.total)}</h2>
            <div className={pillClass}>
              {differenceLabel} vs previous month
            </div>
            <div className="meter">
              <div className="meter-fill" style={{ width: `${budgetUsage}%` }} />
            </div>
            <footer className="card-footer">
              <span>{budgetUsage}% of $2,000 budget</span>
              <span>Avg daily {currency.format(totals.avgDaily)}</span>
            </footer>
          </article>

          <article className="card">
            <p className="card-label">Category split</p>
            <div className="categories">
              {Object.entries(totals.categories).map(([category, amount]) => {
                const share = totals.total ? Math.round((amount / totals.total) * 100) : 0;
                return (
                  <div key={category} className="category-row">
                    <span className="dot" style={{ background: categoryPalette[category as Expense['category']] }} />
                    <span>{category}</span>
                    <span>{currency.format(amount)}</span>
                    <div className="bar">
                      <div
                        className="bar-fill"
                        style={{ width: `${share}%`, background: categoryPalette[category as Expense['category']] }}
                      />
                    </div>
                  </div>
                );
              })}
              {Object.keys(totals.categories).length === 0 && <p className="empty">No expenses logged.</p>}
            </div>
          </article>

          <article className="card trend">
            <p className="card-label">Monthly trend</p>
            <div className="trend-chart">
              {monthlyTrend.map(({ key, total }) => {
                const height = Math.max(12, Math.round((total / maxTrendTotal) * 100));
                return (
                  <div key={key} className={`trend-column${key === selectedMonth ? ' active' : ''}`}>
                    <div className="column" style={{ height: `${height}%` }} />
                    <span>{new Intl.DateTimeFormat('en-US', { month: 'short' }).format(new Date(key + '-01'))}</span>
                  </div>
                );
              })}
            </div>
          </article>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3>Expenses</h3>
            <span>{filtered.length} items</span>
          </div>
          <div className="table">
            <div className="table-head">
              <span>Date</span>
              <span>Category</span>
              <span>Note</span>
              <span className="align-right">Amount</span>
            </div>
            {filtered.map((expense) => (
              <div className="table-row" key={expense.id}>
                <span>{new Intl.DateTimeFormat('en-US', { day: 'numeric' }).format(new Date(expense.date))}</span>
                <span>{expense.category}</span>
                <span>{expense.note ?? '—'}</span>
                <span className="align-right">{currency.format(expense.amount)}</span>
              </div>
            ))}
            {filtered.length === 0 && <p className="empty">No expenses for this month yet.</p>}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h3>Add expense</h3>
            <span>Log new transactions instantly</span>
          </div>
          <form className="form" onSubmit={handleAddExpense}>
            <label>
              <span>Date</span>
              <input
                type="date"
                value={formState.date}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setFormState((state) => ({ ...state, date: event.target.value }))}
                required
              />
            </label>
            <label>
              <span>Category</span>
              <select
                value={formState.category}
                onChange={(event) => setFormState((state) => ({ ...state, category: event.target.value as Expense['category'] }))}
              >
                {Object.keys(categoryPalette).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Amount</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formState.amount}
                onChange={(event) => setFormState((state) => ({ ...state, amount: event.target.value }))}
                required
              />
            </label>
            <label>
              <span>Note</span>
              <input
                type="text"
                placeholder="Optional"
                value={formState.note}
                onChange={(event) => setFormState((state) => ({ ...state, note: event.target.value }))}
              />
            </label>
            <button type="submit">Add expense</button>
          </form>
        </section>
      </div>
      <style jsx>{`
        .shell {
          width: min(1100px, 100%);
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .header {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: flex-end;
          gap: 1rem;
        }

        .titles h1 {
          margin: 0.35rem 0 0;
          font-size: clamp(1.8rem, 2.5vw, 2.6rem);
          font-weight: 600;
        }

        .eyebrow {
          margin: 0;
          letter-spacing: 0.25em;
          text-transform: uppercase;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .controls {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.25rem;
        }

        .select-label {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        select,
        input,
        button {
          background: rgba(148, 163, 184, 0.12);
          color: var(--text-primary);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 0.65rem;
          padding: 0.6rem 0.9rem;
          font-size: 0.95rem;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        select:focus,
        input:focus,
        button:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 2px var(--accent-muted);
        }

        select {
          appearance: none;
          padding-right: 2.5rem;
          background-image: linear-gradient(45deg, transparent 50%, var(--accent) 50%),
            linear-gradient(135deg, var(--accent) 50%, transparent 50%);
          background-position: calc(100% - 20px) calc(1em + 2px), calc(100% - 15px) calc(1em + 2px);
          background-size: 5px 5px;
          background-repeat: no-repeat;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .card {
          background: linear-gradient(145deg, rgba(15, 23, 42, 0.8), rgba(30, 41, 59, 0.95));
          padding: 1.7rem;
          border-radius: 1.5rem;
          border: 1px solid rgba(148, 163, 184, 0.08);
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          position: relative;
          overflow: hidden;
        }

        .card::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 1.5rem;
          pointer-events: none;
          border: 1px solid rgba(148, 163, 184, 0.05);
        }

        .card-label {
          margin: 0;
          font-size: 0.85rem;
          color: var(--text-secondary);
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .card h2 {
          margin: 0;
          font-size: clamp(2rem, 2.5vw, 2.6rem);
        }

        .pill {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          padding: 0.35rem 0.65rem;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.1);
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .pill.positive {
          color: var(--success);
          background: rgba(52, 211, 153, 0.1);
        }

        .pill.negative {
          color: #f87171;
          background: rgba(248, 113, 113, 0.12);
        }

        .meter {
          background: rgba(148, 163, 184, 0.1);
          border-radius: 999px;
          height: 0.5rem;
          overflow: hidden;
        }

        .meter-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent), #60a5fa);
          border-radius: inherit;
        }

        .card-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
          color: var(--text-secondary);
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .categories {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }

        .category-row {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 0.5rem 1rem;
          font-size: 0.9rem;
        }

        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .bar {
          grid-column: 1 / -1;
          height: 4px;
          background: rgba(148, 163, 184, 0.15);
          border-radius: 999px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
        }

        .trend {
          min-height: 260px;
        }

        .trend-chart {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(52px, 1fr));
          gap: 0.75rem;
          align-items: end;
        }

        .trend-column {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.65rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        .trend-column.active span {
          color: var(--text-primary);
        }

        .column {
          width: 100%;
          border-radius: 0.85rem;
          background: rgba(56, 189, 248, 0.2);
          transition: background 0.2s ease;
        }

        .trend-column.active .column {
          background: linear-gradient(180deg, var(--accent), rgba(56, 189, 248, 0.3));
        }

        .panel {
          background: linear-gradient(145deg, rgba(15, 23, 42, 0.9), rgba(30, 41, 59, 0.95));
          border-radius: 1.5rem;
          border: 1px solid rgba(148, 163, 184, 0.12);
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 0.5rem;
        }

        .panel-header span {
          color: var(--text-secondary);
          font-size: 0.85rem;
        }

        .table {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .table-head,
        .table-row {
          display: grid;
          grid-template-columns: 0.7fr 1fr 1.3fr 0.8fr;
          gap: 0.5rem 1rem;
          font-size: 0.9rem;
        }

        .table-head {
          color: var(--text-secondary);
          font-size: 0.75rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .table-row {
          padding: 0.75rem 1rem;
          border-radius: 1rem;
          background: rgba(148, 163, 184, 0.08);
          border: 1px solid rgba(148, 163, 184, 0.05);
        }

        .align-right {
          text-align: right;
        }

        .empty {
          text-align: center;
          color: var(--text-secondary);
          margin: 0.5rem 0;
        }

        .form {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem 1.25rem;
        }

        .form label {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        button[type='submit'] {
          grid-column: 1 / -1;
          justify-self: flex-end;
          padding-inline: 1.75rem;
          font-weight: 600;
          background: linear-gradient(135deg, var(--accent), #60a5fa);
          border-color: transparent;
          cursor: pointer;
        }

        button[type='submit']:hover {
          filter: brightness(1.05);
        }

        @media (max-width: 720px) {
          .table-head,
          .table-row {
            grid-template-columns: 1fr 1fr;
            grid-template-areas:
              'date amount'
              'category category'
              'note note';
          }

          .table-head span:nth-child(1),
          .table-row span:nth-child(1) {
            grid-area: date;
          }

          .table-head span:nth-child(4),
          .table-row span:nth-child(4) {
            grid-area: amount;
            justify-self: flex-end;
          }

          .table-head span:nth-child(2),
          .table-row span:nth-child(2) {
            grid-area: category;
          }

          .table-head span:nth-child(3),
          .table-row span:nth-child(3) {
            grid-area: note;
          }

          .form {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}
