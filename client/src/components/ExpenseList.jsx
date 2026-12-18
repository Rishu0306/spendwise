import { formatINR } from '../api.js';

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  if (loading && expenses.length === 0) return <p className="muted">Loading expenses…</p>;
  if (expenses.length === 0) {
    return <p className="empty">No expenses match. Add one using the form, or clear the filters.</p>;
  }

  return (
    <ul className="list">
      {expenses.map((e) => (
        <li key={e._id} className="item">
          <span className={`dot cat-${e.category}`} aria-hidden="true" />
          <div className="item-main">
            <p className="item-title">{e.title}</p>
            <p className="muted">
              {e.category} · {fmtDate(e.date)}
              {e.note ? ` · ${e.note}` : ''}
            </p>
          </div>
          <p className="item-amount">{formatINR(e.amount)}</p>
          <div className="item-actions">
            <button className="link" onClick={() => onEdit(e)}>Edit</button>
            <button className="link danger" onClick={() => onDelete(e)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
