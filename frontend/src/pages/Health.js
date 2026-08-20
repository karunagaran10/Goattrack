import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Stethoscope, Plus, Save, Calendar, CheckCircle2 } from 'lucide-react';

const Health = () => {
  const [records, setRecords] = useState([]);
  const [goats, setGoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    goat_id: '',
    checkup_date: new Date().toISOString().split('T')[0],
    health_status: 'Healthy',
    disease: '',
    medicine: '',
    treatment: '',
    veterinarian: 'Dr. Sarah Jenkins',
    follow_up_date: '',
    remarks: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const resRecords = await api.get('/health');
      if (resRecords.data.success) setRecords(resRecords.data.records);

      const resGoats = await api.get('/goats');
      if (resGoats.data.success) setGoats(resGoats.data.goats);
    } catch (err) {
      console.error('Failed to load health records:', err);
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
      const res = await api.post('/health', form);
      if (res.data.success) {
        setShowForm(false);
        setForm({
          ...form,
          goat_id: '',
          disease: '',
          medicine: '',
          treatment: '',
          follow_up_date: '',
          remarks: ''
        });
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save health record.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Veterinary & Health Checkups</h1>
          <p className="text-slate-500 text-xs mt-1">Track diseases, symptoms, prescribed medicine, treatments, and follow-ups.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>{showForm ? 'Close Form' : 'Log Health Record'}</span>
        </button>
      </div>

      {/* Add Record Form */}
      {showForm && (
        <div className="card p-6 border-t-4 border-emerald-600">
          <h2 className="text-base font-bold text-slate-900 mb-4">Add Veterinary Health Checkup</h2>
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
                      {g.goat_id} — {g.name} ({g.breed})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Checkup Date *</label>
                <input
                  type="date"
                  required
                  value={form.checkup_date}
                  onChange={(e) => setForm({ ...form, checkup_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Health Status *</label>
                <select
                  value={form.health_status}
                  onChange={(e) => setForm({ ...form, health_status: e.target.value })}
                  className="form-input font-bold"
                >
                  <option value="Healthy">Healthy</option>
                  <option value="Under Observation">Under Observation</option>
                  <option value="Sick">Sick</option>
                  <option value="Under Treatment">Under Treatment</option>
                  <option value="Recovered">Recovered</option>
                </select>
              </div>

              <div>
                <label className="form-label">Veterinarian *</label>
                <input
                  type="text"
                  required
                  value={form.veterinarian}
                  onChange={(e) => setForm({ ...form, veterinarian: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Disease / Symptoms</label>
                <input
                  type="text"
                  placeholder="e.g. Fever, Cough, Diarrhea"
                  value={form.disease}
                  onChange={(e) => setForm({ ...form, disease: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Prescribed Medicine</label>
                <input
                  type="text"
                  placeholder="e.g. Terramycin, Ivermectin"
                  value={form.medicine}
                  onChange={(e) => setForm({ ...form, medicine: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Follow-up Date</label>
                <input
                  type="date"
                  value={form.follow_up_date}
                  onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Treatment Details</label>
                <input
                  type="text"
                  placeholder="e.g. 3-day antibiotic dosage"
                  value={form.treatment}
                  onChange={(e) => setForm({ ...form, treatment: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Save Health Record</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Records Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No health records logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Tag / Name</th>
                  <th className="px-4 py-3">Health Status</th>
                  <th className="px-4 py-3">Disease / Symptoms</th>
                  <th className="px-4 py-3">Medicine & Treatment</th>
                  <th className="px-4 py-3">Veterinarian</th>
                  <th className="px-4 py-3">Follow-up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold">{r.checkup_date}</td>
                    <td className="px-4 py-3 font-bold">
                      <span className="px-2 py-0.5 bg-slate-100 text-emerald-800 font-mono text-[11px] rounded-md mr-1.5">
                        {r.tag_id}
                      </span>
                      {r.goat_name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-black rounded-full uppercase ${
                          r.health_status === 'Healthy'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {r.health_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{r.disease || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold">{r.medicine || '—'}</div>
                      <div className="text-slate-500 text-[11px]">{r.treatment}</div>
                    </td>
                    <td className="px-4 py-3">{r.veterinarian}</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">{r.follow_up_date || '—'}</td>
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

export default Health;
