import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, Filter, Plus, Eye, Edit2, Trash2, Tag, Calendar } from 'lucide-react';

const GoatList = () => {
  const [goats, setGoats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState('');
  const [status, setStatus] = useState('');

  const fetchGoats = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (breed) params.breed = breed;
      if (gender) params.gender = gender;
      if (status) params.status = status;

      const res = await api.get('/goats', { params });
      if (res.data.success) {
        setGoats(res.data.goats);
      }
    } catch (err) {
      console.error('Failed to fetch goats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoats();
  }, [search, breed, gender, status]);

  const handleDeactivate = async (id, tagId) => {
    if (window.confirm(`Are you sure you want to deactivate goat ${tagId}?`)) {
      try {
        await api.delete(`/goats/${id}`);
        fetchGoats();
      } catch (err) {
        alert(err.response?.data?.message || 'Deactivation failed.');
      }
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'Active':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Sold':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Missing':
        return 'bg-rose-100 text-rose-800 border-rose-300';
      case 'Deceased':
        return 'bg-slate-100 text-slate-800 border-slate-300';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Goat Flock Registry</h1>
          <p className="text-slate-500 text-xs mt-1">Manage profiles, track weights, status, and individual records.</p>
        </div>
        <Link to="/goats/add" className="btn-primary">
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Register New Goat</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search Tag ID, Name, Color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input pl-9"
          />
        </div>

        <select value={breed} onChange={(e) => setBreed(e.target.value)} className="form-input">
          <option value="">All Breeds</option>
          <option value="Boer">Boer</option>
          <option value="Jamnapari">Jamnapari</option>
          <option value="Kalahari Red">Kalahari Red</option>
          <option value="Saanen">Saanen</option>
          <option value="Black Bengal">Black Bengal</option>
          <option value="Nubian">Nubian</option>
          <option value="Alpine">Alpine</option>
        </select>

        <select value={gender} onChange={(e) => setGender(e.target.value)} className="form-input">
          <option value="">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)} className="form-input">
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Sold">Sold</option>
          <option value="Missing">Missing</option>
          <option value="Deceased">Deceased</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Goat Cards Grid */}
      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : goats.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-500 text-sm font-medium mb-3">No goats match the filter criteria.</p>
          <Link to="/goats/add" className="btn-primary">Register First Goat</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goats.map((goat) => (
            <div key={goat.id} className="card hover:shadow-md transition-shadow flex flex-col justify-between">
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center space-x-3">
                    <img
                      src={goat.photo || 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=150'}
                      alt={goat.name}
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-xs"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?w=150'; }}
                    />
                    <div>
                      <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[11px] font-black rounded-md">
                        {goat.goat_id}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 leading-tight mt-0.5">{goat.name}</h3>
                      <p className="text-xs text-slate-500">{goat.breed} • {goat.gender}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-full border ${getStatusBadge(goat.status)}`}>
                    {goat.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-3">
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">Weight</span>
                    <span className="font-bold text-slate-800">{goat.weight} kg</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">Color</span>
                    <span className="font-bold text-slate-800">{goat.color || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">DOB</span>
                    <span className="font-bold text-slate-800">{goat.dob || 'Unknown'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">Purchase</span>
                    <span className="font-bold text-slate-800">${parseFloat(goat.purchase_price || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to={`/goats/${goat.id}`}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-900 inline-flex items-center"
                >
                  <Eye className="w-3.5 h-3.5 mr-1" />
                  <span>View Profile</span>
                </Link>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleDeactivate(goat.id, goat.goat_id)}
                    title="Deactivate Goat"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GoatList;
