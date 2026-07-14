import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Megaphone,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  X,
  User,
  AlertCircle,
  FileText,
  Pin
} from 'lucide-react';

const Announcements = () => {
  const { token, user } = useAuth();
  
  // Data list
  const [announcements, setAnnouncements] = useState([]);
  
  // Modal / Drawer state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAnn, setSelectedAnn] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general'
  });
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch('/api/announcements', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setAnnouncements(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormData({ title: '', description: '', category: 'general' });
        setShowAddModal(false);
        fetchAnnouncements();
      } else {
        setFormError(data.message || 'Error posting circular');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Are you sure you want to delete this circular post?')) return;
    try {
      const res = await fetch(`/api/announcements/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchAnnouncements();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const categoryBadges = {
    general: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
    academic: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    event: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    maintenance: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Circular Board</h1>
          <p className="text-sm text-muted-foreground mt-0.5">View and publish announcements, notices, and updates.</p>
        </div>
        {(user.role === 'admin' || user.role === 'leader') && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm hover:bg-primary/95 transition-all"
          >
            <Plus className="h-4 w-4" />
            Post Circular
          </button>
        )}
      </div>

      {/* Announcements Feed grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
        {announcements.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-12 text-center col-span-2 text-muted-foreground text-sm">
            No circulars have been published on the bulletin board.
          </div>
        ) : (
          announcements.map(ann => (
            <div 
              key={ann?._doc?._id} 
              className="bg-card border border-border rounded-2xl p-6 hover:shadow-md transition-all flex flex-col justify-between relative cursor-pointer"
              onClick={() => { setSelectedAnn(ann); setShowViewModal(true); }}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${categoryBadges[ann?._doc?.category] || ''}`}>
                    {ann?._doc?.category}
                  </span>
                  
                  {/* Delete button (Admin/Leader only) */}
                  {(user.role === 'admin' || user.role === 'leader') && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteAnnouncement(ann?._doc?._id); }}
                      className="h-7 w-7 rounded-lg border border-border hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-all"
                      title="Delete Announcement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <h3 className="font-bold text-base text-foreground leading-normal hover:text-primary transition-all">
                  {ann?._doc?.title}
                </h3>
                
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-4">
                  {ann?._doc?.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5 min-w-0">
                  <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">
                    Authored by: {ann?.creatorEmail} ({ann?.creatorRole})
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5 shrink-0 ml-3">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{new Date(ann?._doc?.createdDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Circular Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setShowAddModal(false)} />
          <div className="bg-card border border-border rounded-2xl w-full max-w-md z-50 p-6 shadow-2xl relative text-left">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 h-8 w-8 border border-border rounded-lg flex items-center justify-center hover:bg-secondary text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-bold text-base mb-2">Post New Circular</h3>
            <p className="text-xs text-muted-foreground mb-4">Publish notices to the hostel bulletin feed board.</p>

            {formError && (
              <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-3 flex gap-2.5 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateAnnouncement} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Notice Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="e.g. Mess Menu Change Updates"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                >
                  <option value="general">General Notice</option>
                  <option value="academic">Academic Board</option>
                  <option value="event">Hostel Event</option>
                  <option value="maintenance">Maintenance Warning</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Circular Details</label>
                <textarea
                  name="description"
                  required
                  rows={4}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="Provide precise details for the notification bulletin..."
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-border rounded-xl text-xs font-semibold hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:bg-primary/95 shadow-md shadow-primary/10 disabled:opacity-50"
                >
                  {loading ? 'Publishing...' : 'Publish Circular'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Detailed Circular Modal */}
      {showViewModal && selectedAnn && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setShowViewModal(false)} />
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg z-50 p-8 shadow-2xl relative text-left">
            <button
              onClick={() => setShowViewModal(false)}
              className="absolute right-6 top-6 h-8 w-8 border border-border rounded-lg flex items-center justify-center hover:bg-secondary text-muted-foreground"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${categoryBadges[selectedAnn?._doc?.category] || ''}`}>
                  {selectedAnn?._doc?.category}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {new Date(selectedAnn?._doc?.createdDate).toLocaleDateString()}
                </span>
              </div>

              <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Pin className="h-4.5 w-4.5 text-primary rotate-45" />
                {selectedAnn?._doc?.title}
              </h2>

              <p className="text-sm leading-relaxed text-muted-foreground bg-muted/20 p-4 rounded-xl border border-border/50 whitespace-pre-line">
                {selectedAnn?._doc?.description}
              </p>

              <div className="flex items-center gap-2 text-xs text-muted-foreground border-t border-border pt-4">
                <div className="h-6 w-6 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center uppercase">
                  {selectedAnn.creatorEmail[0]}
                </div>
                <span>Authored by: <strong>{selectedAnn.creatorEmail}</strong> ({selectedAnn.creatorRole})</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
