import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Check,
  Clock,
  AlertTriangle,
  Play,
  CheckCircle2,
  Trash2,
  Calendar,
  User,
  AlertCircle,
  Briefcase
} from 'lucide-react';

const Tasks = () => {
  const { token, user } = useAuth();
  
  // Lists
  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Form values
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    dueDate: ''
  });

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudentsList = async () => {
    if (user.role === 'student') return;
    try {
      const res = await fetch('/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setStudents(data.data);
        if (data.data.length > 0) {
          setFormData(prev => ({ ...prev, assignedTo: data.data[0].userId }));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchStudentsList();
  }, [token, user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    if (!formData.assignedTo) {
      setFormError('Please select a student resident.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormData({
          title: '',
          description: '',
          assignedTo: students.length > 0 ? students[0].userId : '',
          priority: 'medium',
          dueDate: ''
        });
        setShowAddModal(false);
        fetchTasks();
      } else {
        setFormError(data.message || 'Error assigning task');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (taskId, currentStatus) => {
    const nextStatusMap = {
      pending: 'in_progress',
      in_progress: 'completed',
      completed: 'pending'
    };
    const nextStatus = nextStatusMap[currentStatus] || 'pending';

    try {
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        fetchTasks();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this chore task assignment?')) return;
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchTasks();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const priorityColors = {
    low: 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20',
    medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    high: 'bg-destructive/10 text-destructive border-destructive/20'
  };

  const statusIcons = {
    pending: Clock,
    in_progress: Play,
    completed: CheckCircle2
  };

  const statusColors = {
    pending: 'text-amber-500 bg-amber-500/10',
    in_progress: 'text-blue-500 bg-blue-500/10',
    completed: 'text-emerald-500 bg-emerald-500/10'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Chores board</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Assign and trace weekly hostel chore completions.</p>
        </div>
        {(user.role === 'admin' || user.role === 'leader') && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm hover:bg-primary/95 transition-all"
          >
            <Plus className="h-4 w-4" />
            Assign Task
          </button>
        )}
      </div>

      {/* Task List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
        {tasks.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-12 text-center col-span-3 text-muted-foreground text-sm">
            No chore task allocations are currently active.
          </div>
        ) : (
          tasks.map(task => {
            const StatusIcon = statusIcons[task.status] || Clock;
            return (
              <div 
                key={task?._doc?._id} 
                className={`bg-card border border-border rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-all relative ${
                  task?._doc?.status === 'completed' ? 'opacity-70' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${priorityColors[task?._doc?.priority] || ''}`}>
                      {task?._doc?.priority} Priority
                    </span>
                    <button
                      onClick={() => handleUpdateStatus(task?._doc?._id, task?._doc?.status)}
                      className={`h-7 px-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border border-border ${statusColors[task?._doc?.status] || ''}`}
                      title="Toggle task?._doc?.completion status"
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span className="capitalize">{task?._doc?.status.replace('_', ' ')}</span>
                    </button>
                  </div>

                  <h3 className={`font-bold text-sm text-foreground leading-normal ${task?._doc?.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                    {task?._doc?.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                    {task?._doc?.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate" title={task?.assignedStudentName}>
                      {user.role === 'student' ? 'Assigned to me' : task?.assignedStudentName} (Room {task?.assignedRoomNumber})
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 shrink-0 ml-3 font-mono font-medium">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{new Date(task?._doc?.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Delete button (Admin/Leader only) */}
                {(user.role === 'admin' || user.role === 'leader') && (
                  <button
                    onClick={() => handleDeleteTask(task?._doc?._id)}
                    className="absolute right-4 bottom-4 h-7 w-7 rounded-lg border border-border hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-all opacity-0 hover:opacity-100 group-hover:opacity-100"
                    // Wait, our card doesn't have class "group"! Let's make it visible on the bottom header
                    style={{ position: 'absolute', top: '16px', right: '16px' }}
                    title="Delete Chore Allocation"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add Chore Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setShowAddModal(false)} />
          <div className="bg-card border border-border rounded-2xl w-full max-w-md z-50 p-6 shadow-2xl relative text-left">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 h-8 w-8 border border-border rounded-lg flex items-center justify-center hover:bg-secondary text-muted-foreground"
            >
              <Check className="h-4 w-4" /> {/* Or simple X icon */}
            </button>

            <h3 className="font-bold text-base mb-2">Assign Chores</h3>
            <p className="text-xs text-muted-foreground mb-4">Allocate cleaning, check, or repair chores to resident students.</p>

            {formError && (
              <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-3 flex gap-2.5 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Chore Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="e.g. Wash Mess Dining Tables"
                />
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Assign To Resident</label>
                <select
                  name="assignedTo"
                  required
                  value={formData.assignedTo}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {students.map(s => (
                    <option key={s._doc?.userId} value={s._doc?.userId}>
                      {s?._doc?.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    required
                    value={formData.dueDate}
                    onChange={handleInputChange}
                    className="w-full bg-background border border-border px-3 py-2 text-xs rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Instructions / Description</label>
                <textarea
                  name="description"
                  rows={2}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="State standard operating instructions..."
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
                  onClick={handleCreateTask}
                  disabled={loading}
                  className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:bg-primary/95 shadow-md shadow-primary/10 disabled:opacity-50"
                >
                  {loading ? 'Assigning...' : 'Assign Chore'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
