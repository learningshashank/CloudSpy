import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GovernancePolicy, PolicyCategory, SeverityLevel } from '../../types';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Plus, 
  ToggleLeft, 
  ToggleRight, 
  AlertTriangle, 
  CheckCircle2, 
  Sliders, 
  FileText,
  Lock,
  Layers,
  ArrowRight
} from 'lucide-react';

export const GovernanceView: React.FC = () => {
  const { 
    governancePolicies, 
    policyViolations, 
    governanceBreakdown, 
    togglePolicy, 
    createGovernancePolicy, 
    addToast 
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [policyName, setPolicyName] = useState('');
  const [policyCategory, setPolicyCategory] = useState<PolicyCategory>('idle_time');
  const [thresholdVal, setThresholdVal] = useState<number>(10);
  const [thresholdUnit, setThresholdUnit] = useState<string>('%');
  const [severity, setSeverity] = useState<SeverityLevel>('medium');
  const [action, setAction] = useState<GovernancePolicy['action']>('create_recommendation');

  const handleCreatePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyName) {
      addToast('Validation Error', 'Please enter a policy name.', 'error');
      return;
    }

    createGovernancePolicy({
      name: policyName,
      category: policyCategory,
      thresholdValue: thresholdVal,
      thresholdUnit,
      severity,
      action,
      condition: `Trigger when ${policyCategory} exceeds ${thresholdVal}${thresholdUnit}`,
    });

    setShowCreateModal(false);
    setPolicyName('');
  };

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Governance & Guardrail Policies</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Define infrastructure cost policies, mandatory tagging rules, and automated safety thresholds.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-1.5 rounded bg-indigo-600 px-3 py-1 text-[11px] font-mono font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>NEW POLICY</span>
        </button>
      </div>

      {/* 5-Pillar Governance Score Breakdown */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3.5 shadow-lg font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-base">
              {governanceBreakdown.overallScore}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold text-white uppercase">Overall Governance Health Score</h3>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                  {governanceBreakdown.ratingLabel.toUpperCase()}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-sans">Continuous weighted evaluation across 5 FinOps infrastructure pillars.</p>
            </div>
          </div>
        </div>

        {/* 5 Progress Bars */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-[10px]">
          <div className="rounded bg-[#090B0E] p-2 border border-white/5">
            <div className="flex justify-between font-semibold text-slate-300">
              <span className="text-slate-500 uppercase">Tags</span>
              <span className="text-emerald-400 font-bold">{governanceBreakdown.tagCompliancePercent}%</span>
            </div>
            <div className="mt-1.5 h-1 w-full rounded-full bg-white/5">
              <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${governanceBreakdown.tagCompliancePercent}%` }} />
            </div>
          </div>

          <div className="rounded bg-[#090B0E] p-2 border border-white/5">
            <div className="flex justify-between font-semibold text-slate-300">
              <span className="text-slate-500 uppercase">Idle CPU</span>
              <span className="text-emerald-400 font-bold">{governanceBreakdown.idleResourceCompliancePercent}%</span>
            </div>
            <div className="mt-1.5 h-1 w-full rounded-full bg-white/5">
              <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${governanceBreakdown.idleResourceCompliancePercent}%` }} />
            </div>
          </div>

          <div className="rounded bg-[#090B0E] p-2 border border-white/5">
            <div className="flex justify-between font-semibold text-slate-300">
              <span className="text-slate-500 uppercase">Owners</span>
              <span className="text-amber-400 font-bold">{governanceBreakdown.ownershipCompliancePercent}%</span>
            </div>
            <div className="mt-1.5 h-1 w-full rounded-full bg-white/5">
              <div className="h-full bg-amber-400 rounded-full" style={{ width: `${governanceBreakdown.ownershipCompliancePercent}%` }} />
            </div>
          </div>

          <div className="rounded bg-[#090B0E] p-2 border border-white/5">
            <div className="flex justify-between font-semibold text-slate-300">
              <span className="text-slate-500 uppercase">Guardrails</span>
              <span className="text-emerald-400 font-bold">{governanceBreakdown.securityCompliancePercent}%</span>
            </div>
            <div className="mt-1.5 h-1 w-full rounded-full bg-white/5">
              <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${governanceBreakdown.securityCompliancePercent}%` }} />
            </div>
          </div>

          <div className="rounded bg-[#090B0E] p-2 border border-white/5">
            <div className="flex justify-between font-semibold text-slate-300">
              <span className="text-slate-500 uppercase">Waste Cap</span>
              <span className="text-emerald-400 font-bold">{governanceBreakdown.costGovernancePercent}%</span>
            </div>
            <div className="mt-1.5 h-1 w-full rounded-full bg-white/5">
              <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${governanceBreakdown.costGovernancePercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Active Policies Table */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3.5 space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">Active Policy Rules ({governancePolicies.length})</h2>
          <span className="text-[10px] text-slate-500">Evaluated every 60 minutes</span>
        </div>

        <div className="space-y-2">
          {governancePolicies.map((policy) => (
            <div 
              key={policy.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded border border-white/5 bg-[#090B0E] p-3"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                    policy.severity === 'critical' 
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                      : policy.severity === 'high' 
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                      : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}>
                    {policy.severity.toUpperCase()}
                  </span>
                  <h4 className="text-xs font-bold text-white">{policy.name}</h4>
                  <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[9px] text-slate-400 uppercase">
                    {policy.category.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">{policy.description}</p>
                <div className="text-[10px] text-slate-500">
                  Condition: <code>{policy.condition}</code> • Scope: {policy.environmentScope.join(', ')}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => togglePolicy(policy.id)}
                  className={`flex items-center gap-1.5 text-[11px] font-semibold transition-colors ${
                    policy.enabled ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {policy.enabled ? (
                    <>
                      <ToggleRight className="h-4 w-4 text-emerald-400" />
                      <span>ENABLED</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-4 w-4 text-slate-500" />
                      <span>DISABLED</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Violations List */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3.5 space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <h2 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider text-rose-300">
            <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
            <span>Active Policy Violations ({policyViolations.length})</span>
          </h2>
        </div>

        <div className="space-y-2">
          {policyViolations.map((v) => (
            <div key={v.id} className="rounded border border-rose-500/20 bg-rose-500/5 p-3 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-rose-300">{v.policyName}</span>
                <span className="text-[9px] text-rose-400 font-mono">{v.detectedAt}</span>
              </div>
              <div className="mt-1 text-slate-300">
                Resource: <strong>{v.resourceName}</strong> ({v.provider} • {v.environment})
              </div>
              <div className="mt-0.5 text-slate-400 font-sans">{v.details}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Policy Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-sans">
          <div className="w-full max-w-lg rounded-lg border border-white/10 bg-[#161920] p-5 shadow-2xl font-mono">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Create Governance Policy</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePolicy} className="mt-3.5 space-y-3 text-[11px]">
              <div>
                <label className="block text-[10px] uppercase text-slate-400 font-semibold">Policy Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flag EC2 CPU < 5% for > 14 Days"
                  value={policyName}
                  onChange={(e) => setPolicyName(e.target.value)}
                  className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] uppercase text-slate-400 font-semibold">Category</label>
                  <select
                    value={policyCategory}
                    onChange={(e) => setPolicyCategory(e.target.value as PolicyCategory)}
                    className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                  >
                    <option value="idle_time">Idle Time</option>
                    <option value="tagging">Mandatory Tagging</option>
                    <option value="snapshot_retention">Snapshot Retention</option>
                    <option value="cost_threshold">Cost Threshold</option>
                    <option value="instance_generation">Instance Generation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-slate-400 font-semibold">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                    className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] uppercase text-slate-400 font-semibold">Threshold Value</label>
                  <input
                    type="number"
                    value={thresholdVal}
                    onChange={(e) => setThresholdVal(Number(e.target.value))}
                    className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-slate-400 font-semibold">Threshold Unit</label>
                  <select
                    value={thresholdUnit}
                    onChange={(e) => setThresholdUnit(e.target.value)}
                    className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                  >
                    <option value="%">% (Percent)</option>
                    <option value="days">Days</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded border border-white/10 bg-white/5 px-3 py-1 text-[10px] text-slate-300 hover:bg-white/10"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="rounded bg-indigo-600 px-3 py-1 text-[10px] font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                >
                  SAVE & ENABLE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
