import React, { useState, useEffect } from 'react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import NotificationBanner from '../components/NotificationBanner';
import { Link } from 'react-router-dom';
import {
  Kanban,
  ArrowDownLeft,
  ArrowUpRight,
  AlertOctagon,
  Stethoscope,
  Syringe,
  DollarSign,
  Receipt,
  PlusCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/summary');
      if (res.data.success) {
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
      setError('Failed to fetch dashboard summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-6 text-center text-rose-600 font-semibold bg-rose-50 rounded-xl">
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-emerald-900 text-white p-6 rounded-2xl shadow-md">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Farm Operations Dashboard</h1>
          <p className="text-emerald-200 text-xs mt-1">Real-time status tracking for goat population, movement & health.</p>
        </div>
        <div className="flex items-center space-x-3">
          <Link to="/movement" className="btn-primary bg-emerald-600 hover:bg-emerald-500 border border-emerald-400">
            <ArrowUpRight className="w-4 h-4 mr-1.5" />
            <span>Record Movement</span>
          </Link>
          <Link to="/goats/add" className="btn-secondary bg-white text-emerald-950 hover:bg-slate-100 font-bold">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Register Goat</span>
          </Link>
        </div>
      </div>

      {/* Notifications / Alerts */}
      <NotificationBanner
        overdueCount={summary.overdueGoats}
        vaccinationCount={summary.upcomingVaccinations}
      />

      {/* Top 8 KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Goats"
          value={summary.totalGoats}
          icon={Kanban}
          color="emerald"
          subtext={`${summary.activeGoats} Active on farm`}
        />
        <StatCard
          title="Inside Farm (IN)"
          value={summary.inGoats}
          icon={ArrowDownLeft}
          color="blue"
          subtext="Currently in pens"
        />
        <StatCard
          title="Outside Farm (OUT)"
          value={summary.outGoats}
          icon={ArrowUpRight}
          color="amber"
          subtext="Out for grazing/vet"
        />
        <StatCard
          title="Overdue Goats"
          value={summary.overdueGoats}
          icon={AlertOctagon}
          color={summary.overdueGoats > 0 ? 'rose' : 'emerald'}
          subtext={summary.overdueGoats > 0 ? 'Exceeding return time!' : 'All clear'}
        />
        <StatCard
          title="Health Alerts"
          value={summary.healthAlerts}
          icon={Stethoscope}
          color={summary.healthAlerts > 0 ? 'rose' : 'emerald'}
          subtext="Sick / Under Observation"
        />
        <StatCard
          title="Vaccination Due"
          value={summary.upcomingVaccinations}
          icon={Syringe}
          color="purple"
          subtext="Due in 30 days"
        />
        <StatCard
          title="Total Sales"
          value={`$${parseFloat(summary.totalSales).toFixed(2)}`}
          icon={DollarSign}
          color="emerald"
          subtext={`Profit: $${parseFloat(summary.totalProfit).toFixed(2)}`}
        />
        <StatCard
          title="Net Profit"
          value={`$${parseFloat(summary.netProfit).toFixed(2)}`}
          icon={Receipt}
          color={summary.netProfit >= 0 ? 'indigo' : 'rose'}
          subtext={`Expenses: $${parseFloat(summary.totalExpenses).toFixed(2)}`}
        />
      </div>

      {/* Breed & Gender Charts + Recent Movements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Breed Distribution Card */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Breed Distribution</h3>
          <div className="space-y-3">
            {summary.breedDistribution.map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-700">{item.breed}</span>
                  <span className="text-slate-500">{item.count} goats</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (item.count / (summary.totalGoats || 1)) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gender Distribution Card */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Gender Ratio</h3>
          <div className="space-y-4">
            {summary.genderDistribution.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <span className="text-xs font-bold text-slate-800">{item.gender} Goats</span>
                <span className={`px-2.5 py-1 text-xs font-black rounded-full ${item.gender === 'Female' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}`}>
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Recent Movements Log */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Recent Activity</h3>
            <Link to="/movement/history" className="text-xs font-bold text-emerald-700 hover:underline flex items-center">
              <span>View All</span>
              <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
          </div>
          <div className="space-y-3">
            {summary.recentMovements.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No movement recorded yet.</p>
            ) : (
              summary.recentMovements.map((mov) => (
                <div key={mov.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{mov.tag_id} — {mov.goat_name}</div>
                    <div className="text-[11px] text-slate-500">{mov.purpose} @ {mov.location}</div>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-black rounded-md uppercase ${mov.status === 'OUT' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {mov.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
