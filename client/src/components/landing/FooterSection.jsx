import Link from 'next/link';

export default function FooterSection() {
  return (
    <footer className="w-full bg-[#141414] text-white rounded-t-[40px] pt-20 pb-12 px-6 sm:px-12 md:px-20 mt-12 overflow-hidden">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/10">
        {/* Brand Column */}
        <div className="md:col-span-5 space-y-6 text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white text-[#181818] flex items-center justify-center font-mono font-extrabold text-xs">
              AF
            </div>
            <span className="text-xl font-bold tracking-tight">AgentFlow</span>
          </div>
          <p className="text-sm text-white/60 max-w-sm leading-relaxed font-normal">
            Next-generation multi-agent operations automation platform compiling natural language prompts into self-healing execution graphs.
          </p>
          <div className="flex items-center gap-4 text-xs font-mono text-white/50">
            <span>SOC2 TYPE II</span>
            <span>•</span>
            <span>GDPR COMPLIANT</span>
            <span>•</span>
            <span>99.98% SLA</span>
          </div>
        </div>

        {/* Links Column 1: Substrate */}
        <div className="md:col-span-2 text-left space-y-4">
          <div className="text-xs font-mono uppercase tracking-widest text-white/40">Platform</div>
          <ul className="space-y-3 text-sm text-white/70">
            <li><a href="#intelligence" className="hover:text-white transition-colors">5-Agent Chain</a></li>
            <li><a href="#features" className="hover:text-white transition-colors">Self-Healing</a></li>
            <li><a href="#teams" className="hover:text-white transition-colors">Role Governance</a></li>
            <li><a href="#integrations" className="hover:text-white transition-colors">OAuth Vault</a></li>
          </ul>
        </div>

        {/* Links Column 2: Connectors */}
        <div className="md:col-span-2 text-left space-y-4">
          <div className="text-xs font-mono uppercase tracking-widest text-white/40">Connectors</div>
          <ul className="space-y-3 text-sm text-white/70">
            <li><Link href="/integrations" className="hover:text-white transition-colors">Gmail Hook</Link></li>
            <li><Link href="/integrations" className="hover:text-white transition-colors">Slack Workspace</Link></li>
            <li><Link href="/integrations" className="hover:text-white transition-colors">Discord Bot</Link></li>
            <li><Link href="/integrations" className="hover:text-white transition-colors">Google Sheets</Link></li>
          </ul>
        </div>

        {/* Links Column 3: Operator */}
        <div className="md:col-span-3 text-left space-y-4">
          <div className="text-xs font-mono uppercase tracking-widest text-white/40">Console</div>
          <ul className="space-y-3 text-sm text-white/70">
            <li><Link href="/dashboard" className="hover:text-white transition-colors">Operator Console</Link></li>
            <li><Link href="/workflows/builder" className="hover:text-white transition-colors">Prompt Compiler</Link></li>
            <li><Link href="/executions" className="hover:text-white transition-colors">Timeline Audit</Link></li>
            <li><Link href="/settings" className="hover:text-white transition-colors">System Settings</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1400px] mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50 gap-4">
        <p>© {new Date().getFullYear()} AgentFlow Inc. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-white transition-colors">Security Audit</a>
        </div>
      </div>
    </footer>
  );
}
