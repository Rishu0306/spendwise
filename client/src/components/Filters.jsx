import { CATEGORIES } from '../api.js';

export default function Filters({ filters, onChange }) {
  const set = (field) => (e) => onChange({ ...filters, [field]: e.target.value });
  const active = Object.values(filters).some(Boolean);

  return (
    <div className="filters">
      <input type="search" placeholder="Search by title" value={filters.search} onChange={set('search')} aria-label="Search by title" />
      <select value={filters.category} onChange={set('category')} aria-label="Filter by category">
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input type="date" value={filters.from} onChange={set('from')} aria-label="From date" />
      <input type="date" value={filters.to} onChange={set('to')} aria-label="To date" />
      {active && (
        <button className="btn" onClick={() => onChange({ search: '', category: '', from: '', to: '' })}>
          Clear filters
        </button>
      )}
    </div>
  );
}
