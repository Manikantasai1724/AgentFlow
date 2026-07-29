import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import useAuthStore from '../store/authStore';
import { ArrowRight, Lock, Mail, Eye, EyeOff, User, AlertCircle, Shield, Sun, Moon } from 'lucide-react';

export default function Register() {
  const router = useRouter();
  const { register, user, loading, error, clearError } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('operator');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [theme, setTheme] = useState('light');

  // Initialize theme from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') || 'light';
      setTheme(savedTheme);
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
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

  // Clear global auth errors when mounting
  useEffect(() => {
    clearError();
    setLocalError(null);
  }, [clearError]);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (!name || !email || !password) {
      setLocalError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }

    const res = await register(name, email, password, role);
    if (res.success) {
      router.push('/dashboard');
    }
  };

  return (
    <>
      <Head>
        <title>Operator Registration | Agent Flow</title>
      </Head>

      <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-800 dark:text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans transition-colors duration-200">
        {/* Glow Highlights */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-sky-500/5 dark:bg-sky-500/10 rounded-full blur-[128px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-[128px] pointer-events-none"></div>

        {/* Floating Theme Toggle in top-right */}
        <div className="absolute top-4 right-4 z-20">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-350 dark:hover:border-slate-700 transition-all cursor-pointer shadow-sm"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <div className="w-full max-w-md z-10">
          <div className="text-center mb-6 select-none">
            <Link href="/" className="inline-flex items-center gap-2 font-extrabold text-2xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-sky-400 dark:via-blue-400 dark:to-indigo-400">
              Agent Flow
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-semibold">Initialize Operator Credentials</p>
          </div>

          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/30 backdrop-blur-md shadow-lg dark:shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-150 mb-6">Create Operator Session</h2>

            {/* Error alerts */}
            {(localError || error) && (
              <div className="mb-5 p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 shrink-0" size={16} />
                <span>{localError || error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Floating Label Full Name */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <User size={16} />
                </div>
                <input
                  id="name-input"
                  type="text"
                  placeholder=" "
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="peer block w-full pl-10 pr-4 py-3 text-sm text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-medium"
                  required
                />
                <label
                  htmlFor="name-input"
                  className="absolute text-xs text-slate-400 duration-150 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-10 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 peer-focus:left-3 pointer-events-none font-semibold transition-all"
                >
                  Full Name
                </label>
              </div>

              {/* Floating Label Email Address */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Mail size={16} />
                </div>
                <input
                  id="email-input"
                  type="email"
                  placeholder=" "
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="peer block w-full pl-10 pr-4 py-3 text-sm text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-medium"
                  required
                />
                <label
                  htmlFor="email-input"
                  className="absolute text-xs text-slate-400 duration-150 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-10 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 peer-focus:left-3 pointer-events-none font-semibold transition-all"
                >
                  Email Address
                </label>
              </div>

              {/* Floating Label Password */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Lock size={16} />
                </div>
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder=" "
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="peer block w-full pl-10 pr-10 py-3 text-sm text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-medium"
                  required
                />
                <label
                  htmlFor="password-input"
                  className="absolute text-xs text-slate-400 duration-150 transform -translate-y-4 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-10 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-4 peer-focus:left-3 pointer-events-none font-semibold transition-all"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Platform Role select */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Shield size={16} />
                </div>
                <select
                  id="role-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 text-sm text-slate-800 dark:text-slate-150 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-sky-500 dark:focus:border-sky-400 transition-all cursor-pointer appearance-none font-medium"
                >
                  <option value="operator" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">System Operator</option>
                  <option value="admin" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Platform Administrator</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                  {/* Select arrow indicator */}
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                  </svg>
                </div>
              </div>

              {/* Submit Button */}
              <button
                id="submit-register-button"
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md dark:shadow-sky-600/10 cursor-pointer mt-6"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Configuring account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Session Credentials</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="text-center mt-6">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Already registered?{' '}
                <Link href="/login" className="text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-bold transition-colors">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
