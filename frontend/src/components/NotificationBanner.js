import React from 'react';
import { AlertTriangle, Bell, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const NotificationBanner = ({ overdueCount, vaccinationCount }) => {
  if (!overdueCount && !vaccinationCount) return null;

  return (
    <div className="space-y-3 mb-6">
      {overdueCount > 0 && (
        <div className="bg-rose-50 border-l-4 border-rose-600 p-4 rounded-r-xl shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-600 text-white rounded-lg animate-pulse">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-900">OVERDUE MOVEMENT ALERT</h4>
              <p className="text-xs text-rose-700 font-medium">
                {overdueCount} goat{overdueCount > 1 ? 's are' : ' is'} currently past expected return time. Immediate action required.
              </p>
            </div>
          </div>
          <Link
            to="/overdue"
            className="inline-flex items-center text-xs font-bold text-rose-800 hover:text-rose-950 bg-rose-100 hover:bg-rose-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <span>View Overdue</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>
      )}

      {vaccinationCount > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-sm flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500 text-white rounded-lg">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">UPCOMING VACCINATIONS</h4>
              <p className="text-xs text-amber-800 font-medium">
                {vaccinationCount} vaccination{vaccinationCount > 1 ? 's are' : ' is'} scheduled within the next 30 days.
              </p>
            </div>
          </div>
          <Link
            to="/vaccination"
            className="inline-flex items-center text-xs font-bold text-amber-800 hover:text-amber-950 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            <span>View Schedule</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBanner;
