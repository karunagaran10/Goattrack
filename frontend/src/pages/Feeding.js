import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Wheat, Plus, Save } from 'lucide-react';

const Feeding = () => {
  const [records, setRecords] = useState([]);
  const [goats, setGoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    goat_id: '',
    date: new Date().toISOString().split('T')[0],
    feed_type: 'Alfalfa Hay & Concentrates',
    quantity: '2.50',
    water_status: 'Available',
    cost: '15.00',
    remarks: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const resFeed = await api.get('/feeding');
      if (resFeed.data.success) setRecords(resFeed.data.records);

      const resGoats = await api.get('/goats');
      if (resGoats.data.success) setGoats(resGoats.data.goats);
    } catch (err) {
      console.error('Failed to load feeding records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/feeding', form);
      if (res.data.success) {
        setShowForm(false);
        setForm({
          ...form,
          goat_id: '',
          remarks: ''
        });
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record feeding.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Feeding & Nutrition Management</h1>
          <p className="text-slate-500 text-xs mt-1">Track feed types, daily feed quantity (kg), water availability, and feed expenses.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>{showForm ? 'Close Form' : 'Log Feed Record'}</span>
        </button>
      </div>

      {showForm && (
        <div className="card p-6 border-t-4 border-amber-600">
          <h2 className="text-base font-bold text-slate-900 mb-4">Record Daily Feed & Water</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Goat (Optional for Flock Batch Feed)</label>
                <select
                  value={form.goat_id}
                  onChange={(e) => setForm({ ...form, goat_id: e.target.value })}
                  className="form-input"
                >
                  <option value="">-- All Flock / Batch Feeding --</option>
                  {goats.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.goat_id} — {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Date *</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Feed Type *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alfalfa Hay, Green Fodder, Grain Mix"
                  value={form.feed_type}
                  onChange={(e) => setForm({ ...form, feed_type: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Quantity (kg) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="form-input font-bold text-amber-900"
                />
              </div>

              <div>
                <label className="form-label">Water Availability</label>
                <select
                  value={form.water_status}
                  onChange={(e) => setForm({ ...form, water_status: e.target.value })}
                  className="form-input"
                >
                  <option value="Available">Abundant & Clean</option>
                  <option value="Limited">Limited</option>
                  <option value="Treated">Medicated Water</option>
                </select>
              </div>

              <div>
                <label className="form-label">Feed Cost ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.cost}
                  onChange={(e) => setForm({ ...form, cost: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="form-label">Remarks</label>
                <input
                  type="text"
                  placeholder="Notes..."
                  value={form.remarks}
                  onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary bg-amber-600 hover:bg-amber-700">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Save Feed Log</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Feed Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No feed records logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Feed Type</th>
                  <th className="px-4 py-3">Quantity (kg)</th>
                  <th className="px-4 py-3">Water Status</th>
                  <th className="px-4 py-3">Cost ($)</th>
                  <th className="px-4 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold">{r.date}</td>
                    <td className="px-4 py-3 font-bold">
                      {r.tag_id ? (
                        <span className="px-2 py-0.5 bg-slate-100 text-amber-900 font-mono text-[11px] rounded-md">
                          {r.tag_id} ({r.goat_name})
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-950 font-bold text-[10px] uppercase rounded-md">
                          Entire Flock
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{r.feed_type}</td>
                    <td className="px-4 py-3 font-black text-amber-900">{r.quantity} kg</td>
                    <td className="px-4 py-3">{r.water_status}</td>
                    <td className="px-4 py-3 font-bold">${parseFloat(r.cost || 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-slate-500">{r.remarks || '—'}</td>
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

export default Feeding;
