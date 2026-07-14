import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import Sidebar from './Sidebar';
import { Bell, Sun, Moon, Check, Megaphone, CalendarClock, CheckSquare, Settings } from 'lucide-react';

const Layout = ({ children }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  const [showNotifications, setShowNotifications] = useState(false);

  if (!user) return <div className="h-full">{children}</div>;

  const notifIcons = {
    leave: CalendarClock,
    announcement: Megaphone,
    task: CheckSquare,
    system: Settings
  };

  const notifColors = {
    leave: 'text-blue-500 bg-blue-500/10',
    announcement: 'text-amber-500 bg-amber-500/10',
    task: 'text-emerald-500 bg-emerald-500/10',
    system: 'text-zinc-500 bg-zinc-500/10'
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Topbar Header */}
        <header className="h-16 border-b border-border bg-card px-8 flex items-center justify-between z-10">
          <div>
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Hostel Portal</h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="h-9 w-9 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="h-9 w-9 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary relative transition-all"
                title="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div 
                    className="fixed inset-0 z-20" 
                    onClick={() => setShowNotifications(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-xl z-30 py-2 divide-y divide-border">
                    <div className="px-4 py-2 flex items-center justify-between">
                      <span className="font-semibold text-sm">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => {
                            markAllAsRead();
                            setShowNotifications(false);
                          }}
                          className="text-xs text-primary hover:underline font-medium flex items-center gap-1"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    
                    <div className="max-h-64 overflow-y-auto divide-y divide-border">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-xs text-muted-foreground">
                          No alerts or notifications
                        </div>
                      ) : (
                        notifications.map(n => {
                          const Icon = notifIcons[n.type] || Settings;
                          return (
                            <div 
                              key={n._id} 
                              className={`p-3 flex gap-3 text-left hover:bg-muted/30 transition-all ${
                                !n.isRead ? 'bg-primary/5 font-medium' : ''
                              }`}
                            >
                              <div className={`h-8 w-8 rounded-lg shrink-0 flex items-center justify-center ${notifColors[n.type] || 'text-zinc-500 bg-zinc-500/10'}`}>
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs text-foreground font-semibold leading-normal">{n.title}</p>
                                <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5 leading-normal">{n.message}</p>
                                <span className="text-[9px] text-muted-foreground block mt-1">
                                  {new Date(n.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Summary */}
            <div className="h-8 w-px bg-border" />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center uppercase">
                {user.email[0]}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-foreground truncate max-w-[120px]">{user.email}</p>
                <p className="text-[10px] text-muted-foreground font-medium capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Panel */}
        <main className="flex-1 overflow-y-auto p-8 bg-background relative">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
