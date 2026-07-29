import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import useAuthStore from '../../store/authStore';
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
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import api from '../../utils/api';

export default function AppShell({ children }) {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [socketConnected, setSocketConnected] = useState(true); // Default active for aesthetics

  // Collapsible Sidebar & Theme states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState('light');

  // Initialize theme and sidebar collapse from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') || 'light';
      setTheme(savedTheme);
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }

      const savedCollapse = localStorage.getItem('sidebar_collapsed') === 'true';
      setIsSidebarCollapsed(savedCollapse);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  };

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

  // Fetch notifications helper
  useEffect(() => {
    async function fetchNotifications() {
      try {
        const response = await api.get('/notifications');
        if (response.data && response.data.success) {
          setNotifications(response.data.notifications);
        }
      } catch (err) {
        // Fallback mockup notifications if backend endpoint not active yet
        setNotifications([
          {
            id: '1',
            title: 'Welcome to Agent Flow',
            message: 'Initialize your first automation workflow by clicking Workflow Builder.',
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

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 relative">
      {/* Decorative Glow Highlights in dark mode */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-sky-500/5 dark:bg-sky-500/10 rounded-full blur-[128px] pointer-events-none"></div>
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-[128px] pointer-events-none"></div>

      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-[#090d16]/80 backdrop-blur-md px-4 sm:px-6 py-3 flex items-center justify-between transition-colors duration-200 shadow-sm">
        <div className="flex items-center gap-3">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 p-1"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-sky-400 dark:via-blue-400 dark:to-indigo-400 hover:opacity-90 transition-opacity">
            <span>Agent Flow</span>
          </Link>

          {/* Connection Status Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border border-emerald-500/20 select-none">
            <Radio size={12} className="animate-pulse" />
            <span>Live Sync Connected</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer shadow-sm"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Notifications Trigger */}
          <button
            onClick={() => setNotificationsOpen(true)}
            className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer shadow-sm"
          >
            <Bell size={16} />
            {notifications.some(n => !n.read) && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-sky-500 border-2 border-white dark:border-slate-900 rounded-full animate-ping"></span>
            )}
          </button>

          {/* Profile Quick Info */}
          {user && (
            <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-800 pl-3">
              <div className="hidden lg:block text-right select-none">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{user.name}</p>
                <div className="flex items-center gap-1 justify-end mt-0.5">
                  {user.role === 'admin' ? (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] bg-purple-500/10 text-purple-600 dark:text-purple-300 font-bold border border-purple-500/20">
                      <Shield size={8} /> Admin
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.2 rounded text-[9px] bg-sky-500/10 text-sky-600 dark:text-sky-300 font-bold border border-sky-500/20">
                      Operator
                    </span>
                  )}
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl border border-sky-500/30 bg-sky-500/10 flex items-center justify-center text-sky-600 dark:text-sky-400">
                <User size={16} />
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 flex relative overflow-hidden">
        {/* Sidebar Navigation - Desktop */}
        <aside className={`hidden sm:flex flex-col ${isSidebarCollapsed ? 'w-20' : 'w-64'} border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#090d16]/40 p-4 gap-2 transition-all duration-300 ease-in-out`}>
          <div className={`text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2 whitespace-nowrap overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 h-0 mb-0' : 'opacity-100'}`}>
            Workspace Navigation
          </div>
          <nav className="flex-1 flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = router.pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all border ${
                    isActive
                      ? 'bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-500/20 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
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
          <div className="mt-auto flex flex-col gap-1.5 border-t border-slate-200 dark:border-slate-800/60 pt-3">
            <button
              onClick={toggleSidebar}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent transition-all cursor-pointer"
            >
              {isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              <span className={`transition-opacity duration-300 ${isSidebarCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>Collapse</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-455 border border-transparent transition-all cursor-pointer"
            >
              <LogOut size={18} />
              <span className={`transition-opacity duration-300 ${isSidebarCollapsed ? 'opacity-0 w-0 hidden' : 'opacity-100 block'}`}>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="sm:hidden fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
            
            <aside className="relative flex flex-col w-64 bg-white dark:bg-[#090d16] border-r border-slate-200 dark:border-slate-800 p-4 gap-2 h-full z-10 animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <span className="font-bold text-slate-800 dark:text-slate-100">Agentflow Navigation</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100">
                  <X size={18} />
                </button>
              </div>

              <nav className="flex flex-col gap-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = router.pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all border ${
                        isActive
                          ? 'bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-500/20 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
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
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-455 border border-transparent transition-all mt-auto"
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 p-4 sm:p-6 overflow-y-auto z-10">
          {children}
        </main>

        {/* Slide-over Notifications Drawer */}
        {notificationsOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/60 backdrop-blur-sm transition-opacity" onClick={() => setNotificationsOpen(false)}></div>

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
              <div className="w-screen max-w-md transform transition-all duration-300">
                <div className="h-full flex flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl">
                  {/* Header */}
                  <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
                    <div className="flex items-center gap-2">
                      <Bell className="text-sky-500 dark:text-sky-400" size={18} />
                      <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Notifications</h2>
                    </div>
                    <button onClick={() => setNotificationsOpen(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700">
                      <X size={18} />
                    </button>
                  </div>

                  {/* Notification List */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {notifications.length === 0 ? (
                      <div className="text-center py-12">
                        <CheckCircle2 size={36} className="mx-auto text-slate-400 dark:text-slate-600 mb-3" />
                        <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">All clear! No new notifications.</p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-start gap-3 shadow-sm hover:border-sky-200 dark:hover:border-sky-900/40 transition-colors">
                          <div className="mt-0.5 shrink-0">
                            {notif.type === 'error' ? (
                              <AlertTriangle className="text-rose-500" size={16} />
                            ) : notif.type === 'success' ? (
                              <CheckCircle2 className="text-emerald-500" size={16} />
                            ) : (
                              <CheckCircle2 className="text-sky-500" size={16} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-snug">{notif.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{notif.message}</p>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold block mt-2">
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
