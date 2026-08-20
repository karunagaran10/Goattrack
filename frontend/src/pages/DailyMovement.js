import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ArrowUpRight, ArrowDownLeft, Save, AlertCircle, Clock } from 'lucide-react';

const DailyMovement = () => {
  const [activeTab, setActiveTab] = useState('out');
  const [activeGoats, setActiveGoats] = useState([]);
  const [outGoats, setOutGoats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // OUT Form State
  const [outForm, setOutForm] = useState({
    goat_id: '',
    out_date: new Date().toISOString().split('T')[0],
    out_time: '08:00',
    location: '',
    purpose: 'Grazing',
    taken_by: '',
    expected_return: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().replace('T', ' ').substring(0, 16),
    remarks: ''
  });

  // IN Form State
  const [inForm, setInForm] = useState({
    movement_id: '',
    goat_id: '',
    in_date: new Date().toISOString().split('T')[0],
    in_time: new Date().toTimeString().substring(0, 5),
    condition_on_return: 'Healthy & Normal',
    remarks: ''
  });

  const loadGoats = async () => {
    try {
      // Get all active goats
      const resActive = await api.get('/goats', { params: { status: 'Active' } });
      if (resActive.data.success) {
        setActiveGoats(resActive.data.goats);
      }
      // Get active OUT movements
      const resOut = await api.get('/movements/history', { params: { status: 'OUT' } });
      if (resOut.data.success) {
        setOutGoats(resOut.data.movements);
      }
    } catch (err) {
      console.error('Error fetching goats:', err);
    }
  };

  useEffect(() => {
    loadGoats();
  }, []);

  const handleOutSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const res = await api.post('/movements/out', outForm);
      if (res.data.success) {
        setMessage(res.data.message);
        setOutForm({
          ...outForm,
          goat_id: '',
          location: '',
          taken_by: '',
          remarks: ''
        });
        loadGoats();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record OUT movement.');
    } finally {
      setLoading(false);
    }
  };

  const handleInSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const res = await api.post('/movements/in', inForm);
      if (res.data.success) {
        setMessage(`${res.data.message} (Duration: ${res.data.duration})`);
        setInForm({
          ...inForm,
          movement_id: '',
          goat_id: '',
          remarks: ''
        });
        loadGoats();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record IN movement.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Daily OUT / IN Movement Log</h1>
        <p className="text-slate-500 text-xs mt-1">Record goats leaving or returning to farm pens.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => { setActiveTab('out'); setError(null); setMessage(null); }}
          className={`flex items-center space-x-2 px-6 py-3 font-bold text-sm border-b-2 transition-all ${
            activeTab === 'out'
              ? 'border-amber-600 text-amber-700 bg-amber-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <ArrowUpRight className="w-5 h-5 text-amber-600" />
          <span>Record OUT (Leaving Farm)</span>
        </button>

        <button
          onClick={() => { setActiveTab('in'); setError(null); setMessage(null); }}
          className={`flex items-center space-x-2 px-6 py-3 font-bold text-sm border-b-2 transition-all ${
            activeTab === 'in'
              ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <ArrowDownLeft className="w-5 h-5 text-emerald-600" />
          <span>Record IN (Returning to Pen) ({outGoats.length} currently OUT)</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-600 rounded-r-xl text-emerald-800 text-xs font-bold">
          {message}
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border-l-4 border-rose-600 rounded-r-xl flex items-center space-x-2 text-rose-700 text-xs font-bold">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* OUT Form */}
      {activeTab === 'out' && (
        <div className="card p-6 border-t-4 border-amber-500">
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center">
            <ArrowUpRight className="w-5 h-5 mr-2 text-amber-600" />
            <span>Record Goat OUT Form</span>
          </h2>

          <form onSubmit={handleOutSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Select Goat *</label>
                <select
                  required
                  name="goat_id"
                  value={outForm.goat_id}
                  onChange={(e) => setOutForm({ ...outForm, goat_id: e.target.value })}
                  className="form-input"
                >
                  <option value="">-- Choose Goat --</option>
                  {activeGoats.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.goat_id} — {g.name} ({g.breed})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Destination Location *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. North Pasture Field B"
                  value={outForm.location}
                  onChange={(e) => setOutForm({ ...outForm, location: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">OUT Date *</label>
                <input
                  type="date"
                  required
                  value={outForm.out_date}
                  onChange={(e) => setOutForm({ ...outForm, out_date: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">OUT Time *</label>
                <input
                  type="time"
                  required
                  value={outForm.out_time}
                  onChange={(e) => setOutForm({ ...outForm, out_time: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="form-label">Purpose *</label>
                <select
                  value={outForm.purpose}
                  onChange={(e) => setOutForm({ ...outForm, purpose: e.target.value })}
                  className="form-input"
                >
                  <option value="Grazing">Grazing</option>
                  <option value="Veterinary Clinic">Veterinary Clinic</option>
                  <option value="Breeding Field">Breeding Field</option>
                  <option value="Market / Exhibition">Market / Exhibition</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="form-label">Responsible Person (Taken By) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Staff John"
                  value={outForm.taken_by}
                  onChange={(e) => setOutForm({ ...outForm, taken_by: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="form-label">Expected Return Date & Time * (Overdue Trigger)</label>
                <input
                  type="datetime-local"
                  required
                  value={outForm.expected_return.replace(' ', 'T')}
                  onChange={(e) => setOutForm({ ...outForm, expected_return: e.target.value.replace('T', ' ') })}
                  className="form-input font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="form-label">Remarks</label>
                <textarea
                  rows="2"
                  placeholder="Additional notes..."
                  value={outForm.remarks}
                  onChange={(e) => setOutForm({ ...outForm, remarks: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button type="submit" disabled={loading} className="btn-primary bg-amber-600 hover:bg-amber-700">
                <Save className="w-4 h-4 mr-1.5" />
                <span>{loading ? 'Recording...' : 'Submit OUT Movement'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* IN Form */}
      {activeTab === 'in' && (
        <div className="card p-6 border-t-4 border-emerald-600">
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center">
            <ArrowDownLeft className="w-5 h-5 mr-2 text-emerald-600" />
            <span>Record Goat IN Form</span>
          </h2>

          {outGoats.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-xl">
              <p className="text-slate-500 font-semibold text-sm">No goats are currently OUT on movement.</p>
            </div>
          ) : (
            <form onSubmit={handleInSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="form-label">Select Active OUT Movement *</label>
                  <select
                    required
                    value={inForm.movement_id}
                    onChange={(e) => {
                      const sel = outGoats.find((m) => m.id === parseInt(e.target.value, 10));
                      setInForm({
                        ...inForm,
                        movement_id: e.target.value,
                        goat_id: sel ? sel.goat_id : ''
                      });
                    }}
                    className="form-input"
                  >
                    <option value="">-- Choose OUT Goat --</option>
                    {outGoats.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.tag_id} ({m.goat_name}) — OUT since {m.out_date} {m.out_time} @ {m.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">IN Date *</label>
                  <input
                    type="date"
                    required
                    value={inForm.in_date}
                    onChange={(e) => setInForm({ ...inForm, in_date: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">IN Time *</label>
                  <input
                    type="time"
                    required
                    value={inForm.in_time}
                    onChange={(e) => setInForm({ ...inForm, in_time: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="form-label">Condition on Return</label>
                  <select
                    value={inForm.condition_on_return}
                    onChange={(e) => setInForm({ ...inForm, condition_on_return: e.target.value })}
                    className="form-input"
                  >
                    <option value="Healthy & Normal">Healthy & Normal</option>
                    <option value="Minor Scratches">Minor Scratches</option>
                    <option value="Limping">Limping</option>
                    <option value="Requires Vet Inspection">Requires Vet Inspection</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Remarks</label>
                  <input
                    type="text"
                    placeholder="Return notes..."
                    value={inForm.remarks}
                    onChange={(e) => setInForm({ ...inForm, remarks: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button type="submit" disabled={loading} className="btn-primary">
                  <Save className="w-4 h-4 mr-1.5" />
                  <span>{loading ? 'Recording...' : 'Submit IN Movement'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default DailyMovement;
