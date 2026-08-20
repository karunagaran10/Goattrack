import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import {
  ArrowLeft,
  Tag,
  Calendar,
  Scale,
  DollarSign,
  ArrowRightLeft,
  Stethoscope,
  Syringe,
  Wheat,
  Heart,
  FileText
} from 'lucide-react';

const GoatProfile = () => {
  const { id } = useParams();
  const [goatData, setGoatData] = useState(null);
  const [activeTab, setActiveTab] = useState('movement');
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/goats/${id}`);
      if (res.data.success) {
        setGoatData(res.data);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!goatData || !goatData.goat) {
    return (
      <div className="p-8 text-center bg-white rounded-xl card">
        <p className="text-rose-600 font-bold">Goat profile not found.</p>
        <Link to="/goats" className="btn-secondary mt-4">Back to Registry</Link>
      </div>
    );
  }

  const { goat, summary } = goatData;

  const tabs = [
    { id: 'movement', label: 'Movement', icon: ArrowRightLeft, count: summary.movements.length },
    { id: 'health', label: 'Health', icon: Stethoscope, count: summary.health.length },
    { id: 'vaccination', label: 'Vaccinations', icon: Syringe, count: summary.vaccinations.length },
    { id: 'weight', label: 'Weight History', icon: Scale, count: summary.weights.length },
    { id: 'breeding', label: 'Breeding', icon: Heart, count: summary.breeding.length },
    { id: 'sales', label: 'Sale Info', icon: DollarSign, count: summary.sale ? 1 : 0 }
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Button */}
      <div className="flex items-center space-x-3">
        <Link to="/goats" className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900">Goat Profile — {goat.goat_id}</h1>
          <p className="text-slate-500 text-xs">Individual record and comprehensive activity history</p>
        </div>
      </div>

      {/* Basic Info Hero Card */}
      <div className="card p-6 bg-gradient-to-r from-emerald-900 to-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="flex items-center space-x-5">
          <img
            src={goat.photo || 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=200'}
            alt={goat.name}
            className="w-24 h-24 rounded-2xl object-cover border-2 border-emerald-400/30 shadow-lg"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=200'; }}
          />
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 bg-emerald-500 text-white font-mono font-black text-xs rounded-md shadow-xs">
                {goat.goat_id}
              </span>
              <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 uppercase font-extrabold text-[10px] rounded-full border border-slate-700">
                {goat.status}
              </span>
            </div>
            <h2 className="text-2xl font-black mt-1 leading-tight">{goat.name}</h2>
            <p className="text-emerald-300 text-xs mt-0.5">{goat.breed} • {goat.gender} • {goat.color || 'Standard color'}</p>
          </div>
        </div>

        {/* Key Quick Stats */}
        <div className="grid grid-cols-3 gap-4 text-center border-t md:border-t-0 md:border-l border-emerald-800/80 pt-4 md:pt-0 md:pl-6 w-full md:w-auto">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Weight</span>
            <span className="text-xl font-black text-emerald-400">{goat.weight} kg</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">DOB</span>
            <span className="text-xs font-bold text-white leading-tight block mt-1">{goat.dob || 'Unknown'}</span>
          </div>
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/50">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Purchase</span>
            <span className="text-xs font-bold text-white leading-tight block mt-1">${parseFloat(goat.purchase_price || 0).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex space-x-1 border-b border-slate-200 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-t-lg text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-emerald-800 text-white' : 'bg-slate-200 text-slate-700'}`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="card p-6">
        {/* Movement Tab */}
        {activeTab === 'movement' && (
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Movement History</h3>
            {summary.movements.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No movement recorded for this goat.</p>
            ) : (
              <div className="space-y-3">
                {summary.movements.map((m) => (
                  <div key={m.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 font-bold uppercase rounded-md text-[10px] ${m.status === 'OUT' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {m.status}
                        </span>
                        <span className="font-bold text-slate-900">{m.purpose}</span>
                      </div>
                      <p className="text-slate-600 mt-1">
                        <strong>Location:</strong> {m.location} | <strong>Taken By:</strong> {m.taken_by}
                      </p>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        OUT: {m.out_date} {m.out_time} | Expected Return: {m.expected_return}
                      </p>
                    </div>
                    {m.status === 'RETURNED' && (
                      <div className="text-right text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                        <span className="font-bold block">Duration: {Math.floor((m.duration_minutes || 0) / 60)}h {(m.duration_minutes || 0) % 60}m</span>
                        <span className="text-[11px]">Condition: {m.condition_on_return || 'Normal'}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Health Tab */}
        {activeTab === 'health' && (
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Health Checkups & Treatments</h3>
            {summary.health.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No health checkup recorded.</p>
            ) : (
              <div className="space-y-3">
                {summary.health.map((h) => (
                  <div key={h.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900">{h.checkup_date} — {h.health_status}</span>
                      <span className="text-slate-500">Vet: {h.veterinarian}</span>
                    </div>
                    {h.disease && <p className="text-slate-700"><strong>Disease/Symptoms:</strong> {h.disease}</p>}
                    {h.medicine && <p className="text-slate-700"><strong>Medicine:</strong> {h.medicine}</p>}
                    {h.treatment && <p className="text-slate-700"><strong>Treatment:</strong> {h.treatment}</p>}
                    {h.follow_up_date && <p className="text-emerald-700 font-semibold mt-1">Next Follow-up: {h.follow_up_date}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Vaccination Tab */}
        {activeTab === 'vaccination' && (
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Vaccination Log</h3>
            {summary.vaccinations.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No vaccination record found.</p>
            ) : (
              <div className="space-y-3">
                {summary.vaccinations.map((v) => (
                  <div key={v.id} className="p-4 bg-purple-50 rounded-xl border border-purple-200 text-xs flex items-center justify-between">
                    <div>
                      <span className="font-bold text-purple-900 text-sm block">{v.vaccine_name}</span>
                      <span className="text-purple-700">Given on: {v.given_date} | Vet: {v.veterinarian}</span>
                    </div>
                    <div className="text-right bg-white p-2 rounded-lg border border-purple-200 shadow-xs">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Next Due</span>
                      <span className="font-bold text-purple-800">{v.next_due_date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Weight Tab */}
        {activeTab === 'weight' && (
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Weight Growth Records</h3>
            {summary.weights.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No weight history logged.</p>
            ) : (
              <div className="space-y-2">
                {summary.weights.map((w) => (
                  <div key={w.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{w.measured_date}</span>
                      <span className="text-slate-500 ml-2">Recorded by: {w.recorded_by}</span>
                    </div>
                    <span className="font-black text-emerald-800 text-sm">{w.weight} kg</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Breeding Tab */}
        {activeTab === 'breeding' && (
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Breeding & Reproduction</h3>
            {summary.breeding.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No breeding records for this goat.</p>
            ) : (
              <div className="space-y-3">
                {summary.breeding.map((b) => (
                  <div key={b.id} className="p-4 bg-pink-50 rounded-xl border border-pink-200 text-xs">
                    <div className="flex justify-between font-bold text-pink-900 mb-1">
                      <span>Status: {b.status}</span>
                      <span>Kids: {b.kids}</span>
                    </div>
                    <p className="text-pink-800">Heat: {b.heat_date || 'N/A'} | Mating: {b.mating_date || 'N/A'}</p>
                    <p className="text-pink-800">Expected Delivery: {b.expected_delivery || 'N/A'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Sales Tab */}
        {activeTab === 'sales' && (
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Sale Transaction</h3>
            {!summary.sale ? (
              <p className="text-xs text-slate-500 italic">Goat has not been sold yet.</p>
            ) : (
              <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs space-y-2">
                <div className="flex justify-between font-bold text-emerald-950 text-sm">
                  <span>Buyer: {summary.sale.buyer}</span>
                  <span>Date: {summary.sale.sale_date}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-200 text-center">
                  <div>
                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Sale Price</span>
                    <span className="font-bold text-emerald-900 text-base">${parseFloat(summary.sale.sale_price).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Purchase Price</span>
                    <span className="font-bold text-slate-700 text-base">${parseFloat(summary.sale.purchase_price).toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">Net Profit</span>
                    <span className="font-black text-emerald-700 text-base">${parseFloat(summary.sale.profit).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GoatProfile;
