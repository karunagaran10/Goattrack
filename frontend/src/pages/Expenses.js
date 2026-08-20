import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Receipt, Plus, Save } from 'lucide-react';

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  const [form, setForm] = useState({
    category: 'Feed',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory) params.category = selectedCategory;

      const res = await api.get('/expenses/expenses', { params });
      if (res.data.success) setExpenses(res.data.expenses);
    } catch (err) {
      console.error('Failed to load expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [selectedCategory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/expenses/expenses', form);
      if (res.data.success) {
        setShowForm(false);
        setForm({
          ...form,
          amount: '',
          description: ''
        });
        fetchExpenses();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Expense logging failed.');
    }
  };

  const totalExpense = expenses.reduce((acc, item) => acc + parseFloat(item.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Farm Expenses Log</h1>
          <p className="text-slate-500 text-xs mt-1">Track feed costs, medicine, equipment maintenance, and operational expenses.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="form-input max-w-xs"
          >
            <option value="">All Categories</option>
            <option value="Feed">Feed</option>
            <option value="Veterinary">Veterinary</option>
            <option value="Medicine">Medicine</option>
            <option value="Equipment">Equipment</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Utilities">Utilities</option>
            <option value="Other">Other</option>
          </select>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary shrink-0">
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      <div className="card p-5 bg-rose-950 text-white flex justify-between items-center max-w-sm">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">Total Filtered Expenses</span>
          <h3 className="text-2xl font-black mt-1 text-rose-400">${totalExpense.toFixed(2)}</h3>
        </div>
        <Receipt className="w-8 h-8 text-rose-400" />
      </div>

      {showForm && (
        <div className="card p-6 border-t-4 border-rose-600 max-w-xl mx-auto">
          <h2 className="text-base font-bold text-slate-900 mb-4">Log Farm Expense</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Expense Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="form-input font-bold"
                >
                  <option value="Feed">Feed & Forage</option>
                  <option value="Veterinary">Veterinary Care</option>
                  <option value="Medicine">Medicines & Vaccines</option>
                  <option value="Equipment">Equipment & Tools</option>
                  <option value="Maintenance">Pen Maintenance</option>
                  <option value="Utilities">Utilities & Water</option>
                  <option value="Other">Other Operational Cost</option>
                </select>
              </div>

              <div>
                <label className="form-label">Expense Date *</label>
                <input
                  type="date"
                  required
                  value={form.expense_date}
                  onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="form-label">Amount ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 125.50"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="form-input font-mono font-bold text-rose-800 text-base"
                />
              </div>

              <div className="md:col-span-2">
                <label className="form-label">Description / Item Details</label>
                <textarea
                  rows="2"
                  placeholder="e.g. Purchase of 10 bags of mineral salt licks"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary bg-rose-700 hover:bg-rose-800">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Save Expense Log</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Expenses Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : expenses.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No expenses logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Expense Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Amount ($)</th>
                  <th className="px-4 py-3">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold">{exp.expense_date}</td>
                    <td className="px-4 py-3 font-bold">
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-900 text-[11px] rounded-md uppercase">
                        {exp.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-black text-rose-800 text-sm">${parseFloat(exp.amount).toFixed(2)}</td>
                    <td className="px-4 py-3 text-slate-600">{exp.description || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Expenses;
