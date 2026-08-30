import React, { useState } from 'react';
import { 
  ShieldCheck, 
  TrendingDown, 
  CheckCircle2, 
  Cpu, 
  HardDrive, 
  Database, 
  Network, 
  Zap, 
  Lock, 
  ArrowRight, 
  Calculator, 
  Play, 
  Sparkles, 
  Check, 
  ExternalLink,
  ChevronRight,
  Layers
} from 'lucide-react';

interface LandingPageViewProps {
  onEnterApp: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({ onEnterApp }) => {
  const [calcMonthlySpend, setCalcMonthlySpend] = useState<number>(125000);
  const [calcWastePercent, setCalcWastePercent] = useState<number>(18);
  const feePercent = 12;

  const annualSpend = calcMonthlySpend * 12;
  const annualWaste = (annualSpend * calcWastePercent) / 100;
  const platformFee = (annualWaste * feePercent) / 100;
  const netSavings = annualWaste - platformFee;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950 font-sans">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">CloudWasteGuard</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-medium text-slate-300">
            <a href="#detection" className="hover:text-emerald-400 transition-colors">12 Waste Engines</a>
            <a href="#safety" className="hover:text-emerald-400 transition-colors">Safety Guardrails</a>
            <a href="#ledger" className="hover:text-emerald-400 transition-colors">Immutable Ledger</a>
            <a href="#calculator" className="hover:text-emerald-400 transition-colors">ROI Calculator</a>
            <a href="#pricing" className="hover:text-emerald-400 transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onEnterApp}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
            >
              <span>Launch Live Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-20 px-6 overflow-hidden">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Autonomous Multi-Cloud FinOps & Infrastructure Optimization</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Stop paying for cloud infrastructure <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              you aren't actually using.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-400 leading-relaxed">
            Continuous waste discovery across AWS, Azure, and GCP. Execute zero-risk automated rightsizing with pre-flight dry-runs and instant rollback snapshots. Backed by a cryptographically signed savings ledger.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20"
            >
              <span>Explore Live Production Demo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#calculator"
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <Calculator className="h-4 w-4 text-emerald-400" />
              <span>Calculate Verified ROI</span>
            </a>
          </div>

          {/* Social Proof Badges */}
          <div className="pt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Zero Static Keys (STS AssumeRole Only)</span>
            <span className="flex items-center gap-1.5"><Lock className="h-4 w-4 text-emerald-400" /> SHA-256 Immutable Audit Ledger</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> 100% Performance-Based (12% Verified Savings)</span>
          </div>
        </div>
      </section>

      {/* 12 Waste Detection Engines Grid */}
      <section id="detection" className="py-20 px-6 border-t border-slate-800 bg-slate-900/30">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">12 Automated Waste Detection Engines</h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Going far beyond basic idle checks. We analyze 30-day continuous telemetry, IOPS traffic, and attached dependencies.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: 'Idle Compute Instances', desc: 'EC2, Azure VM, and GCE instances with average CPU < 5% for >14 days.', icon: Cpu, color: 'text-rose-400' },
              { title: 'Orphaned Storage Volumes', desc: 'Detached EBS, Azure Managed Disks, and GCP persistent disks generating zero IOPS.', icon: HardDrive, color: 'text-amber-400' },
              { title: 'Stale Snapshots & AMIs', desc: 'Backup snapshots exceeding 90-day retention policies with zero active clones.', icon: Layers, color: 'text-cyan-400' },
              { title: 'Overprovisioned Databases', desc: 'RDS and Cloud SQL instances with < 10% CPU and memory utilization over 30 days.', icon: Database, color: 'text-blue-400' },
              { title: 'Zombie AI / GPU Clusters', desc: 'Expensive multi-GPU instances (H100, A100, T4) active with zero CUDA kernel compute.', icon: Zap, color: 'text-emerald-400' },
              { title: 'Empty Load Balancers & NAT', desc: 'ALB/NLB listeners with zero registered targets and NAT Gateways with < 1MB weekly traffic.', icon: Network, color: 'text-purple-400' },
            ].map((engine, idx) => {
              const Icon = engine.icon;
              return (
                <div key={idx} className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 border border-slate-700">
                    <Icon className={`h-5 w-5 ${engine.color}`} />
                  </div>
                  <h3 className="text-sm font-bold text-white">{engine.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{engine.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Safety Guardrails & Zero Risk Section */}
      <section id="safety" className="py-20 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Engineering-Grade Safety Guardrails</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">
              Remediate with absolute confidence. <br />
              <span className="text-emerald-400">Zero accidental outages.</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              DevOps and SRE teams love CloudWasteGuard because we never perform opaque destructive operations. Every mutation is preceded by a pre-flight dry-run check and an automated point-in-time rollback snapshot.
            </p>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                <span><strong>Pre-Flight Dry Runs:</strong> Simulates API calls before executing compute instance or disk mutations.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                <span><strong>Automated Rollback AMIs:</strong> Creates instant rollback snapshots so any change can be reversed in 1 click.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                <span><strong>Strict Tag Protection:</strong> Resources tagged with <code>do-not-modify=true</code> are completely protected from automated changes.</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4 font-mono text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-slate-400 text-[11px]"># Automated Pre-Flight Safety Verification</span>
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300 font-bold">PASSED</span>
            </div>
            <div className="space-y-2 text-slate-300 text-[11px]">
              <div>[14:21:04] Evaluating target: <strong>i-0a81f3b891e481b2 (EC2)</strong></div>
              <div className="text-emerald-400">[14:21:05] ✔ Guardrail check: do-not-modify tag NOT detected.</div>
              <div className="text-emerald-400">[14:21:06] ✔ Generating pre-remediation snapshot: snap-0391848102941.</div>
              <div className="text-emerald-400">[14:21:07] ✔ AWS STS AssumeRole dry-run API call succeeded.</div>
              <div className="text-cyan-400">[14:21:08] ✔ 14-day post-change verification window initiated on ledger.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive ROI Calculator Section */}
      <section id="calculator" className="py-20 px-6 border-t border-slate-800 bg-slate-900/40">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Calculate Your Verified Net Profit</h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Our 12% verified savings performance model ensures you only pay after real cloud cost reductions are proven on your billing ledger.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-slate-950 p-6 sm:p-8 shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6 text-xs">
              <div>
                <div className="flex justify-between font-bold text-slate-200">
                  <span>Monthly Multi-Cloud Spend</span>
                  <span className="font-mono text-emerald-400 text-sm">${calcMonthlySpend.toLocaleString()}/mo</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="1000000"
                  step="5000"
                  value={calcMonthlySpend}
                  onChange={(e) => setCalcMonthlySpend(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-200">
                  <span>Estimated Waste %</span>
                  <span className="font-mono text-amber-400 text-sm">{calcWastePercent}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="35"
                  step="1"
                  value={calcWastePercent}
                  onChange={(e) => setCalcWastePercent(Number(e.target.value))}
                  className="mt-2 w-full accent-amber-500"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Total Recoverable Waste:</span>
                  <strong className="text-emerald-400">${annualWaste.toLocaleString()}/year</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Platform Fee (12%):</span>
                  <strong className="text-cyan-300">${Math.round(platformFee).toLocaleString()}/year</strong>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-white text-sm">
                  <span>Net Customer Savings (88%):</span>
                  <span className="text-emerald-400 font-extrabold text-base">${Math.round(netSavings).toLocaleString()}/year</span>
                </div>
              </div>

              <button
                onClick={onEnterApp}
                className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
              >
                Start Free Waste Scan Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-10 px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-semibold text-slate-300">CloudWasteGuard Inc.</span>
            <span>— Autonomous Multi-Cloud FinOps</span>
          </div>
          <div>© {new Date().getFullYear()} CloudWasteGuard. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};
