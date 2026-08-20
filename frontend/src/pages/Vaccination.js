import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Syringe, Plus, Save, Bell } from 'lucide-react';

const Vaccination = () => {
  const [vaccinations, setVaccinations] = useState([]);
  const [goats, setGoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    goat_id: '',
    vaccine_name: 'PPR Vaccine (Peste des Petits Ruminants)',
    given_date: new Date().toISOString().split('T')[0],
    next_due_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    veterinarian: 'Dr. Sarah Jenkins',
    remarks: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const resVax = await api.get('/vaccinations');
      if (resVax.data.success) setVaccinations(resVax.data.vaccinations);

      const resGoats = await api.get('/goats');
      if (resGoats.data.success) setGoats(resGoats.data.goats);
    } catch (err) {
      console.error('Failed to load vaccinations:', err);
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
      const res = await api.post('/vaccinations', form);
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
      alert(err.response?.data?.message || 'Failed to add vaccination.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Vaccination Schedule & History</h1>
          <p className="text-slate-500 text-xs mt-1">Manage PPR, FMD, Goat Pox, and annual booster schedules.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>{showForm ? 'Close Form' : 'Log Vaccination'}</span>
        </button>
      </div>

      {showForm && (
        <div className="card p-6 border-t-4 border-purple-600">
          <h2 className="text-base font-bold text-slate-900 mb-4">Add Vaccination Record</h2>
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
                <label className="form-label">Vaccine Name *</label>
                <select
                  value={form.vaccine_name}
                  onChange={(e) => setForm({ ...form, vaccine_name: e.target.value })}
                  className="form-input font-bold"
                >
                  <option value="PPR Vaccine (Peste des Petits Ruminants)">PPR Vaccine (Peste des Petits Ruminants)</option>
                  <option value="FMD (Foot and Mouth Disease)">FMD (Foot and Mouth Disease)</option>
                  <option value="Goat Pox Vaccine">Goat Pox Vaccine</option>
                  <option value="ET (Enterotoxaemia Vaccine)">ET (Enterotoxaemia Vaccine)</option>
                  <option value="Anthrax Spore Vaccine">Anthrax Spore Vaccine</option>
                  <option value="Deworming Booster">Deworming Booster</option>
                </select>
              </div>

              <div>
                <label className="form-label">Given Date *</label>
                <input
                  type="date"
                  required
                  value={form.given_date}
                  onChange={(e) => setForm({ ...form, given_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Next Due Date *</label>
                <input
                  type="date"
                  required
                  value={form.next_due_date}
                  onChange={(e) => setForm({ ...form, next_due_date: e.target.value })}
                  className="form-input font-bold text-purple-900"
                />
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
              <button type="submit" className="btn-primary bg-purple-700 hover:bg-purple-800">
                <Save className="w-4 h-4 mr-1.5" />
                <span>Save Vaccination</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Vaccination Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : vaccinations.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No vaccination logged yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Tag / Name</th>
                  <th className="px-4 py-3">Vaccine Name</th>
                  <th className="px-4 py-3">Given Date</th>
                  <th className="px-4 py-3">Next Due Date</th>
                  <th className="px-4 py-3">Veterinarian</th>
                  <th className="px-4 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {vaccinations.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold">
                      <span className="px-2 py-0.5 bg-slate-100 text-purple-800 font-mono text-[11px] rounded-md mr-1.5">
                        {v.tag_id}
                      </span>
                      {v.goat_name}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{v.vaccine_name}</td>
                    <td className="px-4 py-3">{v.given_date}</td>
                    <td className="px-4 py-3 font-bold text-purple-900 bg-purple-50">{v.next_due_date}</td>
                    <td className="px-4 py-3">{v.veterinarian}</td>
                    <td className="px-4 py-3 text-slate-500">{v.remarks || '—'}</td>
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

export default Vaccination;
