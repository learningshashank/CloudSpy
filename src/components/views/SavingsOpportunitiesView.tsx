import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SavingsOpportunity } from '../../types';
import { 
  TrendingDown, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  ShieldAlert, 
  Clock, 
  Filter, 
  ArrowRight, 
  Lock,
  Layers
} from 'lucide-react';

export const SavingsOpportunitiesView: React.FC = () => {
  const { 
    savingsOpportunities, 
    approveRemediation, 
    rejectRemediation, 
    currentRole, 
    resources, 
    setSelectedResource,
    addToast 
  } = useApp();

  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [rejectModalOpp, setRejectModalOpp] = useState<SavingsOpportunity | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filteredOpportunities = savingsOpportunities.filter(o => {
    if (priorityFilter !== 'ALL' && o.priorityLevel !== priorityFilter) return false;
    return true;
  });

  const handleApprove = (opp: SavingsOpportunity) => {
    const resource = resources.find(r => r.id === opp.resourceId);
    if (resource?.hasDoNotModifyTag) {
      addToast(
        'Approval Blocked by Guardrail',
        `Resource has do-not-modify=true tag. Please clear tag before approving automated remediation.`,
        'error'
      );
      return;
    }

    approveRemediation(opp.id);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalOpp) return;
    rejectRemediation(rejectModalOpp.id, rejectReason);
    setRejectModalOpp(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Savings Opportunities & Backlog</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Continuous algorithmic prioritization ranking cost impact against execution complexity, confidence, and risk.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded border border-white/10 bg-[#090B0E] py-1 px-2.5 text-[11px] font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">ALL PRIORITIES ({savingsOpportunities.length})</option>
            <option value="CRITICAL">CRITICAL ROI</option>
            <option value="HIGH">HIGH ROI</option>
            <option value="MEDIUM">MEDIUM ROI</option>
          </select>
        </div>
      </div>

      {/* Prioritization Formula Legend */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3 text-[11px] font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            <span className="font-semibold text-white">PRIORITIZATION FORMULA:</span>
            <span className="text-indigo-300">
              Rank Score = (Monthly Savings × Confidence × Safety Weight) / Effort
            </span>
          </div>
          <span className="text-slate-400 text-[10px]">PERSONA: <strong className="text-indigo-400">{currentRole.toUpperCase()}</strong></span>
        </div>
      </div>

      {/* Opportunities List */}
      <div className="space-y-2.5">
        {filteredOpportunities.map((opp) => {
          const matchedResource = resources.find(r => r.id === opp.resourceId);
          const isApproved = opp.status === 'approved' || opp.status === 'remediated';

          return (
            <div 
              key={opp.id}
              className={`rounded-lg border p-3.5 transition-all font-mono ${
                isApproved 
                  ? 'border-emerald-500/20 bg-emerald-500/5' 
                  : 'border-white/5 bg-[#161920] hover:border-white/10'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      opp.priorityLevel === 'CRITICAL'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : opp.priorityLevel === 'HIGH'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    }`}>
                      {opp.priorityLevel}
                    </span>
                    <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                      {opp.provider}
                    </span>
                    <h3 className="text-xs font-bold text-white">{opp.title}</h3>
                  </div>

                  <p className="text-[11px] text-slate-300 font-sans leading-relaxed">{opp.actionSummary}</p>

                  <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-500 pt-0.5">
                    <span>Target: <strong className="text-slate-200">{opp.resourceName}</strong></span>
                    <span>•</span>
                    <span>Complexity: <strong className="text-slate-200 uppercase">{opp.complexity}</strong></span>
                    <span>•</span>
                    <span>Risk: <strong className="text-slate-200 uppercase">{opp.riskLevel}</strong></span>
                    <span>•</span>
                    <span>Score: <strong className="text-indigo-400">{opp.priorityScore}/100</strong></span>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/5">
                  <div className="text-left lg:text-right">
                    <div className="text-[9px] text-slate-500 uppercase">ESTIMATED SAVINGS</div>
                    <div className="text-sm font-bold text-emerald-400">+${opp.estimatedMonthlySavings}/mo</div>
                    <span className="text-[9px] text-emerald-400/80 font-semibold">+${opp.estimatedAnnualSavings.toLocaleString()}/yr</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isApproved ? (
                      <div className="flex items-center gap-1 rounded bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        <span>{opp.status.toUpperCase()}</span>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => setRejectModalOpp(opp)}
                          className="rounded border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
                        >
                          DISMISS
                        </button>
                        <button
                          onClick={() => handleApprove(opp)}
                          className="rounded bg-indigo-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                        >
                          APPROVE
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dismiss / Reject Modal */}
      {rejectModalOpp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-sans">
          <div className="w-full max-w-md rounded-lg border border-white/10 bg-[#161920] p-5 shadow-2xl font-mono">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Dismiss Savings Opportunity</h3>
            <p className="mt-1 text-[11px] text-slate-400 font-sans">
              Provide a reason to train the detection engine and suppress false-positive alerts.
            </p>

            <form onSubmit={handleConfirmReject} className="mt-3.5 space-y-3">
              <div>
                <label className="block text-[10px] font-medium uppercase text-slate-400">Dismissal Reason</label>
                <select
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-[11px] text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Expected traffic spike next quarter">Expected traffic spike next quarter</option>
                  <option value="Disaster Recovery hot-standby resource">Disaster Recovery hot-standby resource</option>
                  <option value="Vendor licensing restriction requires large spec">Vendor licensing restriction requires large spec</option>
                  <option value="Decommission scheduled in 30 days">Decommission scheduled in 30 days</option>
                  <option value="Other / False Positive">Other / False Positive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setRejectModalOpp(null)}
                  className="rounded border border-white/10 bg-white/5 px-3 py-1 text-[10px] text-slate-300 hover:bg-white/10"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="rounded bg-rose-600 px-3 py-1 text-[10px] font-semibold text-white hover:bg-rose-500 transition-colors"
                >
                  CONFIRM DISMISSAL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
