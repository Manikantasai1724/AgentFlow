import React, { useState, useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import useAuthStore from '../../store/authStore';
import useThemeStore from '../../store/themeStore';
import {
  LayoutDashboard,
  Network,
  Activity,
  Cable,
  Settings,
  Bell,
  LogOut,
  User,
  Shield,
  Menu,
  X,
  Radio,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import api from '../../utils/api';
import { NotificationItem } from '../../types';

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Collapsible Sidebar state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined' && localStorage.getItem('sidebar_collapsed') === 'true'
  );

  const toggleSidebar = () => {
    const nextCollapse = !isSidebarCollapsed;
    setIsSidebarCollapsed(nextCollapse);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebar_collapsed', nextCollapse.toString());
    }
  };

  // Navigation Links
  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Workflow Builder', href: '/workflows/builder', icon: Network },
    { name: 'Executions', href: '/executions', icon: Activity },
    { name: 'Integrations', href: '/integrations', icon: Cable },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const response = await api.get('/notifications');
        if (response.data && response.data.success) {
          setNotifications(response.data.notifications);
        }
      } catch (err) {
        setNotifications([
          {
            id: '1',
            title: 'AgentFlow Substrate Active',
            message: 'Initialize your first automation workflow by launching the Workflow Builder.',
            type: 'info',
            read: false,
            createdAt: new Date().toISOString()
          }
        ]);
      }
    }
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      await router.replace('/login');
    } catch {
      window.alert('Could not sign out. Check your connection and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col font-sans transition-colors duration-300 relative selection:bg-[#181818] selection:text-[#FAF9F5]">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md px-3.5 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between shadow-xs transition-colors duration-300">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden text-[var(--color-text-primary)] p-2 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] cursor-pointer shrink-0"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          
          <Link href="/dashboard" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] flex items-center justify-center font-mono text-xs font-bold shadow-xs">
              AF
            </div>
            <span className="font-bold text-base sm:text-lg tracking-tight text-[var(--color-text-primary)]">
              AgentFlow
            </span>
          </Link>

          {/* Connection Status Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border-subtle)]">
            <Radio size={12} className="text-emerald-500 animate-pulse" />
            <span>Agent Engine Live</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Global Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] flex items-center justify-center transition-all cursor-pointer shadow-xs"
            aria-label="Toggle Theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
          </button>

          {/* Notifications Trigger */}
          <button
            onClick={() => setNotificationsOpen(true)}
            className="relative p-2 sm:p-2.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] transition-all cursor-pointer shadow-xs"
            aria-label="View Notifications"
          >
            <Bell size={16} />
            {notifications.some(n => !n.read) && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#181818] dark:bg-sky-400 border-2 border-[var(--bg-canvas)] rounded-full animate-ping"></span>
            )}
          </button>

          {/* Profile Quick Info */}
          {user && (
            <div className="flex items-center gap-2.5 sm:gap-3 border-l border-[var(--color-border-subtle)] pl-2.5 sm:pl-4">
              <div className="hidden lg:block text-right select-none">
                <p className="text-xs font-bold text-[var(--color-text-primary)] leading-tight">{user.name}</p>
                <div className="flex items-center gap-1 justify-end mt-0.5">
                  {user.role === 'admin' ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-[var(--color-text-primary)] text-[var(--color-canvas)] font-mono uppercase font-bold">
                      <Shield size={9} /> Admin
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)] font-mono uppercase font-bold">
                      Operator
                    </span>
                  )}
                </div>
              </div>
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-primary)] font-bold text-xs font-mono">
                <User size={15} />
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 flex relative overflow-hidden">
        {/* Sidebar Navigation - Desktop */}
        <aside className={`hidden sm:flex flex-col ${isSidebarCollapsed ? 'w-20' : 'w-64'} border-r border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 gap-2 transition-all duration-300 ease-in-out`}>
          <div className={`text-[11px] font-bold text-[var(--color-text-secondary)] uppercase tracking-widest px-3 mb-2 whitespace-nowrap overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 h-0 mb-0' : 'opacity-100'}`}>
            Workspace
          </div>
          <nav className="flex-1 flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = router.pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-full font-semibold text-sm transition-all border ${
                    isActive
                      ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-[var(--color-text-primary)] shadow-md'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] border-transparent'
                  }`}
                  title={isSidebarCollapsed ? item.name : ''}
                >
                  <Icon size={18} className="shrink-0" />
                  <span className={`transition-opacity duration-300 ${isSidebarCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Toggle Sidebar Button & Logout */}
          <div className="mt-auto flex flex-col gap-2 border-t border-[var(--color-border-subtle)] pt-4">
            <button
              onClick={toggleSidebar}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-full font-semibold text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] border border-transparent transition-all cursor-pointer"
            >
              {isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              <span className={`transition-opacity duration-300 ${isSidebarCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>Collapse</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-full font-semibold text-sm text-rose-500 hover:bg-rose-500/10 border border-transparent transition-all cursor-pointer"
            >
              <LogOut size={18} />
              <span className={`transition-opacity duration-300 ${isSidebarCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="sm:hidden fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)}></div>
            
            <aside className="relative flex flex-col w-64 bg-[var(--bg-canvas)] border-r border-[var(--color-border-subtle)] p-6 gap-3 h-full z-10 animate-fade-in shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <span className="font-bold text-[var(--color-text-primary)]">Navigation</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
                  <X size={20} />
                </button>
              </div>

              <nav className="flex flex-col gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = router.pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-full font-semibold text-sm transition-all border ${
                        isActive
                          ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-[var(--color-text-primary)] shadow-sm'
                          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface)] border-transparent'
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </nav>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-full font-semibold text-sm text-rose-500 hover:bg-rose-500/10 border border-transparent transition-all mt-auto"
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 p-4 sm:p-8 overflow-y-auto z-10">
          {children}
        </main>

        {/* Notifications Drawer */}
        {notificationsOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity" onClick={() => setNotificationsOpen(false)}></div>

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
              <div className="w-full max-w-md transform transition-all duration-300">
                <div className="h-full flex flex-col bg-[var(--bg-canvas)] border-l border-[var(--color-border-subtle)] shadow-2xl">
                  {/* Header */}
                  <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[var(--color-border-subtle)] flex items-center justify-between bg-[var(--color-surface)]">
                    <div className="flex items-center gap-2">
                      <Bell className="text-[var(--color-text-primary)]" size={18} />
                      <h2 className="text-lg font-bold text-[var(--color-text-primary)]">Notifications</h2>
                    </div>
                    <button onClick={() => setNotificationsOpen(false)} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] p-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--bg-canvas)]">
                      <X size={18} />
                    </button>
                  </div>

                  {/* Notification List */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {notifications.length === 0 ? (
                      <div className="text-center py-12">
                        <CheckCircle2 size={36} className="mx-auto text-[var(--color-text-secondary)] mb-3" />
                        <p className="text-[var(--color-text-secondary)] text-sm font-semibold">All clear! No new notifications.</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="p-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] flex items-start gap-3 shadow-xs">
                          <div className="mt-0.5 shrink-0">
                            {notif.type === 'error' ? (
                              <AlertTriangle className="text-rose-500" size={16} />
                            ) : (
                              <CheckCircle2 className="text-emerald-500" size={16} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-[var(--color-text-primary)] leading-snug">{notif.title}</p>
                            <p className="text-xs text-[var(--color-text-secondary)] mt-1 leading-relaxed">{notif.message}</p>
                            <span className="text-[10px] text-[var(--color-text-secondary)] font-mono block mt-2">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
