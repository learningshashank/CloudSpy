import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  DollarSign, 
  TrendingDown, 
  Percent, 
  ShieldCheck, 
  Layers, 
  AlertCircle, 
  ArrowUpRight, 
  Sparkles, 
  Clock, 
  ChevronRight, 
  CheckCircle2,
  Filter,
  RefreshCw,
  ExternalLink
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

export const OverviewView: React.FC = () => {
  const { 
    totalMonthlySpend, 
    totalIdentifiedWasteMonthly, 
    totalPotentialAnnualSavings, 
    totalVerifiedSavingsMonthly, 
    wastePercentage, 
    governanceBreakdown, 
    activeResourcesCount, 
    savingsOpportunities,
    resources,
    findings,
    cloudAccounts,
    setSelectedResource,
    setActiveTab,
    approveRemediation,
    triggerCloudScan,
    isScanning
  } = useApp();

  const [timeframe, setTimeframe] = useState<'30d' | '90d' | '1yr'>('30d');

  // Chart data: 30-day spend vs waste trajectory
  const trajectoryData = [
    { date: 'Aug 01', totalSpend: 132400, identifiedWaste: 24500, verifiedSavings: 1200 },
    { date: 'Aug 06', totalSpend: 130800, identifiedWaste: 23100, verifiedSavings: 1850 },
    { date: 'Aug 11', totalSpend: 129200, identifiedWaste: 21400, verifiedSavings: 2300 },
    { date: 'Aug 16', totalSpend: 127900, identifiedWaste: 20200, verifiedSavings: 2800 },
    { date: 'Aug 21', totalSpend: 126100, identifiedWaste: 19400, verifiedSavings: 3100 },
    { date: 'Aug 26', totalSpend: 125200, identifiedWaste: 18900, verifiedSavings: 3450 },
    { date: 'Aug 29', totalSpend: totalMonthlySpend, identifiedWaste: totalIdentifiedWasteMonthly, verifiedSavings: totalVerifiedSavingsMonthly },
  ];

  // Provider spend breakdown
  const providerData = cloudAccounts.map(acc => ({
    name: acc.provider,
    spend: acc.monthlySpend,
    waste: acc.identifiedWaste,
    healthySpend: acc.monthlySpend - acc.identifiedWaste,
  }));

  // Waste category distribution
  const categoryCountMap: Record<string, number> = {};
  findings.forEach(f => {
    const formatted = f.category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    categoryCountMap[formatted] = (categoryCountMap[formatted] || 0) + f.potentialSavingsMonthly;
  });

  const categoryPieData = Object.entries(categoryCountMap).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#06b6d4', '#64748b'];

  // Top Wasteful Resources (sorted by wasteScore desc)
  const topWastefulResources = [...resources].sort((a, b) => b.wasteScore - a.wasteScore).slice(0, 5);

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Top Banner: Geospatial & Node Telemetry Header */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
              <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Multi-Cloud FinOps Telemetry Matrix</h1>
            </div>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              Live continuous waste detection across AWS, Azure, GCP. Backed by automated pre-flight safety gates and verified savings ledger.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('savings')}
            className="flex items-center gap-1.5 rounded border border-indigo-500/40 bg-indigo-600 px-3 py-1.5 text-xs font-mono font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_15px_rgba(99,102,241,0.4)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-white" />
            <span>ACTION BACKLOG ({savingsOpportunities.length})</span>
          </button>
        </div>
      </div>

      {/* 7 KPI High Density Cards Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        {/* KPI 1: Monthly Spend */}
        <div className="rounded-lg border border-white/5 bg-[#161920] p-3 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-mono uppercase tracking-widest">CLOUD SPEND</span>
            <DollarSign className="h-3 w-3 text-slate-500" />
          </div>
          <div className="mt-2 text-base font-bold font-mono tracking-tight text-white">
            ${totalMonthlySpend.toLocaleString()}
            <span className="text-[10px] font-normal text-slate-500">/mo</span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-slate-500">3 Providers Active</div>
        </div>

        {/* KPI 2: Identified Waste */}
        <div className="rounded-lg border border-rose-500/20 bg-[#161920] p-3 hover:border-rose-500/40 transition-colors">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-[10px] font-mono uppercase tracking-widest">WASTE DETECTED</span>
            <AlertCircle className="h-3 w-3 text-rose-400" />
          </div>
          <div className="mt-2 text-base font-bold font-mono tracking-tight text-rose-400">
            ${totalIdentifiedWasteMonthly.toLocaleString()}
            <span className="text-[10px] font-normal text-rose-400/70">/mo</span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-rose-400/80">{findings.length} findings active</div>
        </div>

        {/* KPI 3: Potential Annual Savings */}
        <div className="rounded-lg border border-emerald-500/20 bg-[#161920] p-3 hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[10px] font-mono uppercase tracking-widest">ANNUAL SAVINGS</span>
            <TrendingDown className="h-3 w-3 text-emerald-400" />
          </div>
          <div className="mt-2 text-base font-bold font-mono tracking-tight text-emerald-400">
            ${totalPotentialAnnualSavings.toLocaleString()}
            <span className="text-[10px] font-normal text-emerald-400/70">/yr</span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-emerald-400/80">Projected Run Rate</div>
        </div>

        {/* KPI 4: Verified Savings */}
        <div className="rounded-lg border border-indigo-500/20 bg-[#161920] p-3 hover:border-indigo-500/40 transition-colors">
          <div className="flex items-center justify-between text-indigo-400">
            <span className="text-[10px] font-mono uppercase tracking-widest">VERIFIED SAVINGS</span>
            <CheckCircle2 className="h-3 w-3 text-indigo-400" />
          </div>
          <div className="mt-2 text-base font-bold font-mono tracking-tight text-indigo-300">
            ${totalVerifiedSavingsMonthly.toLocaleString()}
            <span className="text-[10px] font-normal text-indigo-400/70">/mo</span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-indigo-400/80">SHA-256 Ledger</div>
        </div>

        {/* KPI 5: Waste % */}
        <div className="rounded-lg border border-white/5 bg-[#161920] p-3 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-mono uppercase tracking-widest">WASTE RATIO</span>
            <Percent className="h-3 w-3 text-slate-500" />
          </div>
          <div className="mt-2 text-base font-bold font-mono tracking-tight text-amber-400">
            {wastePercentage}%
          </div>
          <div className="mt-1 text-[10px] font-mono text-slate-500">Target &lt; 5.0%</div>
        </div>

        {/* KPI 6: Governance Score */}
        <div className="rounded-lg border border-white/5 bg-[#161920] p-3 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-mono uppercase tracking-widest">GOVERNANCE</span>
            <ShieldCheck className="h-3 w-3 text-emerald-400" />
          </div>
          <div className="mt-2 text-base font-bold font-mono tracking-tight text-white">
            {governanceBreakdown.overallScore}
            <span className="text-[10px] font-normal text-slate-500">/100</span>
          </div>
          <div className="mt-1 text-[10px] font-mono text-emerald-400 font-medium">{governanceBreakdown.ratingLabel}</div>
        </div>

        {/* KPI 7: Scanned Resources */}
        <div className="rounded-lg border border-white/5 bg-[#161920] p-3 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[10px] font-mono uppercase tracking-widest">INVENTORY</span>
            <Layers className="h-3 w-3 text-slate-500" />
          </div>
          <div className="mt-2 text-base font-bold font-mono tracking-tight text-white">
            {activeResourcesCount.toLocaleString()}
          </div>
          <div className="mt-1 text-[10px] font-mono text-slate-500">AWS / AZURE / GCP</div>
        </div>
      </div>

      {/* Main Visuals Row: Spend vs Waste Trend & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: Spend & Waste Trajectory Chart */}
        <div className="lg:col-span-2 rounded-lg border border-white/5 bg-[#161920] flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 bg-[#1C2028] border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-white text-[11px] font-mono font-bold uppercase tracking-wider">Cloud Spend vs. Waste Trajectory</span>
              <p className="text-[10px] text-slate-400 font-mono">Continuous 30-day baseline vs. verified remediation impact</p>
            </div>
            <div className="flex items-center gap-1 bg-[#090B0E] border border-white/10 rounded p-0.5">
              {(['30d', '90d', '1yr'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`rounded px-2 py-0.5 text-[10px] font-mono transition-colors ${
                    timeframe === t ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-[#101318]">
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trajectoryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="wasteGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} fontStyle="normal" tick={{ fontFamily: 'monospace' }} />
                  <YAxis stroke="#64748b" fontSize={10} tick={{ fontFamily: 'monospace' }} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090B0E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace' }}
                    formatter={(val: number | string | undefined) => [`$${Number(val || 0).toLocaleString()}`, '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '4px' }} />
                  <Area type="monotone" dataKey="totalSpend" name="Total Cloud Spend" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#spendGradient)" />
                  <Area type="monotone" dataKey="identifiedWaste" name="Identified Waste" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#wasteGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Col: Waste by Category Distribution */}
        <div className="rounded-lg border border-white/5 bg-[#161920] flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 bg-[#1C2028] border-b border-white/5">
            <span className="text-white text-[11px] font-mono font-bold uppercase tracking-wider">Waste by Category</span>
            <p className="text-[10px] text-slate-400 font-mono">Distribution across 12 detection engines</p>
          </div>

          <div className="p-4 bg-[#101318] flex-1 flex flex-col justify-between">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={68}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {categoryPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090B0E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace' }}
                    formatter={(val: number | string | undefined) => [`$${Number(val || 0).toLocaleString()}/mo`, 'Potential Savings']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 space-y-1 max-h-28 overflow-y-auto pr-1">
              {categoryPieData.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between text-[10px] font-mono">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-slate-300 truncate">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-200">${item.value.toLocaleString()}/mo</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Provider Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {cloudAccounts.map(account => {
          const wastePercent = ((account.identifiedWaste / account.monthlySpend) * 100).toFixed(1);
          return (
            <div key={account.id} className="rounded-lg border border-white/5 bg-[#161920] p-3.5">
              <div className="flex items-center justify-between">
                <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] font-mono font-bold text-white">{account.provider}</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold">{account.status.toUpperCase()}</span>
                </div>
              </div>
              <div className="mt-2 font-mono font-medium text-xs text-white truncate">{account.name}</div>
              <div className="mt-3 flex items-baseline justify-between font-mono">
                <div>
                  <div className="text-[10px] text-slate-500 uppercase">Monthly Spend</div>
                  <div className="text-sm font-bold text-white">${account.monthlySpend.toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-rose-400 uppercase">Waste Detected</div>
                  <div className="text-sm font-bold text-rose-400">${account.identifiedWaste.toLocaleString()} ({wastePercent}%)</div>
                </div>
              </div>
              <div className="mt-2.5 h-1 w-full rounded-full bg-white/5 overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${wastePercent}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Top Wasteful Resources Table & Quick Approvals */}
      <div className="rounded-lg border border-white/5 bg-[#161920] flex flex-col overflow-hidden">
        <div className="px-4 py-2.5 bg-[#1C2028] border-b border-white/5 flex items-center justify-between">
          <div>
            <span className="text-white text-[11px] font-mono font-bold uppercase tracking-wider">Top Priority Infrastructure Waste Candidates</span>
            <p className="text-[10px] text-slate-400 font-mono">Ranked by waste severity algorithm & cost impact</p>
          </div>
          <button
            onClick={() => setActiveTab('resources')}
            className="flex items-center gap-1 text-[11px] font-mono font-semibold text-indigo-400 hover:text-indigo-300"
          >
            <span>INVENTORY MAP ({resources.length})</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="overflow-x-auto p-2">
          <table className="w-full text-left text-[11px] font-mono border-separate border-spacing-y-1">
            <thead className="text-slate-500">
              <tr className="uppercase text-[9px] tracking-widest">
                <th className="px-3 pb-1">Resource</th>
                <th className="px-3 pb-1">Provider</th>
                <th className="px-3 pb-1">Env</th>
                <th className="px-3 pb-1">Monthly Cost</th>
                <th className="px-3 pb-1">Load Metric</th>
                <th className="px-3 pb-1">Waste Score</th>
                <th className="px-3 pb-1">Potential Savings</th>
                <th className="px-3 pb-1 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              {topWastefulResources.map((resource) => (
                <tr key={resource.id} className="bg-white/[0.02] hover:bg-white/5 transition-colors">
                  <td className="px-3 py-2 text-white">
                    <div 
                      onClick={() => setSelectedResource(resource)}
                      className="cursor-pointer hover:text-indigo-400 transition-colors"
                    >
                      <div className="font-medium text-white">{resource.resourceName}</div>
                      <div className="text-[10px] text-slate-500">{resource.resourceId} • {resource.resourceType}</div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                      {resource.provider}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-mono ${
                      resource.environment === 'production' 
                        ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' 
                        : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                    }`}>
                      {resource.environment.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-3 py-2 font-semibold text-slate-200">
                    ${resource.monthlyCost}/mo
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <div className="h-1 w-12 rounded-full bg-white/5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${resource.cpuUtilization > 50 ? 'bg-indigo-500' : 'bg-rose-500'}`}
                          style={{ width: `${Math.min(100, resource.cpuUtilization * 2)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400">{resource.cpuUtilization}%</span>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      resource.wasteScore >= 80 
                        ? 'bg-rose-500/20 text-rose-300' 
                        : resource.wasteScore >= 60 
                        ? 'bg-amber-500/20 text-amber-300' 
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {resource.wasteScore}/100
                    </span>
                  </td>
                  <td className="px-3 py-2 font-semibold text-emerald-400">
                    +${resource.potentialMonthlySavings}/mo
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      onClick={() => setSelectedResource(resource)}
                      className="rounded border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-mono text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      INSPECT
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
