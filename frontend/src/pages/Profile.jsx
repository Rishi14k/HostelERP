import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Home, BookOpen, Key, AlertCircle, Check } from 'lucide-react';

const Profile = () => {
  const { token, user, profile, setProfile } = useAuth();
  
  // States
  const [formData, setFormData] = useState({
    mobileNumber: '',
    parentsMobileNumber: '',
    photoUrl: '',
    homeAddress: '',
    drivingLicense: false
  });
  
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        mobileNumber: profile.mobileNumber || '',
        parentsMobileNumber: profile.parentsMobileNumber || '',
        photoUrl: profile.photoUrl || '',
        homeAddress: profile.homeAddress || '',
        drivingLicense: profile.drivingLicense || false
      });
    }
  }, [profile]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setLoading(true);

    try {
      const res = await fetch(`/api/students/${profile.userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormSuccess('Profile saved successfully.');
        setProfile(data.data); // Update AuthContext state
      } else {
        setFormError(data.message || 'Error updating profile');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  if (!profile) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground text-sm">No student profile is mapped to this user account.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your contact information and review room details.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        {/* Banner */}
        <div className="h-32 bg-gradient-to-tr from-violet-600 to-indigo-600 relative flex items-end justify-center">
          <div className="h-24 w-24 rounded-full border-4 border-card bg-muted absolute -bottom-12 overflow-hidden flex items-center justify-center text-3xl font-bold uppercase shadow-sm">
            {formData.photoUrl ? (
              <img src={formData.photoUrl} alt={profile.fullName} className="h-full w-full object-cover" />
            ) : (
              profile.fullName[0]
            )}
          </div>
        </div>

        {/* Profile Card Body */}
        <div className="pt-16 pb-8 px-8 space-y-8">
          <div className="text-center">
            <h2 className="text-xl font-bold tracking-tight">{profile.fullName}</h2>
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-widest block mt-1">
              Room {profile.roomNumber} • {profile.course}
            </span>
          </div>

          {formError && (
            <div className="bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-4 flex gap-3 text-xs">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl p-4 flex gap-3 text-xs">
              <Check className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{formSuccess}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6 text-left">
            {/* Read-Only Details */}
            <div className="bg-muted/30 border border-border/50 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="flex gap-2.5 items-center text-muted-foreground font-medium">
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span>Email: <strong className="text-foreground">{user.email}</strong></span>
              </div>
              <div className="flex gap-2.5 items-center text-muted-foreground font-medium">
                <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span>College: <strong className="text-foreground">{profile.collegeName}</strong></span>
              </div>
              <div className="flex gap-2.5 items-center text-muted-foreground font-medium">
                <Key className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span>Joined: <strong className="text-foreground">{profile.joiningMonth} {profile.joiningYear}</strong></span>
              </div>
              <div className="flex gap-2.5 items-center text-muted-foreground font-medium">
                <User className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span>Village Origin: <strong className="text-foreground">{profile.village}</strong></span>
              </div>
            </div>

            {/* Editable Fields */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest border-b border-border pb-2">Edit Contact Info</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Mobile Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      name="mobileNumber"
                      required
                      value={formData.mobileNumber}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border pl-10 pr-3 py-2.5 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Parents Emergency Mobile</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      name="parentsMobileNumber"
                      required
                      value={formData.parentsMobileNumber}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border pl-10 pr-3 py-2.5 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Photo URL</label>
                  <input
                    type="text"
                    name="photoUrl"
                    value={formData.photoUrl}
                    onChange={handleInputChange}
                    className="w-full bg-background border border-border px-3 py-2.5 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    placeholder="https://images.unsplash.com/... or cloud avatar URL"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Home Permanent Address</label>
                  <div className="relative">
                    <Home className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                    <textarea
                      name="homeAddress"
                      required
                      rows={3}
                      value={formData.homeAddress}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border pl-10 pr-3 py-2.5 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-2 col-span-2">
                  <input
                    type="checkbox"
                    name="drivingLicense"
                    id="drivingLicense"
                    checked={formData.drivingLicense}
                    onChange={handleInputChange}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <label htmlFor="drivingLicense" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider select-none cursor-pointer">
                    Do you hold an active driving license?
                  </label>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t border-border flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium text-sm hover:bg-primary/95 transition-all shadow-md shadow-primary/10 disabled:opacity-50"
              >
                {loading ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
