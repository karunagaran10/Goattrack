import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';

const AddGoat = () => {
  const [formData, setFormData] = useState({
    goat_id: '',
    name: '',
    breed: 'Boer',
    gender: 'Male',
    dob: '',
    color: '',
    weight: '',
    status: 'Active',
    photo: '',
    purchase_price: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/goats', formData);
      if (res.data.success) {
        navigate('/goats');
      } else {
        setError(res.data.message || 'Goat registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Server error while registering goat.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-3">
        <Link to="/goats" className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-slate-900">Register New Goat</h1>
          <p className="text-slate-500 text-xs mt-0.5">Add an individual goat tag record to the farm database.</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border-l-4 border-rose-600 rounded-r-xl flex items-center space-x-3 text-rose-700 text-xs font-semibold">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">Goat Tag / ID * (Unique)</label>
              <input
                type="text"
                name="goat_id"
                required
                placeholder="e.g. G006"
                value={formData.goat_id}
                onChange={handleChange}
                className="form-input font-mono font-bold text-emerald-800"
              />
            </div>

            <div>
              <label className="form-label">Goat Name *</label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Billy"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Breed *</label>
              <select name="breed" value={formData.breed} onChange={handleChange} className="form-input">
                <option value="Boer">Boer</option>
                <option value="Jamnapari">Jamnapari</option>
                <option value="Kalahari Red">Kalahari Red</option>
                <option value="Saanen">Saanen</option>
                <option value="Black Bengal">Black Bengal</option>
                <option value="Nubian">Nubian</option>
                <option value="Alpine">Alpine</option>
              </select>
            </div>

            <div>
              <label className="form-label">Gender *</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="form-input">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

            <div>
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Color / Markings</label>
              <input
                type="text"
                name="color"
                placeholder="e.g. Brown & White"
                value={formData.color}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Initial Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                name="weight"
                placeholder="35.5"
                value={formData.weight}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Purchase Price ($)</label>
              <input
                type="number"
                step="0.01"
                name="purchase_price"
                placeholder="250.00"
                value={formData.purchase_price}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Photo URL</label>
              <input
                type="url"
                name="photo"
                placeholder="https://example.com/goat.jpg"
                value={formData.photo}
                onChange={handleChange}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Initial Status</label>
              <select name="status" value={formData.status} onChange={handleChange} className="form-input">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
            <Link to="/goats" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={loading} className="btn-primary">
              <Save className="w-4 h-4 mr-1.5" />
              <span>{loading ? 'Saving...' : 'Save Goat Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddGoat;
