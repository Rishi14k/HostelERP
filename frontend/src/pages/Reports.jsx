import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Filter,
  Search,
  CheckCircle,
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';

const Reports = () => {
  const { token, user } = useAuth();
  
  // Roster types
  const [reportType, setReportType] = useState('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOption, setFilterOption] = useState('');
  
  // Data State
  const [previewData, setPreviewData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPreview = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      let url = '';
      
      if (reportType === 'students') {
        url = '/api/students';
      } else if (reportType === 'leaves') {
        url = '/api/leaves';
      } else if (reportType === 'expenses') {
        url = '/api/expenses';
      }

      const res = await fetch(url, { headers });
      const data = await res.json();
      if (data.success) {
        let items = data.data;

        // Apply local filtering
        if (searchQuery) {
          const s = searchQuery.toLowerCase();
          if (reportType === 'students') {
            items = items.filter(i => i.fullName.toLowerCase().includes(s) || i.village.toLowerCase().includes(s) || i.course.toLowerCase().includes(s));
          } else if (reportType === 'leaves') {
            items = items.filter(i => i.studentName.toLowerCase().includes(s) || i.destination.toLowerCase().includes(s));
          } else if (reportType === 'expenses') {
            items = items.filter(i => i.category.toLowerCase().includes(s) || i.description.toLowerCase().includes(s));
          }
        }

        if (filterOption) {
          const f = filterOption.toLowerCase();
          if (reportType === 'students') {
            items = items.filter(i => i.status.toLowerCase() === f || i.village.toLowerCase() === f);
          } else if (reportType === 'leaves') {
            items = items.filter(i => i.status.toLowerCase() === f);
          } else if (reportType === 'expenses') {
            items = items.filter(i => i.category.toLowerCase() === f);
          }
        }

        setPreviewData(items);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreview();
  }, [reportType, searchQuery, filterOption, token]);

  const handleExportCSV = () => {
    fetch(`/api/reports/export/${reportType}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    })
    .catch(err => console.error('Export download failed', err));
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header (Hidden in PDF print) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports Generation Center</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Filter, audit, and export residency databases.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 border border-border hover:bg-secondary px-4 py-2.5 rounded-xl text-xs font-semibold"
          >
            <Download className="h-4 w-4" />
            Download Excel CSV
          </button>
          <button
            onClick={handlePrintPDF}
            className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground hover:bg-primary/95 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Print PDF Report
          </button>
        </div>
      </div>

      {/* Roster Controls (Hidden in PDF print) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-card border border-border rounded-2xl p-4 no-print text-left">
        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">Database Scope</label>
          <select
            value={reportType}
            onChange={(e) => { setReportType(e.target.value); setFilterOption(''); }}
            className="w-full bg-background border border-border px-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="students">Student Roster directory</option>
            <option value="leaves">Leave absentees ledger</option>
            <option value="expenses">Expense accounting records</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">Query Filter Search</label>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-xs bg-background border border-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">Status / Category Filter</label>
          <select
            value={filterOption}
            onChange={(e) => setFilterOption(e.target.value)}
            className="w-full bg-background border border-border px-3 py-2 text-xs rounded-xl focus:outline-none"
          >
            <option value="">All Types</option>
            {reportType === 'students' && (
              <>
                <option value="active">Active Residents</option>
                <option value="suspended">Suspended Residents</option>
                <option value="graduated">Graduated Residents</option>
              </>
            )}
            {reportType === 'leaves' && (
              <>
                <option value="approved">Approved Leaves</option>
                <option value="pending">Pending Leaves</option>
                <option value="rejected">Rejected Leaves</option>
              </>
            )}
            {reportType === 'expenses' && (
              <>
                <option value="food">Mess Food</option>
                <option value="electricity">Utility Electricity</option>
                <option value="maintenance">Maintenance</option>
                <option value="gas">Mess Gas</option>
              </>
            )}
          </select>
        </div>
      </div>

      {/* Printed Summary Header (Only visible in PDF prints) */}
      <div className="hidden print-only text-left border-b-2 border-zinc-800 pb-4 mb-6">
        <h1 className="text-2xl font-bold uppercase tracking-tight">Hostel ERP Database Report</h1>
        <div className="flex justify-between items-center text-xs text-zinc-500 mt-2 font-mono">
          <span>SCOPE: {reportType.toUpperCase()} REPORT</span>
          <span>DATE RUN: {new Date().toLocaleString()}</span>
        </div>
      </div>

      {/* Table Preview */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm print-card text-left">
        <div className="p-5 border-b border-border no-print">
          <h2 className="text-base font-bold">Roster Preview</h2>
          <p className="text-xs text-muted-foreground">Preview grid of data records to export.</p>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            {reportType === 'students' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold uppercase tracking-wider">
                    <th className="p-3 pl-6">Name</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Room</th>
                    <th className="p-3">Village</th>
                    <th className="p-3">Mobile</th>
                    <th className="p-3">License?</th>
                    <th className="p-3 pr-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {previewData.length === 0 ? (
                    <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No students match selection.</td></tr>
                  ) : (
                    previewData.map(s => (
                      <tr key={s?._doc?._id} className="hover:bg-muted/5">
                        <td className="p-3 pl-6 font-semibold">{s?._doc?.fullName}</td>
                        <td className="p-3">{s?._doc?.course}</td>
                        <td className="p-3 font-mono font-medium">{s?._doc?.roomNumber}</td>
                        <td className="p-3">{s?._doc?.village}</td>
                        <td className="p-3 font-mono">{s?._doc?.mobileNumber}</td>
                        <td className="p-3">{s?._doc?.drivingLicense ? 'Yes' : 'No'}</td>
                        <td className="p-3 pr-6 font-semibold uppercase text-[10px]">{s?._doc?.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {reportType === 'leaves' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold uppercase tracking-wider">
                    <th className="p-3 pl-6">Resident</th>
                    <th className="p-3">Destination</th>
                    <th className="p-3">Reason</th>
                    <th className="p-3">Period</th>
                    <th className="p-3 pr-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {previewData.length === 0 ? (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No leave records match selection.</td></tr>
                  ) : (
                    previewData.map(l => (
                      <tr key={l?._doc?._id} className="hover:bg-muted/5">
                        <td className="p-3 pl-6">
                          <div className="font-semibold">{l.studentName}</div>
                          <div className="text-[10px] text-muted-foreground">Room {l.roomNumber}</div>
                        </td>
                        <td className="p-3 font-semibold">{l?._doc?.destination}</td>
                        <td className="p-3 truncate max-w-[150px]">{l?._doc?.reason}</td>
                        <td className="p-3 font-mono">{new Date(l?._doc?.fromDate).toLocaleDateString()} - {new Date(l?._doc?.toDate).toLocaleDateString()}</td>
                        <td className="p-3 pr-6 font-semibold uppercase text-[10px]">{l?._doc?.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {reportType === 'expenses' && (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold uppercase tracking-wider">
                    <th className="p-3 pl-6">Date</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Description</th>
                    <th className="p-3 pr-6">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {previewData.length === 0 ? (
                    <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No transactions match selection.</td></tr>
                  ) : (
                    previewData.map(e => (
                      <tr key={e?._doc?._id} className="hover:bg-muted/5">
                        <td className="p-3 pl-6 font-mono font-medium">{new Date(e?._doc?.date).toLocaleDateString()}</td>
                        <td className="p-3 capitalize font-semibold">{e?._doc?.category}</td>
                        <td className="p-3">{e?._doc?.description}</td>
                        <td className="p-3 pr-6 font-mono font-bold text-rose-500">-${e?._doc?.amount}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
