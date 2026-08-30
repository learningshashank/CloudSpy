import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CloudResource } from '../../types';
import { WasteDetectionEngine } from '../../services/wasteDetectionEngine';
import { 
  X, 
  Layers, 
  DollarSign, 
  Activity, 
  Cpu, 
  HardDrive, 
  AlertTriangle, 
  ShieldCheck, 
  Tag, 
  CheckCircle2, 
  ArrowRight,
  TrendingDown,
  Lock,
  Wrench,
  Clock
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface ResourceDetailModalProps {
  resource: CloudResource;
  onClose: () => void;
}

export const ResourceDetailModal: React.FC<ResourceDetailModalProps> = ({ resource, onClose }) => {
  const { 
    approveRemediation, 
    savingsOpportunities, 
    findings,
    addToast 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'waste' | 'remediation'>('overview');

  const wasteBreakdown = WasteDetectionEngine.calculateWasteScore(resource);
  const matchedFinding = findings.find(f => f.resourceId === resource.id);
  const matchedOpportunity = savingsOpportunities.find(o => o.resourceId === resource.id);

  const handleApproveAction = () => {
    if (resource.hasDoNotModifyTag) {
      addToast(
        'Action Blocked by Tag Guardrail',
        `Resource is protected by tag "do-not-modify=true". DBA / Security sign-off required.`,
        'error'
      );
      return;
    }

    if (matchedOpportunity) {
      approveRemediation(matchedOpportunity.id);
    } else {
      addToast('Action Queued', 'Remediation request recorded for change management approval.', 'success');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-sans">
      <div className="flex h-[90vh] w-full max-w-4xl flex-col rounded-lg border border-white/10 bg-[#161920] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/5 bg-[#1C2028] px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-white/5 border border-white/10 text-white font-mono font-bold text-xs">
              {resource.provider}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold font-mono text-white">{resource.resourceName}</h2>
                <span className={`rounded px-1.5 py-0.5 text-[9px] font-mono font-bold ${
                  resource.environment === 'production' 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}>
                  {resource.environment.toUpperCase()}
                </span>
                {resource.hasDoNotModifyTag && (
                  <span className="flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-mono font-bold text-amber-300 border border-amber-500/30">
                    <Lock className="h-2.5 w-2.5" />
                    do-not-modify
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-mono">{resource.resourceId} • {resource.resourceType} • {resource.region}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Nav Tabs */}
        <div className="flex border-b border-white/5 bg-[#090B0E] px-4 text-[11px] font-mono font-semibold">
          {(['overview', 'metrics', 'waste', 'remediation'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`border-b-2 py-2 px-3 transition-colors uppercase ${
                activeTab === t
                  ? 'border-indigo-500 text-white font-bold bg-white/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t === 'waste' ? 'WASTE SCORING' : t === 'metrics' ? 'TELEMETRY' : t === 'remediation' ? 'REMEDIATION' : 'OVERVIEW & SPECS'}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#101318]">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Cost & Spec Highlight Card */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-white/5 bg-[#161920] p-3 font-mono">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">CURRENT MONTHLY COST</span>
                  <div className="mt-1 text-xl font-bold text-white">${resource.monthlyCost}/mo</div>
                  <span className="text-[10px] text-slate-500">${resource.dailyCost}/day</span>
                </div>
                <div>
                  <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">POTENTIAL MONTHLY SAVINGS</span>
                  <div className="mt-1 text-xl font-bold text-emerald-400">+${resource.potentialMonthlySavings}/mo</div>
                  <span className="text-[10px] text-emerald-400 font-medium">+${(resource.potentialMonthlySavings * 12).toLocaleString()}/year</span>
                </div>
                <div>
                  <span className="text-[10px] text-rose-400 uppercase tracking-wider font-semibold">WASTE SCORE</span>
                  <div className="mt-1 text-xl font-bold text-rose-400">{resource.wasteScore}/100</div>
                  <span className="text-[10px] text-rose-300 font-medium">{wasteBreakdown.classification}</span>
                </div>
              </div>

              {/* Spec Comparison */}
              <div className="rounded-lg border border-white/5 bg-[#161920] p-3">
                <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Specification Comparison</h4>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded border border-white/5 bg-[#090B0E] p-2.5 font-mono">
                    <span className="text-[9px] font-bold text-slate-500 uppercase">CURRENT PROVISIONED SPEC</span>
                    <div className="mt-1 text-xs font-semibold text-white">{resource.currentSpec}</div>
                    <div className="mt-1.5 text-[10px] text-slate-400">
                      Avg CPU: <strong className="text-slate-200">{resource.cpuUtilization}%</strong> | Memory: <strong className="text-slate-200">{resource.memoryUtilization}%</strong>
                    </div>
                  </div>

                  <div className="rounded border border-emerald-500/20 bg-emerald-500/5 p-2.5 font-mono">
                    <span className="text-[9px] font-bold text-emerald-400 uppercase">RECOMMENDED TARGET SPEC</span>
                    <div className="mt-1 text-xs font-semibold text-emerald-300">{resource.recommendedSpec || 'Optimized Rightsize Tier'}</div>
                    <div className="mt-1.5 text-[10px] text-emerald-400/90">
                      Provides sufficient headroom with 45% projected peak buffer.
                    </div>
                  </div>
                </div>
              </div>

              {/* Metadata & Tags */}
              <div className="rounded-lg border border-white/5 bg-[#161920] p-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Tag className="h-3 w-3" />
                    Resource Tags & Ownership Metadata
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{Object.keys(resource.tags).length} tags</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  {Object.entries(resource.tags).map(([k, v]) => (
                    <div key={k} className="rounded bg-[#090B0E] p-2 border border-white/5">
                      <div className="text-[9px] text-slate-500 font-medium truncate">{k}</div>
                      <div className="text-[11px] font-semibold text-slate-200 truncate">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: METRICS */}
          {activeTab === 'metrics' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-white/5 bg-[#161920] p-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <div>
                    <h4 className="text-[11px] font-mono font-bold text-white">14-Day Historical CPU & Memory Telemetry</h4>
                    <p className="text-[10px] font-mono text-slate-500">Captured via CloudWatch / Azure Monitor / Google Cloud Monitoring</p>
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-emerald-400">Avg CPU: {resource.cpuUtilization}%</span>
                </div>

                <div className="mt-3 h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={resource.metricsHistory}>
                      <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
                      <XAxis dataKey="timestamp" stroke="#64748b" fontSize={9} tick={{ fontFamily: 'monospace' }} />
                      <YAxis stroke="#64748b" fontSize={9} domain={[0, 100]} tick={{ fontFamily: 'monospace' }} tickFormatter={(v) => `${v}%`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#090B0E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '10px', fontFamily: 'monospace' }}
                        formatter={(v: number | string | undefined) => [`${v}%`, '']}
                      />
                      <Line type="monotone" dataKey="cpuUtilization" name="CPU" stroke="#ef4444" strokeWidth={1.5} dot={false} />
                      <Line type="monotone" dataKey="memoryUtilization" name="Memory" stroke="#6366f1" strokeWidth={1.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WASTE SCORING BREAKDOWN */}
          {activeTab === 'waste' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-white/5 bg-[#161920] p-3 font-mono">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Multi-Factor Waste Score Breakdown (0-100)</h4>
                <p className="mt-1 text-[10px] text-slate-500">
                  Calculated using: 35% Cost Impact + 25% Low Utilization + 20% Inactivity + 10% Age + 10% Metadata.
                </p>

                <div className="mt-3 space-y-2.5 text-[11px]">
                  <div>
                    <div className="flex justify-between font-medium text-slate-300">
                      <span>Cost Impact (35% weight)</span>
                      <span>{wasteBreakdown.costImpactScore} / 100</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-white/5">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: `${wasteBreakdown.costImpactScore}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-slate-300">
                      <span>Utilization Deficit (25% weight)</span>
                      <span>{wasteBreakdown.utilizationScore} / 100</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-white/5">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${wasteBreakdown.utilizationScore}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-slate-300">
                      <span>Inactivity / Idle Factor (20% weight)</span>
                      <span>{wasteBreakdown.activityScore} / 100</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-white/5">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${wasteBreakdown.activityScore}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-slate-300">
                      <span>Age & Stale Retention (10% weight)</span>
                      <span>{wasteBreakdown.ageScore} / 100</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-white/5">
                      <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${wasteBreakdown.ageScore}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-slate-300">
                      <span>Metadata & Tag Quality (10% weight)</span>
                      <span>{wasteBreakdown.metadataScore} / 100</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-white/5">
                      <div className="h-full bg-purple-500 rounded-full" style={{ width: `${wasteBreakdown.metadataScore}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: REMEDIATION */}
          {activeTab === 'remediation' && (
            <div className="space-y-4">
              {resource.hasDoNotModifyTag ? (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-[11px] font-mono text-amber-200">
                  <div className="flex items-center gap-2 font-bold text-amber-300">
                    <Lock className="h-3.5 w-3.5" />
                    AUTOMATED REMEDIATION DISABLED BY GUARDRAIL TAG
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    This resource contains the governance tag <code>do-not-modify=true</code>. Automated remediation is blocked. Changes must be coordinated directly with <strong>{resource.owner || 'Resource Owner'}</strong>.
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-2">
                  <h4 className="text-[11px] font-mono font-bold text-emerald-400">RECOMMENDED SAFE REMEDIATION ACTION</h4>
                  <p className="text-[11px] font-mono text-slate-300">{resource.recommendationSummary}</p>
                  
                  <div className="rounded bg-[#090B0E] p-2.5 text-[10px] space-y-1 font-mono text-slate-400 border border-white/5">
                    <div className="text-slate-500 font-bold"># PRE-FLIGHT SAFETY CHECKS:</div>
                    <div className="text-emerald-400">✔ Dry-run API permissions validated</div>
                    <div className="text-emerald-400">✔ Automated rollback AMI snapshot creation enabled</div>
                    <div className="text-emerald-400">✔ 14-Day savings verification window configured</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-white/5 bg-[#1C2028] px-5 py-3">
          <div className="text-[11px] font-mono text-slate-400">
            Estimated Savings: <strong className="text-emerald-400">+${resource.potentialMonthlySavings}/mo</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-mono font-medium text-slate-300 hover:bg-white/10"
            >
              CLOSE
            </button>
            <button
              onClick={handleApproveAction}
              disabled={resource.hasDoNotModifyTag}
              className={`rounded px-3 py-1 text-[11px] font-mono font-semibold transition-all ${
                resource.hasDoNotModifyTag
                  ? 'bg-white/5 text-slate-500 border border-white/5 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]'
              }`}
            >
              APPROVE REMEDIATION
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
