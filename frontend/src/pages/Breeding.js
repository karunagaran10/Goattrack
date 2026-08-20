import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Heart, Plus, Save, Calendar } from 'lucide-react';

const Breeding = () => {
  const [records, setRecords] = useState([]);
  const [femaleGoats, setFemaleGoats] = useState([]);
  const [maleGoats, setMaleGoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    female_goat_id: '',
    male_goat_id: '',
    heat_date: '',
    mating_date: new Date().toISOString().split('T')[0],
    expected_delivery: '',
    actual_delivery: '',
    kids: '0',
    status: 'Pregnant',
    remarks: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const resBreeding = await api.get('/breeding');
      if (resBreeding.data.success) setRecords(resBreeding.data.records);

      const resGoats = await api.get('/goats');
      if (resGoats.data.success) {
        const all = resGoats.data.goats;
        setFemaleGoats(all.filter((g) => g.gender === 'Female'));
        setMaleGoats(all.filter((g) => g.gender === 'Male'));
      }
    } catch (err) {
      console.error('Failed to load breeding records:', err);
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
      const res = await api.post('/breeding', form);
      if (res.data.success) {
        setShowForm(false);
        setForm({
          ...form,
          female_goat_id: '',
          male_goat_id: '',
          heat_date: '',
          remarks: ''
        });
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save breeding record.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Breeding & Reproduction Management</h1>
          <p className="text-slate-500 text-xs mt-1">Track heat cycles, mating pairs, 150-day gestation calculator, and kid deliveries.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>{showForm ? 'Close Form' : 'Log Breeding Pair'}</span>
        </button>
      </div>

      {showForm && (
        <div className="card p-6 border-t-4 border-pink-600">
          <h2 className="text-base font-bold text-slate-900 mb-4">Record Mating & Reproduction Event</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Female Goat (Doe) *</label>
                <select
                  required
                  value={form.female_goat_id}
                  onChange={(e) => setForm({ ...form, female_goat_id: e.target.value })}
                  className="form-input font-bold"
                >
                  <option value="">-- Choose Female Goat --</option>
                  {femaleGoats.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.goat_id} — {g.name} ({g.breed})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Male Goat (Buck / Sire)</label>
                <select
                  value={form.male_goat_id}
                  onChange={(e) => setForm({ ...form, male_goat_id: e.target.value })}
                  className="form-input"
                >
                  <option value="">-- Choose Male Sire (Optional) --</option>
                  {maleGoats.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.goat_id} — {g.name} ({g.breed})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Heat Date</label>
                <input
                  type="date"
                  value={form.heat_date}
                  onChange={(e) => setForm({ ...form, heat_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Mating Date</label>
                <input
                  type="date"
                  value={form.mating_date}
                  onChange={(e) => {
                    const matingDate = e.target.value;
                    let exp = form.expected_delivery;
                    if (matingDate) {
                      const d = new Date(matingDate);
                      d.setDate(d.getDate() + 150);
                      exp = d.toISOString().split('T')[0];
                    }
                    setForm({ ...form, mating_date: matingDate, expected_delivery: exp });
                  }}
                  className="form-input font-bold"
                />
              </div>

              <div>
                <label className="form-label">Expected Delivery (Auto ~150 days)</label>
                <input
                  type="date"
                  value={form.expected_delivery}
                  onChange={(e) => setForm({ ...form, expected_delivery: e.target.value })}
                  className="form-input font-bold text-pink-900 bg-pink-50"
                />
              </div>

              <div>
                <label className="form-label">Current Reproduction Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="form-input"
                >
                  <option value="Pregnant">Pregnant</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Observed">Observed (Heat)</option>
                  <option value="Failed">Failed / Miscarriage</option>
                </select>
              </div>

              <div>
                <label className="form-label">Actual Delivery Date</label>
                <input
                  type="date"
                  value={form.actual_delivery}
                  onChange={(e) => setForm({ ...form, actual_delivery: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Number of Kids Born</label>
                <input
                  type="number"
                  min="0"
                  value={form.kids}
                  onChange={(e) => setForm({ ...form, kids: e.target.value })}
                  className="form-input font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary bg-pink-700 hover:bg-pink-800">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Save Breeding Record</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Breeding Records Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No breeding records logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Female (Doe)</th>
                  <th className="px-4 py-3">Sire (Buck)</th>
                  <th className="px-4 py-3">Mating Date</th>
                  <th className="px-4 py-3">Expected Delivery</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Kids</th>
                  <th className="px-4 py-3">Actual Delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold">
                      <span className="px-2 py-0.5 bg-pink-100 text-pink-900 font-mono text-[11px] rounded-md mr-1.5">
                        {r.female_tag}
                      </span>
                      {r.female_name}
                    </td>
                    <td className="px-4 py-3">
                      {r.male_tag ? `${r.male_tag} (${r.male_name})` : '—'}
                    </td>
                    <td className="px-4 py-3">{r.mating_date || '—'}</td>
                    <td className="px-4 py-3 font-bold text-pink-900 bg-pink-50">{r.expected_delivery || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 font-bold uppercase rounded-full text-[10px] bg-pink-100 text-pink-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-black text-slate-900">{r.kids}</td>
                    <td className="px-4 py-3">{r.actual_delivery || '—'}</td>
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

export default Breeding;
