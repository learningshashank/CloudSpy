import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { WasteCategory, WasteFinding } from '../../types';
import { 
  Trash2, 
  AlertCircle, 
  Cpu, 
  HardDrive, 
  Database, 
  Network, 
  Zap, 
  Layers, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

export const WasteFindingsView: React.FC = () => {
  const { 
    findings, 
    resources, 
    setSelectedResource, 
    approveRemediation, 
    addToast,
    setActiveTab 
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [expandedFindingId, setExpandedFindingId] = useState<string | null>(null);

  const filteredFindings = findings.filter(f => {
    if (categoryFilter !== 'ALL' && f.category !== categoryFilter) return false;
    return true;
  });

  const getCategoryIcon = (category: WasteCategory) => {
    switch (category) {
      case 'idle_compute':
      case 'stopped_resources':
      case 'zombie_resources':
      case 'oversized_resources':
        return <Cpu className="h-4 w-4 text-rose-400" />;
      case 'orphaned_storage':
      case 'old_snapshots':
      case 'storage_tier_waste':
        return <HardDrive className="h-4 w-4 text-amber-400" />;
      case 'underutilized_databases':
        return <Database className="h-4 w-4 text-blue-400" />;
      case 'unused_load_balancers':
      case 'idle_nat_gateways':
        return <Network className="h-4 w-4 text-purple-400" />;
      case 'idle_kubernetes':
        return <Zap className="h-4 w-4 text-emerald-400" />;
      default:
        return <Layers className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Waste Detection Findings & Telemetry</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Analyzed across 12 rule engines with continuous statistical telemetry and safety rollback validation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded border border-white/10 bg-[#090B0E] py-1 px-2.5 text-[11px] font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">ALL CATEGORIES ({findings.length})</option>
            <option value="idle_compute">IDLE COMPUTE</option>
            <option value="orphaned_storage">ORPHANED VOLUMES</option>
            <option value="overprovisioned_database">OVERPROVISIONED DBS</option>
            <option value="stale_snapshots">STALE SNAPSHOTS</option>
            <option value="empty_load_balancers">EMPTY LOAD BALANCERS</option>
            <option value="idle_nat_gateways">IDLE NAT GATEWAYS</option>
            <option value="zombie_gpus">ZOMBIE AI / GPU NODES</option>
          </select>
        </div>
      </div>

      {/* Findings List */}
      <div className="space-y-2.5">
        {filteredFindings.map((finding) => {
          const matchedResource = resources.find(r => r.id === finding.resourceId);
          const isExpanded = expandedFindingId === finding.id;

          return (
            <div 
              key={finding.id}
              className="rounded-lg border border-white/5 bg-[#161920] p-3.5 hover:border-white/10 transition-all font-mono"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-white/5 border border-white/10">
                    {getCategoryIcon(finding.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{finding.title}</span>
                      <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                        {finding.provider}
                      </span>
                      <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                        finding.riskLevel === 'LOW' 
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                          : finding.riskLevel === 'MEDIUM'
                          ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                      }`}>
                        {finding.riskLevel} RISK
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400 font-sans">{finding.description}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[10px] text-slate-500">
                      <span>Resource: <strong className="text-slate-200">{finding.resourceName}</strong></span>
                      <span>•</span>
                      <span>Confidence: <strong className="text-emerald-400">{finding.confidenceScore}%</strong></span>
                      <span>•</span>
                      <span>Waste Score: <strong className="text-rose-400">{finding.wasteScore}/100</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/5">
                  <div className="text-left lg:text-right">
                    <span className="text-[9px] text-slate-500 uppercase">MONTHLY SAVINGS</span>
                    <div className="text-sm font-bold text-emerald-400">+${finding.potentialSavingsMonthly}/mo</div>
                    <span className="text-[9px] text-emerald-400/80 font-medium">+${finding.potentialSavingsAnnual.toLocaleString()}/yr</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setExpandedFindingId(isExpanded ? null : finding.id)}
                      className="rounded border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-medium text-slate-300 hover:bg-white/10 transition-colors"
                    >
                      {isExpanded ? 'HIDE' : 'EVIDENCE'}
                    </button>
                    <button
                      onClick={() => {
                        if (matchedResource) setSelectedResource(matchedResource);
                        else approveRemediation(finding.id);
                      }}
                      className="rounded bg-indigo-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                    >
                      REMEDIATE
                    </button>
                  </div>
                </div>
              </div>

              {/* Evidence Inspector Drawer */}
              {isExpanded && (
                <div className="mt-3 rounded border border-white/5 bg-[#090B0E] p-3 space-y-3 text-[11px]">
                  <div className="border-b border-white/5 pb-1.5 flex items-center justify-between">
                    <span className="font-bold text-white text-[10px] uppercase tracking-wider">Statistical Telemetry & Verification Vector</span>
                    <span className="text-[9px] text-slate-500">30-day continuous telemetry</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                    <div className="rounded bg-[#161920] p-2 border border-white/5">
                      <div className="text-[9px] text-slate-500">Avg CPU Last 30d</div>
                      <div className="mt-0.5 text-xs font-bold text-rose-400">{finding.evidence.avgCpuLast30Days}%</div>
                    </div>
                    <div className="rounded bg-[#161920] p-2 border border-white/5">
                      <div className="text-[9px] text-slate-500">Avg Memory Last 30d</div>
                      <div className="mt-0.5 text-xs font-bold text-amber-400">{finding.evidence.avgMemLast30Days}%</div>
                    </div>
                    <div className="rounded bg-[#161920] p-2 border border-white/5">
                      <div className="text-[9px] text-slate-500">Continuous Idle Time</div>
                      <div className="mt-0.5 text-xs font-bold text-slate-200">{finding.evidence.daysIdle} days</div>
                    </div>
                    <div className="rounded bg-[#161920] p-2 border border-white/5">
                      <div className="text-[9px] text-slate-500">30-Day Network Transfer</div>
                      <div className="mt-0.5 text-xs font-bold text-slate-200">{finding.evidence.networkTrafficMB} MB</div>
                    </div>
                  </div>

                  <div className="rounded bg-[#161920] p-2.5 border border-white/5 font-sans">
                    <span className="font-semibold text-slate-300 font-mono text-[10px] uppercase">Recommendation Rationale:</span>
                    <p className="mt-0.5 text-[11px] text-slate-400 leading-relaxed">{finding.recommendedAction}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
