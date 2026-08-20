import React, { useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import GoatList from './pages/GoatList';
import AddGoat from './pages/AddGoat';
import GoatProfile from './pages/GoatProfile';
import DailyMovement from './pages/DailyMovement';
import MovementHistory from './pages/MovementHistory';
import OverdueGoats from './pages/OverdueGoats';
import Health from './pages/Health';
import Vaccination from './pages/Vaccination';
import Feeding from './pages/Feeding';
import Weight from './pages/Weight';
import Breeding from './pages/Breeding';
import Sales from './pages/Sales';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import UserManagement from './pages/UserManagement';
import Settings from './pages/Settings';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

function AppContent() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Authenticated Layout Wrapper */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/goats" element={<GoatList />} />
          <Route path="/goats/:id" element={<GoatProfile />} />

          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'STAFF']} />}>
            <Route path="/goats/add" element={<AddGoat />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/expenses" element={<Expenses />} />
          </Route>

          <Route path="/movement" element={<DailyMovement />} />
          <Route path="/movement/history" element={<MovementHistory />} />
          <Route path="/overdue" element={<OverdueGoats />} />
          <Route path="/health" element={<Health />} />
          <Route path="/vaccination" element={<Vaccination />} />
          <Route path="/feeding" element={<Feeding />} />
          <Route path="/weight" element={<Weight />} />
          <Route path="/breeding" element={<Breeding />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />

          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/users" element={<UserManagement />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
