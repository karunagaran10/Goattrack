import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AlertOctagon, Clock, ArrowDownLeft, CheckCircle2, ShieldAlert } from 'lucide-react';

const OverdueGoats = () => {
  const [overdueGoats, setOverdueGoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMov, setSelectedMov] = useState(null);
  const [checkInCondition, setCheckInCondition] = useState('Healthy & Normal');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const fetchOverdue = async () => {
    try {
      setLoading(true);
      const res = await api.get('/movements/overdue');
      if (res.data.success) {
        setOverdueGoats(res.data.overdueGoats);
      }
    } catch (err) {
      console.error('Failed to fetch overdue goats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverdue();
  }, []);

  const handleQuickCheckIn = async (e) => {
    e.preventDefault();
    if (!selectedMov) return;

    setSubmitting(true);
    setMessage('');

    try {
      const now = new Date();
      const inDate = now.toISOString().split('T')[0];
      const inTime = now.toTimeString().substring(0, 5);

      const res = await api.post('/movements/in', {
        movement_id: selectedMov.id,
        in_date: inDate,
        in_time: inTime,
        condition_on_return: checkInCondition,
        remarks: remarks || 'Quick check-in from overdue dashboard'
      });

      if (res.data.success) {
        setMessage(`Goat ${selectedMov.tag_id} checked IN successfully! Duration: ${res.data.duration}`);
        setSelectedMov(null);
        setRemarks('');
        fetchOverdue();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-rose-950 text-white p-6 rounded-2xl shadow-md flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase tracking-wider mb-1">
            <AlertOctagon className="w-4 h-4 animate-pulse text-rose-500" />
            <span>Operational Alert</span>
          </div>
          <h1 className="text-2xl font-black">Overdue / Missing Goats Registry</h1>
          <p className="text-rose-200 text-xs mt-1">Goats that have exceeded their expected return date & time from movement.</p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black text-rose-400">{overdueGoats.length}</span>
          <span className="block text-[10px] uppercase font-bold text-rose-300">Overdue Goats</span>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-600 rounded-r-xl text-emerald-800 text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="w-8 h-8 border-4 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : overdueGoats.length === 0 ? (
        <div className="card p-12 text-center bg-emerald-50/50 border-emerald-200">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-emerald-950">All Clear! No Overdue Goats</h3>
          <p className="text-emerald-700 text-xs mt-1">Every goat taken out for grazing or veterinary care has returned on time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {overdueGoats.map((item) => (
            <div key={item.id} className="card p-5 border-l-4 border-l-rose-600 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={item.photo || 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=150'}
                      alt={item.goat_name}
                      className="w-12 h-12 rounded-xl object-cover border border-rose-200"
                    />
                    <div>
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 font-mono font-black text-xs rounded-md">
                        {item.tag_id}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{item.goat_name}</h3>
                      <p className="text-xs text-slate-500">{item.breed}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-rose-600 text-white font-extrabold text-[10px] uppercase rounded-md shadow-xs animate-pulse">
                    OVERDUE
                  </span>
                </div>

                <div className="mt-4 p-3 bg-rose-50/70 rounded-xl space-y-1.5 text-xs text-slate-800 border border-rose-100">
                  <p><strong>Destination:</strong> {item.location}</p>
                  <p><strong>Purpose:</strong> {item.purpose}</p>
                  <p><strong>Responsible Person:</strong> {item.taken_by}</p>
                  <p className="text-rose-700 font-bold flex items-center">
                    <Clock className="w-3.5 h-3.5 mr-1 text-rose-600" />
                    <span>Expected Return: {item.expected_return}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setSelectedMov(item)}
                  className="btn-primary bg-emerald-700 hover:bg-emerald-800 text-xs"
                >
                  <ArrowDownLeft className="w-4 h-4 mr-1.5" />
                  <span>Check IN Goat Now</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Check In Modal */}
      {selectedMov && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Check IN Goat {selectedMov.tag_id} ({selectedMov.goat_name})
            </h3>
            <p className="text-xs text-slate-500 mb-4">Record immediate return condition for this overdue goat.</p>

            <form onSubmit={handleQuickCheckIn} className="space-y-4">
              <div>
                <label className="form-label">Condition on Return</label>
                <select
                  value={checkInCondition}
                  onChange={(e) => setCheckInCondition(e.target.value)}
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
                <textarea
                  rows="2"
                  placeholder="Notes on return..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button type="button" onClick={() => setSelectedMov(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Checking IN...' : 'Confirm Return'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverdueGoats;
