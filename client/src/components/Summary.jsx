import { formatINR } from '../api.js';

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(...summary.byCategory.map((r) => r.total), 1);

  return (
    <section className="panel summary" aria-label="Spending summary">
      <div className="total">
        <p className="total-value">{formatINR(summary.total)}</p>
        <p className="muted">
          across {summary.count} {summary.count === 1 ? 'expense' : 'expenses'}
        </p>
      </div>

      {summary.byCategory.length === 0 ? (
        <p className="muted">Nothing to break down yet.</p>
      ) : (
        <ul className="bars">
          {summary.byCategory.map((r) => (
            <li key={r.category}>
              <span className="bar-label">{r.category}</span>
              <span className="bar-track">
                <span className={`bar-fill cat-${r.category}`} style={{ width: `${(r.total / max) * 100}%` }} />
              </span>
              <span className="bar-value">{formatINR(r.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
