import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ArrowRightLeft, Clock, Search, Filter } from 'lucide-react';

const MovementHistory = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/movements/history', { params });
      if (res.data.success) {
        setMovements(res.data.movements);
      }
    } catch (err) {
      console.error('Failed to fetch movement history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Goat Movement History Log</h1>
          <p className="text-slate-500 text-xs mt-1">Audit log of all past and present goat farm movements.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-input max-w-xs"
        >
          <option value="">All Movement Statuses</option>
          <option value="OUT">Currently OUT</option>
          <option value="RETURNED">Returned (IN)</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : movements.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">No movement records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Tag / Name</th>
                  <th className="px-4 py-3">OUT Time</th>
                  <th className="px-4 py-3">Expected Return</th>
                  <th className="px-4 py-3">IN Time</th>
                  <th className="px-4 py-3">Location & Purpose</th>
                  <th className="px-4 py-3">Taken By</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {movements.map((mov) => (
                  <tr key={mov.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3 font-bold">
                      <span className="px-2 py-0.5 bg-slate-100 rounded-md font-mono text-emerald-800 text-[11px] mr-1.5">
                        {mov.tag_id}
                      </span>
                      {mov.goat_name}
                    </td>
                    <td className="px-4 py-3">{mov.out_date} {mov.out_time}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-amber-800 font-bold">{mov.expected_return}</td>
                    <td className="px-4 py-3">{mov.in_date ? `${mov.in_date} ${mov.in_time}` : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold">{mov.location}</div>
                      <div className="text-slate-500 text-[11px]">{mov.purpose}</div>
                    </td>
                    <td className="px-4 py-3">{mov.taken_by}</td>
                    <td className="px-4 py-3 font-bold text-slate-700">
                      {mov.duration_minutes
                        ? `${Math.floor(mov.duration_minutes / 60)}h ${mov.duration_minutes % 60}m`
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-black uppercase rounded-full ${
                          mov.status === 'OUT' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {mov.status}
                      </span>
                    </td>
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

export default MovementHistory;
