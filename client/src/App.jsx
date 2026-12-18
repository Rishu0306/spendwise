import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Filters from './components/Filters.jsx';
import Summary from './components/Summary.jsx';

const NO_FILTERS = { search: '', category: '', from: '', to: '' };

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([api.list(filters), api.summary(filters)]);
      setExpenses(list);
      setSummary(sum);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce so typing in search doesn't fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function handleSubmit(body) {
    if (editing) {
      await api.update(editing._id, body);
      setEditing(null);
    } else {
      await api.create(body);
    }
    await load();
  }

  async function handleDelete(expense) {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.remove(expense._id);
      if (editing?._id === expense._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="shell">
      <header className="masthead">
        <h1>Spendwise</h1>
        <p className="muted">Log what you spend, see where it goes.</p>
      </header>

      {error && (
        <p className="banner error" role="alert">
          {error} <button className="link" onClick={load}>Try again</button>
        </p>
      )}

      <main className="layout">
        <aside>
          <ExpenseForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
        </aside>
        <div className="content">
          <Summary summary={summary} />
          <section className="panel">
            <Filters filters={filters} onChange={setFilters} />
            <ExpenseList expenses={expenses} loading={loading} onEdit={setEditing} onDelete={handleDelete} />
          </section>
        </div>
      </main>
    </div>
  );
}
