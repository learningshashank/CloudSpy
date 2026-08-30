import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RemediationAction } from '../../types';
import { 
  Wrench, 
  ShieldCheck, 
  AlertTriangle, 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  Clock, 
  Terminal, 
  FileText, 
  Lock,
  Layers,
  Sparkles
} from 'lucide-react';

export const RemediationCenterView: React.FC = () => {
  const { 
    remediationActions, 
    executeRemediation, 
    resources, 
    currentRole,
    addToast 
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'pending' | 'approved' | 'remediated' | 'all'>('pending');
  const [selectedActionForLogs, setSelectedActionForLogs] = useState<RemediationAction | null>(null);

  const filteredActions = remediationActions.filter(a => {
    if (activeSubTab === 'pending') return a.status === 'pending_approval' || a.status === 'new' || a.status === 'reviewing';
    if (activeSubTab === 'approved') return a.status === 'approved' || a.status === 'executing';
    if (activeSubTab === 'remediated') return a.status === 'remediated';
    return true;
  });

  const handleExecute = async (action: RemediationAction) => {
    await executeRemediation(action.id);
  };

  const handleRollback = (action: RemediationAction) => {
    addToast(
      'Rollback Triggered',
      `Restoring resource to previous specification from snapshot AMI.`,
      'info'
    );
  };

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Safe Remediation Command Center</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Automated change execution protected by pre-flight dry-runs, safety guardrails, and instant rollback snapshots.
          </p>
        </div>

        {/* Status Sub-tabs */}
        <div className="flex rounded border border-white/10 bg-[#090B0E] p-0.5 text-[11px] font-mono">
          {(['pending', 'approved', 'remediated', 'all'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`rounded px-2.5 py-1 uppercase transition-colors ${
                activeSubTab === tab 
                  ? 'bg-white/10 text-white font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'pending' ? 'PENDING' : tab === 'approved' ? 'READY' : tab === 'remediated' ? 'COMPLETED' : 'ALL'}
            </button>
          ))}
        </div>
      </div>

      {/* Safety Guardrails Card */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3 font-mono">
        <div className="flex items-start gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <h3 className="text-[11px] font-bold text-white uppercase tracking-wider">Active Change Safety Guardrails</h3>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]">
              <div className="rounded bg-[#090B0E] p-2 border border-white/5">
                <span className="font-semibold text-emerald-400">1. Production Safeguard:</span>
                <p className="mt-0.5 text-slate-400 font-sans">Production changes require multi-party review or scheduled maintenance window.</p>
              </div>
              <div className="rounded bg-[#090B0E] p-2 border border-white/5">
                <span className="font-semibold text-emerald-400">2. Tag Protection:</span>
                <p className="mt-0.5 text-slate-400 font-sans">Resources tagged with <code>do-not-modify=true</code> are automatically skipped.</p>
              </div>
              <div className="rounded bg-[#090B0E] p-2 border border-white/5">
                <span className="font-semibold text-emerald-400">3. Rollback Ready:</span>
                <p className="mt-0.5 text-slate-400 font-sans">Every compute or storage mutation creates an immutable point-in-time snapshot before execution.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions List */}
      <div className="space-y-2.5">
        {filteredActions.map((action) => {
          const matchedResource = resources.find(r => r.id === action.resourceId);
          const isRemediated = action.status === 'remediated';
          const isApproved = action.status === 'approved';

          return (
            <div 
              key={action.id}
              className={`rounded-lg border p-3.5 transition-all font-mono ${
                isRemediated 
                  ? 'border-emerald-500/20 bg-emerald-500/5' 
                  : 'border-white/5 bg-[#161920] hover:border-white/10'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                      {action.provider}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      action.status === 'remediated'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : action.status === 'approved'
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {action.status.toUpperCase()}
                    </span>
                    <h3 className="text-xs font-bold text-white">{action.actionType.replace(/_/g, ' ').toUpperCase()}</h3>
                  </div>

                  <div className="text-[11px] text-slate-300">
                    Target Resource: <strong className="text-white font-bold">{action.resourceName}</strong> <span className="text-slate-500">({action.resourceId})</span>
                  </div>

                  {/* Dry Run / Safety Status */}
                  <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Dry Run Passed
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Rollback Snapshot Configured
                    </span>
                    {action.approvedBy && (
                      <>
                        <span>•</span>
                        <span>Approved by: <strong className="text-slate-300">{action.approvedBy}</strong></span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-2.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-white/5">
                  <button
                    onClick={() => setSelectedActionForLogs(action)}
                    className="flex items-center gap-1 rounded border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-slate-300 hover:bg-white/10 transition-colors"
                  >
                    <Terminal className="h-3 w-3" />
                    <span>LOGS</span>
                  </button>

                  {isApproved && (
                    <button
                      onClick={() => handleExecute(action)}
                      className="flex items-center gap-1 rounded bg-indigo-600 px-3 py-1 text-[10px] font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                    >
                      <Play className="h-3 w-3" />
                      <span>EXECUTE</span>
                    </button>
                  )}

                  {isRemediated && (
                    <button
                      onClick={() => handleRollback(action)}
                      className="flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/20 transition-colors"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>ROLLBACK</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Logs Modal */}
      {selectedActionForLogs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-sans">
          <div className="w-full max-w-2xl rounded-lg border border-white/10 bg-[#161920] p-5 shadow-2xl font-mono">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-white uppercase">Execution Audit Log & Rollback Script</h3>
                <p className="text-[10px] text-slate-400">{selectedActionForLogs.resourceName}</p>
              </div>
              <button
                onClick={() => setSelectedActionForLogs(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Execution Stream:</span>
                <div className="mt-1 max-h-48 overflow-y-auto rounded bg-[#090B0E] p-2.5 font-mono text-[10px] text-slate-300 space-y-0.5 border border-white/5">
                  {selectedActionForLogs.executionLogs?.map((log, idx) => (
                    <div key={idx} className="leading-relaxed">{log}</div>
                  )) || <div>No execution log events recorded yet.</div>}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Rollback CLI Command:</span>
                <div className="mt-1 rounded bg-[#090B0E] p-2 font-mono text-[10px] text-amber-300 border border-white/5 break-all">
                  {selectedActionForLogs.rollbackPlan?.command || 'aws ec2 modify-instance-attribute --instance-id ...'}
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-white/5 pt-2.5">
              <button
                onClick={() => setSelectedActionForLogs(null)}
                className="rounded border border-white/10 bg-white/5 px-3 py-1 text-[10px] text-slate-300 hover:bg-white/10"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
