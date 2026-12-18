import { useEffect, useState } from 'react';
import { CATEGORIES } from '../api.js';

const today = () => new Date().toISOString().slice(0, 10);
const empty = () => ({ title: '', amount: '', category: 'Food', date: today(), note: '' });

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty());
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setErrors({});
    setForm(
      editing
        ? { ...editing, amount: String(editing.amount), date: editing.date.slice(0, 10), note: editing.note || '' }
        : empty()
    );
  }, [editing]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await onSubmit({ title: form.title, amount: form.amount, category: form.category, date: form.date, note: form.note });
      if (!editing) setForm(empty());
    } catch (err) {
      setErrors({ ...err.fields, form: Object.keys(err.fields || {}).length ? '' : err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? 'Edit expense' : 'Add an expense'}</h2>

      <label>
        What was it for?
        <input value={form.title} onChange={set('title')} placeholder="Auto fare to office" maxLength={100} />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>

      <div className="row">
        <label>
          Amount (₹)
          <input value={form.amount} onChange={set('amount')} inputMode="decimal" placeholder="120" />
          {errors.amount && <span className="field-error">{errors.amount}</span>}
        </label>
        <label>
          Date
          <input type="date" value={form.date} onChange={set('date')} />
          {errors.date && <span className="field-error">{errors.date}</span>}
        </label>
      </div>

      <label>
        Category
        <select value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Note (optional)
        <textarea value={form.note} onChange={set('note')} rows={2} maxLength={300} />
      </label>

      {errors.form && <p className="banner error">{errors.form}</p>}

      <div className="actions">
        <button className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
