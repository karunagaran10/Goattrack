import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { DollarSign, Plus, Save, TrendingUp } from 'lucide-react';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [goats, setGoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    goat_id: '',
    buyer: '',
    sale_date: new Date().toISOString().split('T')[0],
    sale_weight: '',
    sale_price: '',
    purchase_price: '',
    remarks: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const resSales = await api.get('/sales/sales');
      if (resSales.data.success) setSales(resSales.data.sales);

      const resGoats = await api.get('/goats', { params: { status: 'Active' } });
      if (resGoats.data.success) setGoats(resGoats.data.goats);
    } catch (err) {
      console.error('Failed to load sales:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGoatSelect = (goatDbId) => {
    const sel = goats.find((g) => g.id === parseInt(goatDbId, 10));
    if (sel) {
      setForm({
        ...form,
        goat_id: goatDbId,
        sale_weight: sel.weight,
        purchase_price: sel.purchase_price || 0
      });
    } else {
      setForm({ ...form, goat_id: goatDbId });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/sales/sales', form);
      if (res.data.success) {
        setShowForm(false);
        setForm({
          ...form,
          goat_id: '',
          buyer: '',
          sale_price: '',
          remarks: ''
        });
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Sale recording failed.');
    }
  };

  const totalRevenue = sales.reduce((acc, item) => acc + parseFloat(item.sale_price || 0), 0);
  const totalProfit = sales.reduce((acc, item) => acc + parseFloat(item.profit || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Goat Sales & Revenue Tracking</h1>
          <p className="text-slate-500 text-xs mt-1">Record livestock sales, buyer details, purchase vs sale price, and profit calculation.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>{showForm ? 'Close Form' : 'Record Goat Sale'}</span>
        </button>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5 bg-emerald-900 text-white flex justify-between items-center">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Total Sales Revenue</span>
            <h3 className="text-2xl font-black mt-1">${totalRevenue.toFixed(2)}</h3>
          </div>
          <DollarSign className="w-8 h-8 text-emerald-400" />
        </div>

        <div className="card p-5 bg-slate-900 text-white flex justify-between items-center">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Total Net Profit</span>
            <h3 className="text-2xl font-black mt-1 text-emerald-400">${totalProfit.toFixed(2)}</h3>
          </div>
          <TrendingUp className="w-8 h-8 text-emerald-400" />
        </div>
      </div>

      {showForm && (
        <div className="card p-6 border-t-4 border-emerald-600">
          <h2 className="text-base font-bold text-slate-900 mb-4">Record Goat Sale Transaction</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Select Active Goat to Sell *</label>
                <select
                  required
                  value={form.goat_id}
                  onChange={(e) => handleGoatSelect(e.target.value)}
                  className="form-input font-bold"
                >
                  <option value="">-- Choose Goat --</option>
                  {goats.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.goat_id} — {g.name} ({g.weight}kg, Bought at ${g.purchase_price})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Buyer Name / Company *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Green Pastures Livestock"
                  value={form.buyer}
                  onChange={(e) => setForm({ ...form, buyer: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Sale Date *</label>
                <input
                  type="date"
                  required
                  value={form.sale_date}
                  onChange={(e) => setForm({ ...form, sale_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Final Sale Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.sale_weight}
                  onChange={(e) => setForm({ ...form, sale_weight: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Purchase / Initial Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.purchase_price}
                  onChange={(e) => setForm({ ...form, purchase_price: e.target.value })}
                  className="form-input text-slate-600 bg-slate-50"
                />
              </div>

              <div>
                <label className="form-label">Final Sale Price ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="450.00"
                  value={form.sale_price}
                  onChange={(e) => setForm({ ...form, sale_price: e.target.value })}
                  className="form-input font-mono font-bold text-emerald-800"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Confirm Sale & Mark Sold</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sales Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : sales.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No sale records logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Sale Date</th>
                  <th className="px-4 py-3">Goat Tag / Name</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Weight</th>
                  <th className="px-4 py-3">Purchase Cost</th>
                  <th className="px-4 py-3">Sale Price</th>
                  <th className="px-4 py-3">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {sales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold">{s.sale_date}</td>
                    <td className="px-4 py-3 font-bold">
                      <span className="px-2 py-0.5 bg-slate-100 text-emerald-800 font-mono text-[11px] rounded-md mr-1.5">
                        {s.tag_id}
                      </span>
                      {s.goat_name}
                    </td>
                    <td className="px-4 py-3 font-bold">{s.buyer}</td>
                    <td className="px-4 py-3">{s.sale_weight} kg</td>
                    <td className="px-4 py-3 text-slate-600">${parseFloat(s.purchase_price || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">${parseFloat(s.sale_price).toFixed(2)}</td>
                    <td className="px-4 py-3 font-black text-emerald-700 bg-emerald-50">${parseFloat(s.profit).toFixed(2)}</td>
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

export default Sales;
