import { useState } from 'react';
import Link from 'next/link';
import useAuthStore from '@/store/authStore';
import useThemeStore from '@/store/themeStore';
import { ArrowRight, Menu, X, Sun, Moon } from 'lucide-react';

export default function FloatingNavbar() {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-[1200px]">
      <nav className="floating-header-pill h-[72px] px-6 rounded-full flex items-center justify-between transition-all duration-300">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white group-hover:bg-white group-hover:text-[#181818] transition-all duration-300">
            <span className="font-mono font-extrabold text-sm tracking-tighter">AF</span>
          </div>
          <span className="text-white font-semibold text-lg tracking-tight group-hover:text-white/90 transition-colors">
            AgentFlow
          </span>
        </Link>

        {/* Center Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
          <a href="#features" className="hover:text-white transition-colors duration-200">
            Agents
          </a>
          <a href="#intelligence" className="hover:text-white transition-colors duration-200">
            Substrate
          </a>
          <a href="#teams" className="hover:text-white transition-colors duration-200">
            Solutions
          </a>
          <a href="#integrations" className="hover:text-white transition-colors duration-200">
            Integrations
          </a>
          <a href="#updates" className="hover:text-white transition-colors duration-200">
            Updates
          </a>
        </div>

        {/* Right Action Controls & Theme Switcher */}
        <div className="hidden md:flex items-center gap-3">
          {/* Dark / Light Theme Toggle Pill */}
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full border border-white/20 bg-white/10 text-white/80 hover:text-white hover:bg-white/20 flex items-center justify-center transition-all cursor-pointer shadow-xs"
            aria-label="Toggle Theme"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? <Sun size={17} className="text-amber-300" /> : <Moon size={17} />}
          </button>

          {user ? (
            <Link
              href="/dashboard"
              className="h-11 px-6 rounded-full bg-white text-[#181818] text-sm font-semibold hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center gap-2 shadow-lg shadow-black/20"
            >
              <span>Operator Console</span>
              <ArrowRight size={15} />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="h-11 px-5 rounded-full text-white/80 hover:text-white text-sm font-medium transition-colors duration-200 flex items-center"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="h-11 px-6 rounded-full bg-white text-[#181818] text-sm font-semibold hover:bg-white/90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center gap-2 shadow-lg shadow-black/20"
              >
                <span>Get Started</span>
                <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 text-white/80 hover:text-white"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={20} className="text-amber-300" /> : <Moon size={20} />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-white/80 hover:text-white"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 p-6 rounded-3xl floating-header-pill flex flex-col gap-4 text-white animate-fade-in border border-white/10">
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/80 hover:text-white py-2 font-medium"
          >
            Agents
          </a>
          <a
            href="#intelligence"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/80 hover:text-white py-2 font-medium"
          >
            Substrate
          </a>
          <a
            href="#teams"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/80 hover:text-white py-2 font-medium"
          >
            Solutions
          </a>
          <a
            href="#integrations"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/80 hover:text-white py-2 font-medium"
          >
            Integrations
          </a>
          <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="h-12 w-full rounded-full bg-white text-[#181818] font-semibold flex items-center justify-center gap-2"
              >
                <span>Operator Console</span>
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="h-12 w-full rounded-full border border-white/20 text-center flex items-center justify-center font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="h-12 w-full rounded-full bg-white text-[#181818] font-semibold flex items-center justify-center gap-2"
                >
                  <span>Get Started</span>
                  <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
