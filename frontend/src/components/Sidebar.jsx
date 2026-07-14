import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  CheckSquare,
  Megaphone,
  Wallet,
  ShieldAlert,
  FileBarChart2,
  LogOut,
  Sparkles
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const role = user.role;

  // Base routes for everyone
  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'leader', 'student'] },
    { name: 'My Profile', path: '/profile', icon: Users, roles: ['student'] },
    { name: 'Students', path: '/students', icon: Users, roles: ['admin', 'leader'] },
    { name: 'Leave Tracker', path: '/leaves', icon: CalendarClock, roles: ['admin', 'leader', 'student'] },
    { name: 'Chores Tasks', path: '/tasks', icon: CheckSquare, roles: ['admin', 'leader', 'student'] },
    { name: 'Circulars', path: '/announcements', icon: Megaphone, roles: ['admin', 'leader', 'student'] },
    { name: 'Expenses', path: '/expenses', icon: Wallet, roles: ['admin'] },
    { name: 'Trust & Leaders', path: '/leadership', icon: ShieldAlert, roles: ['admin', 'leader', 'student'] },
    { name: 'Reports', path: '/reports', icon: FileBarChart2, roles: ['admin', 'leader'] }
  ];

  const visibleLinks = links.filter(link => link.roles.includes(role));

  const roleLabels = {
    admin: 'Administrator',
    leader: 'Student Leader',
    student: 'Student Resident'
  };

  const roleColors = {
    admin: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
    leader: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    student: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  };

  return (
    <aside className="w-64 bg-card border-r border-border h-full flex flex-col justify-between select-none">
      <div>
        {/* Brand Logo */}
        <div className="p-6 border-b border-border flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight">Hostel ERP</h1>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Management Portal</span>
          </div>
        </div>

        {/* User Role Badge */}
        <div className="px-6 py-4 border-b border-border bg-muted/20">
          <div className="text-[11px] text-muted-foreground mb-1 font-medium">Signed in as</div>
          <div className="truncate text-sm font-semibold mb-2">{user.email}</div>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${roleColors[role] || ''}`}>
            {roleLabels[role] || role}
          </span>
        </div>

        {/* Nav Links */}
        <nav className="p-4 space-y-1">
          {visibleLinks.map(link => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout Link */}
      <div className="p-4 border-t border-border">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-destructive hover:bg-destructive/10 transition-all duration-150"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
