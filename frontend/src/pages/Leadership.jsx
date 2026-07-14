import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Users, Phone, Calendar, Plus, X, AlertCircle } from 'lucide-react';

const Leadership = () => {
  const { token, user } = useAuth();
  
  // Lists
  const [trustMembers, setTrustMembers] = useState([]);
  const [leaders, setLeaders] = useState([]);
  
  // Modals
  const [showTrustModal, setShowTrustModal] = useState(false);
  const [showLeaderModal, setShowLeaderModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Form states
  const [trustForm, setTrustForm] = useState({
    name: '',
    position: '',
    contactNumber: '',
    joiningDate: ''
  });

  const [leaderForm, setLeaderForm] = useState({
    name: '',
    role: '',
    contactNumber: '',
    duration: ''
  });

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const trustRes = await fetch('/api/trust-members', { headers });
      const trustData = await trustRes.json();
      if (trustData.success) setTrustMembers(trustData.data);

      const leaderRes = await fetch('/api/leaders', { headers });
      const leaderData = await leaderRes.json();
      if (leaderData.success) setLeaders(leaderData.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleTrustSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    try {
      const res = await fetch('/api/trust-members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(trustForm)
      });
      const data = await res.json();
      if (data.success) {
        setTrustForm({ name: '', position: '', contactNumber: '', joiningDate: '' });
        setShowTrustModal(false);
        fetchData();
      } else {
        setFormError(data.message || 'Error adding trust member');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaderSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    try {
      const res = await fetch('/api/leaders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(leaderForm)
      });
      const data = await res.json();
      if (data.success) {
        setLeaderForm({ name: '', role: '', contactNumber: '', duration: '' });
        setShowLeaderModal(false);
        fetchData();
      } else {
        setFormError(data.message || 'Error adding leader profile');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trust & Leadership Directory</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Directory list of Governing Board members and Student Committee Prefects.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
        {/* Section 1: Trust Board */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Governing Trust Board
            </h2>
            {user.role === 'admin' && (
              <button
                onClick={() => { setFormError(''); setShowTrustModal(true); }}
                className="inline-flex items-center gap-1.5 border border-border hover:bg-secondary px-3 py-1.5 rounded-lg text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Member
              </button>
            )}
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm divide-y divide-border">
            {trustMembers.length === 0 ? (
              <div className="p-12 text-center text-xs text-muted-foreground">
                No trust members registered
              </div>
            ) : (
              trustMembers.map(m => (
                <div key={m._id} className="p-4 flex justify-between items-center hover:bg-muted/10 transition-all text-xs">
                  <div>
                    <h4 className="font-bold text-sm text-foreground">{m.name}</h4>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">{m.position}</span>
                  </div>
                  <div className="space-y-1 text-right text-[11px] text-muted-foreground">
                    <div className="flex items-center gap-1 justify-end"><Phone className="h-3 w-3" /> {m.contactNumber}</div>
                    <div className="flex items-center gap-1 justify-end"><Calendar className="h-3 w-3" /> Joined: {new Date(m.joiningDate).toLocaleDateString()}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section 2: Student Committee */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Users className="h-5 w-5 text-emerald-500" />
              Student Committee Leaders
            </h2>
            {user.role === 'admin' && (
              <button
                onClick={() => { setFormError(''); setShowLeaderModal(true); }}
                className="inline-flex items-center gap-1.5 border border-border hover:bg-secondary px-3 py-1.5 rounded-lg text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Leader
              </button>
            )}
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm divide-y divide-border">
            {leaders.length === 0 ? (
              <div className="p-12 text-center text-xs text-muted-foreground">
                No student leaders appointed
              </div>
            ) : (
              leaders.map(l => (
                <div key={l._id} className="p-4 flex justify-between items-center hover:bg-muted/10 transition-all text-xs">
                  <div>
                    <h4 className="font-bold text-sm text-foreground">{l.name}</h4>
                    <span className="text-[10px] text-emerald-500 uppercase font-semibold tracking-wider">{l.role}</span>
                  </div>
                  <div className="space-y-1 text-right text-[11px] text-muted-foreground">
                    <div className="flex items-center gap-1 justify-end"><Phone className="h-3 w-3" /> {l.contactNumber}</div>
                    <div className="flex items-center gap-1 justify-end"><Calendar className="h-3 w-3" /> Tenure: {l.duration}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Trust Member Modal */}
      {showTrustModal && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setShowTrustModal(false)} />
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm z-50 p-6 shadow-2xl relative text-left">
            <h3 className="font-bold text-base mb-2">Add Trust Member</h3>
            <p className="text-xs text-muted-foreground mb-4">Register a governing board member.</p>

            {formError && (
              <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-3 flex gap-2.5 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleTrustSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  value={trustForm.name}
                  onChange={(e) => setTrustForm({ ...trustForm, name: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="e.g. Dr. Rajesh Verma"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Board Position</label>
                <input
                  type="text"
                  required
                  value={trustForm.position}
                  onChange={(e) => setTrustForm({ ...trustForm, position: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="e.g. Vice President"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Contact Phone</label>
                <input
                  type="text"
                  required
                  value={trustForm.contactNumber}
                  onChange={(e) => setTrustForm({ ...trustForm, contactNumber: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="e.g. 9876543210"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Joining Date</label>
                <input
                  type="date"
                  required
                  value={trustForm.joiningDate}
                  onChange={(e) => setTrustForm({ ...trustForm, joiningDate: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-xs rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowTrustModal(false)}
                  className="px-4 py-2 border border-border rounded-xl text-xs font-semibold hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:bg-primary/95"
                >
                  {loading ? 'Saving...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Student Leader Modal */}
      {showLeaderModal && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setShowLeaderModal(false)} />
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm z-50 p-6 shadow-2xl relative text-left">
            <h3 className="font-bold text-base mb-2">Add Student Leader</h3>
            <p className="text-xs text-muted-foreground mb-4">Register student committee appointments.</p>

            {formError && (
              <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-3 flex gap-2.5 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleLeaderSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Student Name</label>
                <input
                  type="text"
                  required
                  value={leaderForm.name}
                  onChange={(e) => setLeaderForm({ ...leaderForm, name: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="e.g. Vikram Aditya"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Committee Role</label>
                <input
                  type="text"
                  required
                  value={leaderForm.role}
                  onChange={(e) => setLeaderForm({ ...leaderForm, role: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="e.g. Mess Prefect / Sports Head"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Contact Phone</label>
                <input
                  type="text"
                  required
                  value={leaderForm.contactNumber}
                  onChange={(e) => setLeaderForm({ ...leaderForm, contactNumber: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="e.g. 9876543210"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Tenure Duration</label>
                <input
                  type="text"
                  required
                  value={leaderForm.duration}
                  onChange={(e) => setLeaderForm({ ...leaderForm, duration: e.target.value })}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="e.g. July 2025 - Present"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowLeaderModal(false)}
                  className="px-4 py-2 border border-border rounded-xl text-xs font-semibold hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:bg-primary/95"
                >
                  {loading ? 'Appointing...' : 'Appoint Leader'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leadership;
