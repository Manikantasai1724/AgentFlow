import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import GoogleSignIn from '../components/GoogleSignIn';
import Head from 'next/head';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';
import { ArrowRight, Lock, Mail, Eye, EyeOff, User, AlertCircle, Shield, Sun, Moon, ChevronDown } from 'lucide-react';

export default function Register() {
  const router = useRouter();
  const { register, user, loading, error, clearError } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('operator');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    clearError();
  }, [clearError]);

  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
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

    await register(name, email, password, role);
  };

  return (
    <>
      <Head>
        <title>Operator Registration | AgentFlow</title>
      </Head>

      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col items-center justify-center p-4 sm:p-6 py-8 sm:py-12 relative overflow-hidden font-sans transition-colors duration-300 selection:bg-[#181818] selection:text-[#FAF9F5]">
        {/* Floating Theme Toggle in top-right */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] flex items-center justify-center transition-all cursor-pointer shadow-xs"
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
          </button>
        </div>

        <div className="w-full max-w-md z-10 my-auto">
          <div className="text-center mb-6 sm:mb-8 select-none">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] flex items-center justify-center font-mono text-sm font-bold shadow-md">
                AF
              </div>
              <span className="font-bold text-2xl tracking-tight text-[var(--color-text-primary)]">
                AgentFlow
              </span>
            </Link>
            <p className="text-[var(--color-text-secondary)] text-xs sm:text-sm mt-2 font-medium">Initialize Operator Credentials</p>
          </div>

          <div className="saas-glass-card p-5 sm:p-8 lg:p-10 bg-[var(--card-bg)]">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-text-primary)] mb-1 sm:mb-2 tracking-tight">Create Operator Account</h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mb-6">Setup your credentials to deploy multi-agent automation chains.</p>

            {(localError || error) && (
              <div className="mb-6 p-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-500 text-xs font-medium flex items-start gap-3">
                <AlertCircle className="mt-0.5 shrink-0" size={16} />
                <span>{localError || error}</span>
              </div>
            )}

            <GoogleSignIn page="register" disabled={loading} />

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-[var(--color-text-secondary)] pointer-events-none">
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Vance"
                    className="w-full pl-11 pr-4 py-3 text-sm text-[var(--color-text-primary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] transition-all font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-[var(--color-text-secondary)] pointer-events-none">
                    <Mail size={16} />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="operator@agentflow.ai"
                    className="w-full pl-11 pr-4 py-3 text-sm text-[var(--color-text-primary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] transition-all font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-[var(--color-text-secondary)] pointer-events-none">
                    <Lock size={16} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-11 pr-11 py-3 text-sm text-[var(--color-text-primary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] transition-all font-medium"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">
                  System Role
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-[var(--color-text-secondary)] pointer-events-none">
                    <Shield size={16} />
                  </div>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full pl-11 pr-10 py-3 text-sm text-[var(--color-text-primary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] transition-all font-medium appearance-none cursor-pointer"
                  >
                    <option value="operator">System Operator</option>
                    <option value="admin">Platform Administrator</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-[var(--color-text-secondary)]">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-[var(--color-text-primary)] hover:opacity-90 disabled:opacity-50 text-[var(--color-canvas)] rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer mt-4"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Session Credentials</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="text-center mt-8 pt-6 border-t border-[var(--color-border-subtle)]">
              <p className="text-xs text-[var(--color-text-secondary)]">
                Already registered?{' '}
                <Link href="/login" className="text-[var(--color-text-primary)] hover:underline font-bold transition-colors">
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
