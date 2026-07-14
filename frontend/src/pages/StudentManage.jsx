import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Eye,
  X,
  Check,
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from 'lucide-react';

const StudentManage = () => {
  const { token, user } = useAuth();
  
  // States
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    village: '',
    homeAddress: '',
    course: '',
    collegeName: '',
    otherCourseOrJobPlace: '',
    joiningYear: new Date().getFullYear(),
    joiningMonth: 'August',
    mobileNumber: '',
    parentsMobileNumber: '',
    drivingLicense: false,
    roomNumber: '',
    photoUrl: '',
    status: 'active'
  });
  
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Unique lists for filters
  const [villages, setVillages] = useState([]);
  const [courses, setCourses] = useState([]);

  const fetchStudents = async () => {
    try {
      let url = `/api/students?page=${page}&limit=10`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (selectedVillage) url += `&village=${encodeURIComponent(selectedVillage)}`;
      if (selectedCourse) url += `&course=${encodeURIComponent(selectedCourse)}`;
      if (selectedStatus) url += `&status=${selectedStatus}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setStudents(data?.data);
        setTotalPages(data.pages || 1);
        
        // Dynamically build filter list from all students if list is loaded
        if (students.length === 0 || (!selectedVillage && !selectedCourse)) {
          const vList = new Set();
          const cList = new Set();
          data.data.forEach(s => {
            if (s.village) vList.add(s.village);
            if (s.course) cList.add(s.course);
          });
          setVillages(Array.from(vList));
          setCourses(Array.from(cList));
        }
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page, search, selectedVillage, selectedCourse, selectedStatus, token]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };


  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      fullName: '',
      village: '',
      homeAddress: '',
      course: '',
      collegeName: '',
      otherCourseOrJobPlace: '',
      joiningYear: new Date().getFullYear(),
      joiningMonth: 'August',
      mobileNumber: '',
      parentsMobileNumber: '',
      drivingLicense: false,
      roomNumber: '',
      photoUrl: '',
      status: 'active'
    });
    setFormError('');
    setFormSuccess('');
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormSuccess('Student created successfully!');
        resetForm();
        fetchStudents();
        setTimeout(() => setShowAddModal(false), 1000);
      } else {
        setFormError(data.message || 'Error creating student account');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (student) => {
    setSelectedStudent(student);
    setFormData({
      email: student.email || '',
      password: '', // Leave blank to avoid changing password unless typed
      fullName: student.fullName || '',
      village: student.village || '',
      homeAddress: student.homeAddress || '',
      course: student.course || '',
      collegeName: student.collegeName || '',
      otherCourseOrJobPlace: student.otherCourseOrJobPlace || '',
      joiningYear: student.joiningYear || new Date().getFullYear(),
      joiningMonth: student.joiningMonth || 'August',
      mobileNumber: student.mobileNumber || '',
      parentsMobileNumber: student.parentsMobileNumber || '',
      drivingLicense: student.drivingLicense || false,
      roomNumber: student.roomNumber || '',
      photoUrl: student.photoUrl || '',
      status: student.status || 'active'
    });
    setShowEditModal(true);
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    try {
      const res = await fetch(`/api/students/${selectedStudent._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormSuccess('Student profile updated successfully!');
        fetchStudents();
        setTimeout(() => setShowEditModal(false), 1000);
      } else {
        setFormError(data.message || 'Error updating student record');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm('Are you absolutely sure you want to delete this student and their login account?')) return;
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchStudents();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewClick = (student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Student Directory</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage and track student resident records.</p>
        </div>
        {user.role === 'admin' && (
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm shadow-primary/20 hover:bg-primary/95 transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Student
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="bg-card border border-border rounded-2xl p-4 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search name, village, room..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 text-sm bg-background border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>

        {/* Filter Selection Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <select
            value={selectedVillage}
            onChange={(e) => { setSelectedVillage(e.target.value); setPage(1); }}
            className="px-3 py-2 text-xs bg-background border border-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all"
          >
            <option value="">All Villages</option>
            {villages.map(v => <option key={v} value={v}>{v}</option>)}
          </select>

          <select
            value={selectedCourse}
            onChange={(e) => { setSelectedCourse(e.target.value); setPage(1); }}
            className="px-3 py-2 text-xs bg-background border border-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all"
          >
            <option value="">All Courses</option>
            {courses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => { setSelectedStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 text-xs bg-background border border-border rounded-xl focus:outline-none focus:ring-1 focus:ring-primary transition-all col-span-2 sm:col-span-1"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="graduated">Graduated</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold text-xs uppercase tracking-wider">
                <th className="p-4 pl-6">Student</th>
                <th className="p-4">Room</th>
                <th className="p-4">Village</th>
                <th className="p-4">Course</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-muted-foreground text-sm">
                    No student records found matching filters
                  </td>
                </tr>
              ) : (
                students.map(s => (
                  
                  <tr key={s._id} className="hover:bg-muted/10 transition-all">
                    {/* Student Identity */}
                   
                    <td className="p-4 pl-6 flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full border border-border shrink-0 overflow-hidden bg-muted flex items-center justify-center text-xs font-bold uppercase">
                        {s?._doc?.photoUrl ? (
                          <img src={s?._doc?.photoUrl} alt={s?._doc?.fullName} className="h-full w-full object-cover" />
                        ) : (
                          s?._doc?.fullName
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">{s?._doc?.fullName}</div>
                        <div className="text-[11px] text-muted-foreground">{s?._doc?.mobileNumber}</div>
                      </div>
                    </td>
                    
                    {/* Room */}
                    <td className="p-4 font-mono font-medium text-xs">{s?._doc?.roomNumber}</td>
                    
                    {/* Village */}
                    <td className="p-4">{s?._doc?.village}</td>
                    
                    {/* Course */}
                    <td className="p-4 truncate max-w-[150px]" title={s?._doc?.course}>
                      {s?._doc?.course}
                    </td>
                    
                    {/* Status badge */}
                    <td className="p-4">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${
                        s?._doc?.status === 'active'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                          : s?._doc?.status === 'graduated'
                          ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                          : 'bg-destructive/10 text-destructive border-destructive/20'
                      }`}>
                        {s?._doc?.status}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="p-4 text-right pr-6 space-x-2 shrink-0">
                      <button
                        onClick={() => handleViewClick(s)}
                        className="h-8 w-8 rounded-lg border border-border hover:bg-secondary inline-flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
                        title="View Profile Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      {user.role === 'admin' && (
                        <>
                          <button
                            onClick={() => handleEditClick(s)}
                            className="h-8 w-8 rounded-lg border border-border hover:bg-secondary inline-flex items-center justify-center text-muted-foreground hover:text-primary transition-all"
                            title="Edit Student Profile"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(s?._doc?._id)}
                            className="h-8 w-8 rounded-lg border border-destructive/20 hover:bg-destructive/10 inline-flex items-center justify-center text-destructive transition-all"
                            title="Delete Student"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Control */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="h-8 w-8 border border-border rounded-lg flex items-center justify-center disabled:opacity-50 hover:bg-secondary transition-all"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="h-8 w-8 border border-border rounded-lg flex items-center justify-center disabled:opacity-50 hover:bg-secondary transition-all"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Student Drawer Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            className="fixed inset-0" 
            onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
          />
          <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-50 p-8 shadow-2xl relative">
            <button
              onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
              className="absolute right-6 top-6 h-8 w-8 border border-border rounded-lg flex items-center justify-center hover:bg-secondary text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <h2 className="text-xl font-bold tracking-tight mb-2">
              {showAddModal ? 'Register New Student' : 'Edit Student Profile'}
            </h2>
            <p className="text-xs text-muted-foreground mb-6">
              Fill out all details to create credentials and resident files.
            </p>

            {formError && (
              <div className="mb-6 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-4 flex gap-3 text-xs">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="mb-6 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl p-4 flex gap-3 text-xs">
                <Check className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={showAddModal ? handleCreateStudent : handleUpdateStudent} className="space-y-6 text-left">
              {/* Credentials (Only editable on Add or optional field) */}
              <div className="border-b border-border pb-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Credentials & Security</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                      placeholder="student@hostel.com"
                      disabled={showEditModal} // Cannot edit login email to avoid key confusion
                    />
                  </div>
                  {showAddModal && (
                    <div>
                      <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Temporary Password</label>
                      <input
                        type="password"
                        name="password"
                        required
                        value={formData.password}
                        onChange={handleInputChange}
                        className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Personal Details */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Resident Identity</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Full Name</label>
                    <input
                      type="text"
                      name="fullName"
                      required
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Village Origin</label>
                    <input
                      type="text"
                      name="village"
                      required
                      value={formData.village}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="Village Name"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Home Permanent Address</label>
                    <textarea
                      name="homeAddress"
                      required
                      rows={2}
                      value={formData.homeAddress}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="Street, City, Zip, State"
                    />
                  </div>
                </div>
              </div>

              {/* College & Course */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Academic & Career info</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Course Name</label>
                    <input
                      type="text"
                      name="course"
                      required
                      value={formData.course}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="B.Sc / MBA / MCA"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">College Name</label>
                    <input
                      type="text"
                      name="collegeName"
                      required
                      value={formData.collegeName}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="XYZ College or University"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Alternative Office / Job Place (Optional)</label>
                    <input
                      type="text"
                      name="otherCourseOrJobPlace"
                      value={formData.otherCourseOrJobPlace}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="Company details / job designation"
                    />
                  </div>
                </div>
              </div>

              {/* Contact and Room Assignment */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Room allocation & contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Room Number</label>
                    <input
                      type="text"
                      name="roomNumber"
                      required
                      value={formData.roomNumber}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="A-102"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Student Mobile Number</label>
                    <input
                      type="text"
                      name="mobileNumber"
                      required
                      value={formData.mobileNumber}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="10-digit number"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Parents Mobile Number</label>
                    <input
                      type="text"
                      name="parentsMobileNumber"
                      required
                      value={formData.parentsMobileNumber}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="Emergency mobile number"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Joining Month</label>
                    <select
                      name="joiningMonth"
                      value={formData.joiningMonth}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    >
                      <option value="January">January</option>
                      <option value="February">February</option>
                      <option value="August">August</option>
                      <option value="September">September</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Joining Year</label>
                    <input
                      type="number"
                      name="joiningYear"
                      required
                      value={formData.joiningYear}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Photo URL</label>
                    <input
                      type="text"
                      name="photoUrl"
                      value={formData.photoUrl}
                      onChange={handleInputChange}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      placeholder="https://example.com/photo.jpg"
                    />
                  </div>

                  {showEditModal && (
                    <div>
                      <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Residency Status</label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      >
                        <option value="active">Active</option>
                        <option value="graduated">Graduated</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                  )}

                  <div className="flex items-center gap-2 mt-6">
                    <input
                      type="checkbox"
                      name="drivingLicense"
                      id="drivingLicense"
                      checked={formData.drivingLicense}
                      onChange={handleInputChange}
                      className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                    />
                    <label htmlFor="drivingLicense" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider select-none cursor-pointer">
                      Has Driving License?
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-4 border-t border-border justify-end">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                  className="px-4 py-2 border border-border rounded-xl text-sm font-medium hover:bg-secondary transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/95 transition-all shadow-md shadow-primary/10 disabled:opacity-50"
                >
                  {loading ? 'Processing...' : showAddModal ? 'Create Student' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Profile Detail Modal */}
      {showViewModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setShowViewModal(false)} />
          <div className="bg-card border border-border rounded-2xl w-full max-w-lg z-50 p-8 shadow-2xl relative">
            <button
              onClick={() => setShowViewModal(false)}
              className="absolute right-6 top-6 h-8 w-8 border border-border rounded-lg flex items-center justify-center hover:bg-secondary text-muted-foreground hover:text-foreground transition-all"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Profile Avatar & Header */}
            <div className="text-center pb-6 border-b border-border">
              <div className="h-24 w-24 rounded-full border border-border mx-auto overflow-hidden bg-muted flex items-center justify-center text-3xl font-bold uppercase mb-4 shadow-sm">
                {selectedStudent?._doc?.photoUrl ? (
                  <img src={selectedStudent?._doc?.photoUrl} alt={selectedStudent?._doc?.fullName} className="h-full w-full object-cover" />
                ) : (
                  selectedStudent?._doc?.fullName
                )}
              </div>
              <h2 className="text-xl font-bold tracking-tight">{selectedStudent?._doc?.fullName}</h2>
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-widest block mt-1">
                Room {selectedStudent?._doc?.roomNumber}
              </span>
            </div>

            {/* Details Fields */}
            <div className="py-6 space-y-4 text-left text-sm divide-y divide-border">
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Email Address</span>
                <span className="font-semibold text-foreground truncate">{selectedStudent.email}</span>
              </div>
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Mobile Number</span>
                <span className="font-semibold text-foreground">{selectedStudent?._doc?.mobileNumber}</span>
              </div>
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Village Origin</span>
                <span className="font-semibold text-foreground">{selectedStudent?._doc?.village}</span>
              </div>
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Course / College</span>
                <div>
                  <span className="font-semibold text-foreground block leading-normal">{selectedStudent?._doc?.course}</span>
                  <span className="text-[11px] text-muted-foreground block mt-0.5 leading-normal">{selectedStudent?._doc?.collegeName}</span>
                </div>
              </div>
              {selectedStudent.otherCourseOrJobPlace && (
                <div className="grid grid-cols-2 pt-3">
                  <span className="text-muted-foreground font-medium">Other Job / Place</span>
                  <span className="font-semibold text-foreground">{selectedStudent?._doc?.otherCourseOrJobPlace}</span>
                </div>
              )}
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Emergency Parent Mobile</span>
                <span className="font-semibold text-foreground">{selectedStudent?._doc?.parentsMobileNumber}</span>
              </div>
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Driving License?</span>
                <span className="font-semibold text-foreground">
                  {selectedStudent.drivingLicense ? '✅ Yes' : '❌ No'}
                </span>
              </div>
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Joining Roster</span>
                <span className="font-semibold text-foreground">
                  {selectedStudent?._doc?.joiningMonth} {selectedStudent?._doc?.joiningYear}
                </span>
              </div>
              <div className="grid grid-cols-2 pt-3">
                <span className="text-muted-foreground font-medium">Permanent Address</span>
                <span className="text-xs leading-relaxed text-muted-foreground">{selectedStudent?._doc?.homeAddress}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManage;
