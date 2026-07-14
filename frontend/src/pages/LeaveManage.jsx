import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  MapPin,
  Phone,
  AlertCircle,
  Check,
  X,
  FileText,
  Clock,
  ThumbsUp,
  ThumbsDown,
  CornerDownRight
} from 'lucide-react';

const LeaveManage = () => {
  const { token, user, profile } = useAuth();
  
  // Data list
  const [leaves, setLeaves] = useState([]);
  
  // Apply leave form
  const [formData, setFormData] = useState({
    reason: '',
    fromDate: '',
    toDate: '',
    destination: '',
    emergencyContact: ''
  });
  
  // Approval drawer/modal
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionType, setActionType] = useState(''); // 'approved' or 'rejected'

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const fetchLeaves = async () => {
    try {
      const res = await fetch('/api/leaves', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setLeaves(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setLoading(true);

    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormSuccess('Leave application logged successfully.');
        setFormData({
          reason: '',
          fromDate: '',
          toDate: '',
          destination: '',
          emergencyContact: ''
        });
        fetchLeaves();
      } else {
        setFormError(data.message || 'Error submitting leave request');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveLeave = async (e) => {
    e.preventDefault();
    if (!actionType) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/leaves/${selectedLeave?._doc?._id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: actionType, remarks })
      });
      const data = await res.json();
      if (data.success) {
        fetchLeaves();
        setSelectedLeave(null);
        setRemarks('');
        setActionType('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Split leaves lists for leaders/admins
  const pendingLeaves = leaves.filter(l => l?._doc?.status === 'pending');
  // console.log(pendingLeaves)
  const pastLeaves = leaves.filter(l => l?._doc?.status !== 'pending');

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leave Tracker</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Track and verify student resident out-of-hostel requests.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Student apply leave card */}
        {user.role === 'student' && (
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
            <div>
              <h2 className="text-base font-bold">Apply for Leave</h2>
              <p className="text-xs text-muted-foreground mt-1">Submit your request before departure.</p>
            </div>

            {formError && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-3 flex gap-2.5 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl p-3 flex gap-2.5 text-xs">
                <Check className="h-4.5 w-4.5 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleApplyLeave} className="space-y-4 text-left">
              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Leave Destination</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    name="destination"
                    required
                    value={formData.destination}
                    onChange={handleInputChange}
                    className="w-full bg-background border border-border pl-10 pr-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    placeholder="Home / City Name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">From Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="date"
                      name="fromDate"
                      required
                      value={formData.fromDate}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border pl-10 pr-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">To Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="date"
                      name="toDate"
                      required
                      value={formData.toDate}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border pl-10 pr-3 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Emergency Contact</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    name="emergencyContact"
                    required
                    value={formData.emergencyContact}
                    onChange={handleInputChange}
                    className="w-full bg-background border border-border pl-10 pr-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                    placeholder="Parents Mobile"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Detailed Reason</label>
                <textarea
                  name="reason"
                  required
                  rows={3}
                  value={formData.reason}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                  placeholder="State the purpose of leave request"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-primary-foreground py-2.5 rounded-xl font-medium text-xs hover:bg-primary/95 transition-all shadow-md shadow-primary/10 disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        )}

        {/* Leaves Lists */}
        <div className={`space-y-6 ${user.role === 'student' ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          {/* Admin / Leader Pending list */}
          {(user.role === 'admin' || user.role === 'leader') && pendingLeaves.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                Pending Leave Sign-offs
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingLeaves.map(leave => (
                  <div key={leave._id} className="border border-border rounded-xl p-4 flex flex-col justify-between hover:bg-muted/10 transition-all text-left text-xs space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="font-semibold text-sm">{leave.studentName}</div>
                        <div className="text-[10px] text-muted-foreground">Room {leave.roomNumber} • {leave.course}</div>
                      </div>
                      <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                        Pending
                      </span>
                    </div>

                    <div className="space-y-1.5 py-1.5 border-y border-border/50 text-muted-foreground">
                      <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Destination: <strong className="text-foreground">{leave?._doc?.destination}</strong></div>
                      <div className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Period: <strong className="text-foreground">{new Date(leave?._doc?.fromDate).toLocaleDateString()} - {new Date(leave?._doc?.toDate).toLocaleDateString()}</strong></div>
                      <div className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Emergency: <strong className="text-foreground">{leave?._doc?.emergencyContact}</strong></div>
                    </div>

                    <div className="text-[11px] leading-relaxed italic bg-muted/30 p-2 rounded-lg">
                      "{leave?._doc?.reason}"
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => { setSelectedLeave(leave); setActionType('approved'); }}
                        className="flex-1 bg-emerald-500 text-white font-medium py-1.5 rounded-lg hover:bg-emerald-600 transition-all flex items-center justify-center gap-1 shadow-sm shadow-emerald-500/10"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => { setSelectedLeave(leave); setActionType('rejected'); }}
                        className="flex-1 bg-destructive text-white font-medium py-1.5 rounded-lg hover:bg-destructive/90 transition-all flex items-center justify-center gap-1 shadow-sm shadow-rose-500/10"
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Leave History Tracker */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-border">
              <h2 className="text-base font-bold">Leave History Logs</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Logs of approved, rejected, and historical absences.</p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold text-xs uppercase tracking-wider">
                    {user.role !== 'student' && <th className="p-4 pl-6">Resident</th>}
                    <th className="p-4 pl-6">Destination</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Absence Period</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {leaves.length === 0 ? (
                    <tr>
                      <td colSpan={user.role === 'student' ? 4 : 5} className="p-12 text-center text-muted-foreground">
                        No leave requests registered in the portal
                      </td>
                    </tr>
                  ) : (
                    leaves.map(l => (
                      <tr key={l?._doc?._id} className="hover:bg-muted/10 transition-all">
                        {user.role !== 'student' && (
                          <td className="p-4 pl-6">
                            <div className="font-semibold">{l.studentName}</div>
                            <div className="text-[10px] text-muted-foreground">Room {l.roomNumber}</div>
                          </td>
                        )}
                        <td className="p-4 pl-6 font-semibold flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                          {l?._doc?.destination}
                        </td>
                        <td className="p-4 max-w-[200px] truncate" title={l?._doc?.reason}>
                          <div className="text-xs leading-normal">{l?._doc?.reason}</div>
                          {l.remarks && (
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1 leading-normal">
                              <CornerDownRight className="h-3 w-3 text-muted-foreground" />
                              Remarks: {l?._doc?.remarks}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-xs font-medium">
                          {new Date(l?._doc?.fromDate).toLocaleDateString()} - {new Date(l?._doc?.toDate).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            l?._doc?.status === 'approved'
                              ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                              : l?._doc?.status === 'pending'
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                              : 'bg-destructive/10 text-destructive border-destructive/20'
                          }`}>
                            {l?._doc?.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Approval Modal Drawer */}
      {selectedLeave && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setSelectedLeave(null)} />
          <form 
            onSubmit={handleResolveLeave}
            className="bg-card border border-border rounded-2xl w-full max-w-md z-50 p-6 shadow-2xl relative text-left"
          >
            <h3 className="font-bold text-base mb-2 capitalize">
              {actionType} Leave Request
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              Add approval/rejection remarks for student {selectedLeave.studentName}.
            </p>

            <textarea
              required
              rows={3}
              placeholder="Input validation remarks..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary mb-4"
            />

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setSelectedLeave(null)}
                className="px-4 py-2 border border-border rounded-xl text-xs font-semibold hover:bg-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`px-5 py-2 rounded-xl text-xs font-semibold text-white ${
                  actionType === 'approved' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-destructive hover:bg-destructive/95'
                }`}
              >
                {loading ? 'Saving...' : 'Confirm Action'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default LeaveManage;
