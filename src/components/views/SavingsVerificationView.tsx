import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SavingsLedgerEntry } from '../../types';
import { 
  CheckCheck, 
  Lock, 
  ShieldCheck, 
  Download, 
  FileText, 
  TrendingDown, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  Activity, 
  Sparkles,
  ExternalLink,
  Search
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

export const SavingsVerificationView: React.FC = () => {
  const { 
    savingsLedger, 
    totalVerifiedSavingsMonthly, 
    totalVerifiedSavingsAnnual, 
    totalPlatformFeeOwed, 
    totalCustomerNetSavings,
    organization,
    addToast 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntryForSignature, setSelectedEntryForSignature] = useState<SavingsLedgerEntry | null>(null);

  // Before vs After Bar Chart Data
  const chartData = savingsLedger.slice(0, 6).map(entry => ({
    name: entry.resourceName.length > 15 ? entry.resourceName.substring(0, 15) + '...' : entry.resourceName,
    baseline: entry.baselineMonthlyCost,
    postCost: entry.postRemediationMonthlyCost,
    saved: entry.verifiedMonthlySavings,
  }));

  const filteredLedger = savingsLedger.filter(l => 
    l.resourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.provider.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExportLedger = () => {
    const jsonStr = JSON.stringify(savingsLedger, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cloudwasteguard_immutable_ledger_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    addToast('Audit Ledger Exported', 'Downloaded complete cryptographic savings ledger in JSON format.', 'success');
  };

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Savings Verification & Ledger</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Cryptographically signed savings proof validating actual billing reductions before fee calculation.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono">
          <button
            onClick={handleExportLedger}
            className="flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/10 transition-colors"
          >
            <Download className="h-3 w-3" />
            <span>EXPORT SIGNED JSON</span>
          </button>
        </div>
      </div>

      {/* Verified Commercial Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono">
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
          <div className="flex items-center justify-between text-emerald-400 text-[10px] uppercase tracking-wider font-semibold">
            <span>Verified Savings</span>
            <CheckCheck className="h-3.5 w-3.5" />
          </div>
          <div className="mt-1 text-xl font-bold text-emerald-300">
            ${totalVerifiedSavingsMonthly.toLocaleString()}/mo
          </div>
          <div className="mt-0.5 text-[9px] text-emerald-400/80 font-medium">
            ${totalVerifiedSavingsAnnual.toLocaleString()} annualized run-rate
          </div>
        </div>

        <div className="rounded-lg border border-white/5 bg-[#161920] p-3">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
            <span>Customer Retains ({100 - organization.feePercentage}%)</span>
            <DollarSign className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <div className="mt-1 text-xl font-bold text-white">
            ${Math.round(totalCustomerNetSavings).toLocaleString()}/mo
          </div>
          <div className="mt-0.5 text-[9px] text-slate-500">
            Direct net bottom-line profit
          </div>
        </div>

        <div className="rounded-lg border border-white/5 bg-[#161920] p-3">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
            <span>Platform Fee ({organization.feePercentage}%)</span>
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="mt-1 text-xl font-bold text-cyan-300">
            ${Math.round(totalPlatformFeeOwed).toLocaleString()}/mo
          </div>
          <div className="mt-0.5 text-[9px] text-slate-500">
            Verified performance fee
          </div>
        </div>

        <div className="rounded-lg border border-white/5 bg-[#161920] p-3">
          <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
            <span>Audit Digest</span>
            <Lock className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div className="mt-1 text-xl font-bold text-white">
            {savingsLedger.length} Records
          </div>
          <div className="mt-0.5 text-[9px] text-emerald-400/80 font-medium">
            100% SHA-256 Signatures
          </div>
        </div>
      </div>

      {/* Before vs After Delta Chart */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3 font-mono">
        <div className="border-b border-white/5 pb-2">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider">Baseline vs. Post-Remediation Cost Verification</h2>
          <p className="text-[10px] text-slate-500 font-sans">Continuous telemetry comparison across 14-day and 30-day verification windows.</p>
        </div>

        <div className="mt-3 h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={9} tick={{ fontFamily: 'monospace' }} />
              <YAxis stroke="#64748b" fontSize={9} tickFormatter={(v) => `$${v}`} tick={{ fontFamily: 'monospace' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#090B0E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '6px', fontSize: '10px', fontFamily: 'monospace' }}
                formatter={(v: number | string | undefined) => [`$${v}/mo`, '']}
              />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '6px', fontFamily: 'monospace' }} />
              <Bar dataKey="baseline" name="Baseline ($/mo)" fill="#64748b" radius={[2, 2, 0, 0]} />
              <Bar dataKey="postCost" name="Post-Change ($/mo)" fill="#6366f1" radius={[2, 2, 0, 0]} />
              <Bar dataKey="saved" name="Verified Savings ($/mo)" fill="#10b981" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Immutable Ledger Table */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3 space-y-3 font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-2">
          <div>
            <h2 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
              <Lock className="h-3.5 w-3.5 text-emerald-400" />
              <span>Immutable Ledger Records</span>
            </h2>
            <p className="text-[10px] text-slate-500 font-sans">Audit-grade records with cryptographic SHA-256 tamper verification signatures.</p>
          </div>

          <div className="relative">
            <Search className="absolute left-2 top-1.5 h-3 w-3 text-slate-400" />
            <input
              type="text"
              placeholder="FILTER LEDGER..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-48 rounded border border-white/10 bg-[#090B0E] py-1 pl-7 pr-2.5 text-[11px] text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="border-b border-white/5 text-[9px] text-slate-400 uppercase tracking-wider bg-[#090B0E]/60">
                <th className="py-2 px-2 font-semibold">Ledger ID</th>
                <th className="py-2 px-2 font-semibold">Resource</th>
                <th className="py-2 px-2 font-semibold">Baseline</th>
                <th className="py-2 px-2 font-semibold">Post-Cost</th>
                <th className="py-2 px-2 font-semibold">Verified Savings</th>
                <th className="py-2 px-2 font-semibold">Platform Fee</th>
                <th className="py-2 px-2 font-semibold">Net Savings</th>
                <th className="py-2 px-2 font-semibold">Digest</th>
                <th className="py-2 px-2 text-right font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredLedger.map((entry) => (
                <tr key={entry.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-2 px-2 font-mono text-[10px] text-slate-400">{entry.id}</td>
                  <td className="py-2 px-2 font-medium text-white">
                    <div>{entry.resourceName}</div>
                    <div className="text-[9px] text-slate-500">{entry.provider} • {entry.verificationWindowDays}d Window</div>
                  </td>
                  <td className="py-2 px-2 text-slate-400">${entry.baselineMonthlyCost}</td>
                  <td className="py-2 px-2 text-slate-300">${entry.postRemediationMonthlyCost}</td>
                  <td className="py-2 px-2 font-bold text-emerald-400">+${entry.verifiedMonthlySavings}</td>
                  <td className="py-2 px-2 text-cyan-300">${entry.platformFee}</td>
                  <td className="py-2 px-2 font-semibold text-white">${entry.customerNetSavings}</td>
                  <td className="py-2 px-2">
                    <button
                      onClick={() => setSelectedEntryForSignature(entry)}
                      className="font-mono text-[10px] text-slate-400 hover:text-emerald-400 truncate max-w-[100px] block"
                      title="Click to view full signature"
                    >
                      {entry.auditSignature.substring(0, 14)}...
                    </button>
                  </td>
                  <td className="py-2 px-2 text-right">
                    <span className="rounded bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                      VERIFIED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Signature Inspector Modal */}
      {selectedEntryForSignature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-sans">
          <div className="w-full max-w-lg rounded-lg border border-white/10 bg-[#161920] p-5 shadow-2xl font-mono">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase">Cryptographic Verification Signature</h3>
              </div>
              <button
                onClick={() => setSelectedEntryForSignature(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="mt-3.5 space-y-2.5 text-[11px]">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold">Record ID:</span>
                <div className="text-slate-200">{selectedEntryForSignature.id}</div>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold">Full SHA-256 Digest Signature:</span>
                <div className="mt-1 break-all rounded bg-[#090B0E] p-2.5 font-mono text-[10px] text-emerald-400 border border-white/5">
                  {selectedEntryForSignature.auditSignature}
                </div>
              </div>

              <div className="rounded bg-[#090B0E] p-2.5 border border-white/5 space-y-1 text-slate-300 text-[10px]">
                <div>Resource: <strong className="text-white">{selectedEntryForSignature.resourceName}</strong></div>
                <div>Baseline Cost: <strong>${selectedEntryForSignature.baselineMonthlyCost}/mo</strong></div>
                <div>Post-Remediation Cost: <strong>${selectedEntryForSignature.postRemediationMonthlyCost}/mo</strong></div>
                <div>Verified Savings: <strong className="text-emerald-400">+${selectedEntryForSignature.verifiedMonthlySavings}/mo</strong></div>
                <div>Verified Timestamp: <strong className="text-slate-400">{new Date(selectedEntryForSignature.verifiedAt).toLocaleString()}</strong></div>
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-white/5 pt-2.5">
              <button
                onClick={() => setSelectedEntryForSignature(null)}
                className="rounded border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-medium text-slate-300 hover:bg-white/10"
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
