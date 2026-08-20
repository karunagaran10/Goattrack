import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FileSpreadsheet, Download, Printer, Calendar, RefreshCw } from 'lucide-react';

const Reports = () => {
  const [reportType, setReportType] = useState('daily');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [month, setMonth] = useState(new Date().toISOString().substring(0, 7));
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setLoading(true);
      if (reportType === 'daily') {
        const res = await api.get('/reports/daily', { params: { date } });
        if (res.data.success) setReportData(res.data);
      } else if (reportType === 'monthly') {
        const res = await api.get('/reports/monthly', { params: { month } });
        if (res.data.success) setReportData(res.data);
      }
    } catch (err) {
      console.error('Failed to generate report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, date, month]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!reportData) return;
    let csvContent = "data:text/csv;charset=utf-8,";

    if (reportType === 'daily') {
      csvContent += "Type,Goat ID,Name,OUT Date/Time,IN Date/Time,Location/Details\n";
      (reportData.outMovements || []).forEach((m) => {
        csvContent += `OUT,${m.tag_id},${m.goat_name},${m.out_date} ${m.out_time},,${m.location}\n`;
      });
      (reportData.inMovements || []).forEach((m) => {
        csvContent += `IN,${m.tag_id},${m.goat_name},,${m.in_date} ${m.in_time},${m.condition_on_return}\n`;
      });
    } else {
      csvContent += "Category,Date,Title/Buyer,Amount,Profit\n";
      (reportData.sales || []).forEach((s) => {
        csvContent += `Sale,${s.sale_date},${s.buyer},${s.sale_price},${s.profit}\n`;
      });
      (reportData.expenses || []).forEach((e) => {
        csvContent += `Expense,${e.expense_date},${e.category},${e.amount},0\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `GoatTrack_${reportType}_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Farm Management Reports</h1>
          <p className="text-slate-500 text-xs mt-1">Generate movement logs, monthly summaries, and financial reports.</p>
        </div>
        <div className="flex items-center space-x-3 print:hidden">
          <button onClick={handlePrint} className="btn-secondary">
            <Printer className="w-4 h-4 mr-1.5" />
            <span>Print Report</span>
          </button>
          <button onClick={handleExportCSV} className="btn-primary">
            <Download className="w-4 h-4 mr-1.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        <div>
          <label className="form-label">Report Type</label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="form-input font-bold"
          >
            <option value="daily">Daily Movement & Health Report</option>
            <option value="monthly">Monthly Financial & Activity Summary</option>
          </select>
        </div>

        {reportType === 'daily' ? (
          <div>
            <label className="form-label">Select Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="form-input font-bold"
            />
          </div>
        ) : (
          <div>
            <label className="form-label">Select Month (YYYY-MM)</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="form-input font-bold"
            />
          </div>
        )}

        <div className="flex items-end">
          <button onClick={fetchReport} className="btn-secondary w-full">
            <RefreshCw className="w-4 h-4 mr-1.5" />
            <span>Refresh Report</span>
          </button>
        </div>
      </div>

      {/* Report Document Content */}
      <div className="card p-8 bg-white border border-slate-200 space-y-6">
        <div className="flex justify-between items-center border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-black text-emerald-950">GoatTrack — Farm Report</h2>
            <p className="text-xs text-slate-500 font-bold uppercase mt-0.5">
              {reportType === 'daily' ? `Daily Operations Report (${date})` : `Monthly Performance Summary (${month})`}
            </p>
          </div>
          <div className="text-right text-xs text-slate-400">
            Generated: {new Date().toLocaleString()}
          </div>
        </div>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : !reportData ? (
          <p className="text-slate-500 text-xs">No data available for this report filter.</p>
        ) : reportType === 'daily' ? (
          <div className="space-y-6">
            {/* Daily OUT Movements */}
            <div>
              <h3 className="text-sm font-bold uppercase text-slate-800 tracking-wider mb-2">OUT Movements ({reportData.outMovements?.length || 0})</h3>
              <table className="w-full text-left text-xs border border-slate-200">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-2">Goat</th>
                    <th className="p-2">OUT Time</th>
                    <th className="p-2">Location</th>
                    <th className="p-2">Taken By</th>
                  </tr>
                </thead>
                <tbody>
                  {(reportData.outMovements || []).map((m) => (
                    <tr key={m.id} className="border-b border-slate-100">
                      <td className="p-2 font-bold">{m.tag_id} — {m.goat_name}</td>
                      <td className="p-2">{m.out_time}</td>
                      <td className="p-2">{m.location}</td>
                      <td className="p-2">{m.taken_by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Daily IN Movements */}
            <div>
              <h3 className="text-sm font-bold uppercase text-slate-800 tracking-wider mb-2">IN Movements ({reportData.inMovements?.length || 0})</h3>
              <table className="w-full text-left text-xs border border-slate-200">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-2">Goat</th>
                    <th className="p-2">IN Time</th>
                    <th className="p-2">Condition</th>
                    <th className="p-2">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {(reportData.inMovements || []).map((m) => (
                    <tr key={m.id} className="border-b border-slate-100">
                      <td className="p-2 font-bold">{m.tag_id} — {m.goat_name}</td>
                      <td className="p-2">{m.in_time}</td>
                      <td className="p-2">{m.condition_on_return || 'Normal'}</td>
                      <td className="p-2 font-bold">{Math.floor((m.duration_minutes || 0) / 60)}h {(m.duration_minutes || 0) % 60}m</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Financial Summary */}
            <div className="grid grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Sales</span>
                <span className="text-lg font-black text-slate-900">${reportData.financials?.totalSales.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Profit</span>
                <span className="text-lg font-black text-emerald-700">${reportData.financials?.totalProfit.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Expenses</span>
                <span className="text-lg font-black text-rose-700">${reportData.financials?.totalExpenses.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Net Result</span>
                <span className="text-lg font-black text-indigo-700">${reportData.financials?.netProfit.toFixed(2)}</span>
              </div>
            </div>

            {/* Sales Table */}
            <div>
              <h3 className="text-sm font-bold uppercase text-slate-800 tracking-wider mb-2">Sales Breakdown</h3>
              <table className="w-full text-left text-xs border border-slate-200">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-2">Date</th>
                    <th className="p-2">Goat</th>
                    <th className="p-2">Buyer</th>
                    <th className="p-2">Price</th>
                    <th className="p-2">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {(reportData.sales || []).map((s) => (
                    <tr key={s.id} className="border-b border-slate-100">
                      <td className="p-2">{s.sale_date}</td>
                      <td className="p-2 font-bold">{s.tag_id} — {s.goat_name}</td>
                      <td className="p-2">{s.buyer}</td>
                      <td className="p-2 font-bold">${parseFloat(s.sale_price).toFixed(2)}</td>
                      <td className="p-2 font-black text-emerald-700">${parseFloat(s.profit).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
