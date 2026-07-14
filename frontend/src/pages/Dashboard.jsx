import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  CalendarClock,
  CheckSquare,
  Wallet,
  Megaphone,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    pendingLeaves: 0,
    pendingTasks: 0,
    monthlyExpense: 0,
    announcements: [],
    analytics: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        
        // Fetch circulars/announcements (everyone can view)
        const annRes = await fetch('/api/announcements', { headers });
        const annData = await annRes.json();
        
        // Fetch leaves (to count pending)
        const leavesRes = await fetch('/api/leaves', { headers });
        const leavesData = await leavesRes.json();
        const pendingLv = leavesData.success ? leavesData.data.filter(l => l.status === 'pending').length : 0;

        // Fetch chores tasks (to count pending/in progress)
        const tasksRes = await fetch('/api/tasks', { headers });
        const tasksData = await tasksRes.json();
        const pendingTk = tasksData.success ? tasksData.data.filter(t => t.status !== 'completed').length : 0;

        let totalStud = 0;
        let activeStud = 0;
        let monthlyExp = 0;
        let analytics = null;

        // Admin & Leader roles can fetch students lists & analytics details
        if (user.role === 'admin' || user.role === 'leader' || user.role === 'user') {
          const studRes = await fetch('/api/students', { headers });
          const studData = await studRes.json();
          if (studData.success) {
            totalStud = studData.count;
            activeStud = studData.data.filter(s => s.status === 'active').length;
          }

          const analyticsRes = await fetch('/api/reports/analytics', { headers });
          const analyticsData = await analyticsRes.json();
          if (analyticsData.success) {
            analytics = analyticsData.analytics;
          }
        } else {
          // If Student, profile holds their room information, let's treat total counts as mock or omit
          totalStud = 1; 
          activeStud = 1;
        }

        // Admin can fetch accounting summaries
        if (user.role === 'admin') {
          const expRes = await fetch('/api/expenses/summary', { headers });
          const expData = await expRes.json();
          if (expData.success) {
            monthlyExp = expData.totalAmount;
          }
        }

        setStats({
          totalStudents: totalStud,
          activeStudents: activeStud,
          pendingLeaves: pendingLv,
          pendingTasks: pendingTk,
          monthlyExpense: monthlyExp,
          announcements: annData.success ? annData.data.slice(0, 3) : [],
          analytics
        });
      } catch (err) {
        console.error('Error fetching dashboard statistics', err);
      } finally {
        setLoading(false);
      }
    };

    if (token && user) {
      fetchDashboardData();
    }
  }, [token, user]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // Theme Colors
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6'];

  // Format Recharts elements to fit clean Dark/Light modes
  const isDarkMode = document.documentElement.classList.contains('dark');
  const chartStroke = isDarkMode ? '#27272a' : '#e4e4e7';
  const chartText = isDarkMode ? '#a1a1aa' : '#71717a';

  // Build task status pie data
  const taskPieData = stats.analytics ? [
    { name: 'Pending', value: stats.analytics.tasks.pending },
    { name: 'In Progress', value: stats.analytics.tasks.in_progress },
    { name: 'Completed', value: stats.analytics.tasks.completed }
  ].filter(t => t.value > 0) : [];

  console.log(stats)
  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back!</h1>
          <p className="text-muted-foreground mt-1">Here is a quick snapshot of the hostel operations today.</p>
        </div>
        <div className="bg-primary/10 border border-primary/20 rounded-xl px-4 py-2 flex items-center gap-2 text-primary text-sm font-medium">
          <Sparkles className="h-4.5 w-4.5" />
          <span>Academic Term 2026</span>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Students */}
        {(user.role === 'admin' || user.role === 'leader') && (
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Residents</span>
              <h3 className="text-3xl font-extrabold">{stats.totalStudents}</h3>
              <p className="text-xs text-emerald-500 font-medium">
                {/* {stats?.activeStudents} active profiles */}
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
              <Users className="h-6 w-6" />
            </div>
          </div>
        )}

        {/* Card 2: Pending Leaves */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Pending Leaves</span>
            <h3 className="text-3xl font-extrabold">{stats?.analytics?.leaves?.pending}</h3>
            <p className="text-xs text-muted-foreground font-medium">
              Requires review / sign-off
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
            <CalendarClock className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Pending Chore Tasks */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Pending Chores</span>
            <h3 className="text-3xl font-extrabold">{stats.pendingTasks}</h3>
            <p className="text-xs text-muted-foreground font-medium">
              Assigned duties in progress
            </p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <CheckSquare className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Accounting Expenses (Admin-only, else mock card) */}
        {user.role === 'admin' ? (
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Total Ledgers</span>
              <h3 className="text-3xl font-extrabold">${stats.monthlyExpense}</h3>
              <p className="text-xs text-rose-500 font-medium">
                Current total registered
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500">
              <Wallet className="h-6 w-6" />
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div className="space-y-2">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Latest Circular</span>
              <h3 className="text-lg font-bold truncate max-w-[150px]">
                {stats.announcements.length > 0 ? stats.announcements[0].title : 'No Board Circulars'}
              </h3>
              <p className="text-xs text-muted-foreground">
                Check circular feed panel
              </p>
            </div>
            <div className="h-12 w-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500">
              <Megaphone className="h-6 w-6" />
            </div>
          </div>
        )}
      </div>

      {/* Analytics Charts Grid */}
      {stats.analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Chart 1: Students by Village */}
          {stats.analytics.studentsByVillage.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-base">Village-wise Distribution</h3>
                <TrendingUp className="h-4.5 w-4.5 text-muted-foreground" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.analytics.studentsByVillage}>
                    <CartesianGrid strokeDasharray="3 3" stroke={chartStroke} />
                    <XAxis dataKey="name" stroke={chartText} fontSize={12} />
                    <YAxis stroke={chartText} fontSize={12} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Chart 2: Students by Course */}
          {stats.analytics.studentsByCourse.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-base">Course Enrollments</h3>
                <Activity className="h-4.5 w-4.5 text-muted-foreground" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.analytics.studentsByCourse}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {stats.analytics.studentsByCourse.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Chart 3: Task Completion Analytics */}
          {taskPieData.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-base">Chore Status breakdown</h3>
                <CheckSquare className="h-4.5 w-4.5 text-muted-foreground" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskPieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                      dataKey="value"
                    >
                      {taskPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border)), color:' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Chart 4: Expense Categories */}
          {Object.keys(stats.analytics.expenses).length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-base">Expense breakdown by Category</h3>
                <Wallet className="h-4.5 w-4.5 text-muted-foreground" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={Object.keys(stats.analytics.expenses).map(k => ({
                      name: k.charAt(0).toUpperCase() + k.slice(1),
                      amount: stats.analytics.expenses[k]
                    }))}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={chartStroke} />
                    <XAxis type="number" stroke={chartText} fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke={chartText} fontSize={12} width={80} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                    <Bar dataKey="amount" fill="#f43f5e" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Announcements and Bottom Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Announcements Feed */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-base">Recent Circulars</h3>
            <Megaphone className="h-4.5 w-4.5 text-muted-foreground" />
          </div>
          <div className="space-y-4">
            {stats.announcements.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No active announcements published on board
              </div>
            ) : (
              stats.announcements.map(ann => (
                <div key={ann?._doc?._id} className="border border-border rounded-xl p-4 hover:bg-muted/10 transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="font-semibold text-sm text-foreground hover:text-primary transition-all">
                      {ann?._doc?.title}
                    </h4>
                    <span className="text-[10px] bg-secondary px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                      {ann?._doc?.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                    {ann?._doc?.description}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>Posted by {ann.creatorEmail}</span>
                    <span>{new Date(ann?._doc?.createdDate).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Help Rules Card */}
        <div className="bg-gradient-to-tr from-violet-600 to-indigo-700 text-white rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-bold text-lg">Residency Regulations</h3>
            <ul className="space-y-2 text-xs text-violet-100/90 leading-relaxed list-disc list-inside">
              <li>Mess Timings: 7:30 AM - 9:30 AM, 12:30 PM - 2:00 PM, 7:30 PM - 9:30 PM.</li>
              <li>Out-of-hostel entry requires approval via Leave Tracker.</li>
              <li>Cleanliness is checked weekly. Ensure task logs are updated.</li>
              <li>Any maintenance issues must be immediately flagged to Leaders.</li>
            </ul>
          </div>
          <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-violet-100 font-semibold">
            <span>Hostel Help Desk</span>
            <a href="tel:+12345678" className="hover:underline inline-flex items-center gap-1">
              Contact Admin
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
