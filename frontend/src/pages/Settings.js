import React from 'react';
import { Settings as SettingsIcon, Database, ShieldCheck, Server, HelpCircle } from 'lucide-react';

const Settings = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900">System & Farm Settings</h1>
        <p className="text-slate-500 text-xs mt-1">Application architecture, security status, and database configuration.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card p-5 space-y-3">
          <div className="flex items-center space-x-3 text-emerald-800">
            <Server className="w-5 h-5" />
            <h3 className="font-bold text-sm text-slate-900">Application Overview</h3>
          </div>
          <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
            <p><strong>System Name:</strong> GoatTrack Smart Goat Farm Management</p>
            <p><strong>Version:</strong> 1.0.0 (MVP Release)</p>
            <p><strong>Stack:</strong> React.js + Node.js/Express.js + Dual SQLite/MySQL DB</p>
            <p><strong>Tagline:</strong> Every Goat, Every Movement, Every Record — Tracked in One System.</p>
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center space-x-3 text-blue-800">
            <Database className="w-5 h-5" />
            <h3 className="font-bold text-sm text-slate-900">Database Layer</h3>
          </div>
          <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
            <p><strong>Driver:</strong> SQLite Embedded (`goattrack.db`) with MySQL `schema.sql` compatibility</p>
            <p><strong>Total Tables:</strong> 11 Tables (users, goats, movements, health, vaccinations, feeding, weight, breeding, sales, expenses, notifications)</p>
            <p><strong>Integrity:</strong> Foreign keys enabled with cascading cleanups</p>
          </div>
        </div>

        <div className="card p-5 space-y-3 md:col-span-2">
          <div className="flex items-center space-x-3 text-purple-800">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="font-bold text-sm text-slate-900">Security & Access Control Layer</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700 pt-2 border-t border-slate-100">
            <div className="p-3 bg-slate-50 rounded-lg">
              <strong className="block text-slate-900 mb-0.5">Password Hashing</strong>
              <span>Stored using `bcryptjs` with salt rounds (10). Plain-text passwords never saved.</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <strong className="block text-slate-900 mb-0.5">JWT Auth Token</strong>
              <span>24-hour expiration token injected in API authorization header.</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <strong className="block text-slate-900 mb-0.5">Role Permissions</strong>
              <span>ADMIN, STAFF, VETERINARIAN RBAC middleware protection on all endpoints.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
