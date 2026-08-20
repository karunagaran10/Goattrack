import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard,
  Kanban,
  ArrowRightLeft,
  AlertOctagon,
  Stethoscope,
  Syringe,
  Wheat,
  Scale,
  Heart,
  DollarSign,
  Receipt,
  FileSpreadsheet,
  Users,
  Settings as SettingsIcon,
  LogOut,
  PlusCircle
} from 'lucide-react';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { user, logout, isAdmin } = useContext(AuthContext);

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Goats', path: '/goats', icon: Kanban },
    { label: 'Register Goat', path: '/goats/add', icon: PlusCircle, roles: ['ADMIN', 'STAFF'] },
    { label: 'Daily Movement', path: '/movement', icon: ArrowRightLeft },
    { label: 'Movement History', path: '/movement/history', icon: ArrowRightLeft },
    { label: 'Overdue Goats', path: '/overdue', icon: AlertOctagon, alert: true },
    { label: 'Health', path: '/health', icon: Stethoscope },
    { label: 'Vaccination', path: '/vaccination', icon: Syringe },
    { label: 'Feeding', path: '/feeding', icon: Wheat },
    { label: 'Weight Growth', path: '/weight', icon: Scale },
    { label: 'Breeding', path: '/breeding', icon: Heart },
    { label: 'Sales', path: '/sales', icon: DollarSign, roles: ['ADMIN', 'STAFF'] },
    { label: 'Expenses', path: '/expenses', icon: Receipt, roles: ['ADMIN', 'STAFF'] },
    { label: 'Reports', path: '/reports', icon: FileSpreadsheet },
    { label: 'User Management', path: '/users', icon: Users, roles: ['ADMIN'] },
    { label: 'Settings', path: '/settings', icon: SettingsIcon }
  ];

  const filteredItems = navItems.filter((item) => {
    if (!item.roles) return true;
    return user && item.roles.includes(user.role);
  });

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-slate-900 text-slate-300 z-50 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
      >
        <div className="p-4 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-xl shadow-lg">
            GT
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">GoatTrack</h2>
            <span className="text-[10px] text-emerald-400 font-semibold tracking-wide uppercase">Farm Operations System</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm font-bold'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`
                }
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.alert && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-950/40 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
