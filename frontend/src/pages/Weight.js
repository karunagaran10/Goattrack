import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Scale, Plus, Save, TrendingUp } from 'lucide-react';

const Weight = () => {
  const [weights, setWeights] = useState([]);
  const [goats, setGoats] = useState([]);
  const [selectedGoat, setSelectedGoat] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    goat_id: '',
    measured_date: new Date().toISOString().split('T')[0],
    weight: '',
    recorded_by: 'Farm Staff Member',
    remarks: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedGoat) params.goat_id = selectedGoat;

      const resWeights = await api.get('/weights', { params });
      if (resWeights.data.success) setWeights(resWeights.data.records);

      const resGoats = await api.get('/goats');
      if (resGoats.data.success) setGoats(resGoats.data.goats);
    } catch (err) {
      console.error('Failed to load weight records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedGoat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/weights', form);
      if (res.data.success) {
        setShowForm(false);
        setForm({
          ...form,
          goat_id: '',
          weight: '',
          remarks: ''
        });
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to log weight record.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Periodic Weight & Growth Tracking</h1>
          <p className="text-slate-500 text-xs mt-1">Monitor weight gains, growth curves, and feeding efficiency.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedGoat}
            onChange={(e) => setSelectedGoat(e.target.value)}
            className="form-input max-w-xs"
          >
            <option value="">All Goats Weight History</option>
            {goats.map((g) => (
              <option key={g.id} value={g.id}>
                Filter: {g.goat_id} — {g.name}
              </option>
            ))}
          </select>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary shrink-0">
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Log Weight</span>
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card p-6 border-t-4 border-emerald-600 max-w-2xl mx-auto">
          <h2 className="text-base font-bold text-slate-900 mb-4">Log Goat Weight Measurement</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Select Goat *</label>
                <select
                  required
                  value={form.goat_id}
                  onChange={(e) => setForm({ ...form, goat_id: e.target.value })}
                  className="form-input"
                >
                  <option value="">-- Choose Goat --</option>
                  {goats.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.goat_id} — {g.name} (Current: {g.weight} kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Measurement Date *</label>
                <input
                  type="date"
                  required
                  value={form.measured_date}
                  onChange={(e) => setForm({ ...form, measured_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">New Weight (kg) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 46.2"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className="form-input font-mono font-bold text-emerald-800"
                />
              </div>

              <div>
                <label className="form-label">Recorded By *</label>
                <input
                  type="text"
                  required
                  value={form.recorded_by}
                  onChange={(e) => setForm({ ...form, recorded_by: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="form-label">Remarks / Growth Observation</label>
                <input
                  type="text"
                  placeholder="e.g. Good muscle gain after protein pellet diet"
                  value={form.remarks}
                  onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Save Weight Measurement</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Visual Bar Chart / Growth Visualization if goat selected */}
      {selectedGoat && weights.length > 0 && (
        <div className="card p-6 bg-slate-900 text-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" />
              <span>Weight Gain Growth Curve</span>
            </h3>
            <span className="text-xs text-slate-400">Total Measurements: {weights.length}</span>
          </div>

          <div className="h-40 flex items-end space-x-6 pt-6 px-4 border-b border-slate-700 overflow-x-auto">
            {weights.map((w, idx) => {
              const maxW = Math.max(...weights.map((item) => item.weight), 1);
              const heightPct = Math.max(15, (w.weight / maxW) * 100);
              return (
                <div key={idx} className="flex flex-col items-center flex-1 min-w-[50px]">
                  <span className="text-xs font-mono font-bold text-emerald-300 mb-1">{w.weight}kg</span>
                  <div
                    className="w-full bg-gradient-to-t from-emerald-700 to-emerald-400 rounded-t-lg transition-all duration-300 shadow-md"
                    style={{ height: `${heightPct}%` }}
                  ></div>
                  <span className="text-[10px] text-slate-400 font-medium mt-2 whitespace-nowrap">{w.measured_date}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Weight History Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : weights.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No weight records logged.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Measured Date</th>
                  <th className="px-4 py-3">Tag / Name</th>
                  <th className="px-4 py-3">Weight (kg)</th>
                  <th className="px-4 py-3">Recorded By</th>
                  <th className="px-4 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {weights.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold">{w.measured_date}</td>
                    <td className="px-4 py-3 font-bold">
                      <span className="px-2 py-0.5 bg-slate-100 text-emerald-800 font-mono text-[11px] rounded-md mr-1.5">
                        {w.tag_id}
                      </span>
                      {w.goat_name}
                    </td>
                    <td className="px-4 py-3 font-black text-emerald-800 text-sm">{w.weight} kg</td>
                    <td className="px-4 py-3">{w.recorded_by}</td>
                    <td className="px-4 py-3 text-slate-500">{w.remarks || '—'}</td>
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

export default Weight;
