import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  History, 
  Search, 
  Filter, 
  ShieldCheck, 
  Download, 
  Clock, 
  User, 
  Terminal,
  Lock,
  ArrowRight
} from 'lucide-react';

export const AuditLogView: React.FC = () => {
  const { auditLogs, addToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const filteredLogs = auditLogs.filter(log => {
    if (categoryFilter !== 'ALL' && log.category !== categoryFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        (log.resourceName && log.resourceName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleExportLogs = () => {
    const jsonStr = JSON.stringify(auditLogs, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cloudwasteguard_audit_log_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    addToast('Audit Log Exported', 'Downloaded complete security audit trail.', 'success');
  };

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Security & Execution Audit Log</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Cryptographically timestamped audit trail recording discovery scans, policy changes, and execution events.
          </p>
        </div>

        <button
          onClick={handleExportLogs}
          className="flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-200 hover:bg-white/10 transition-colors"
        >
          <Download className="h-3 w-3" />
          <span>EXPORT AUDIT JSON</span>
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-2 font-mono text-[11px]">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2 h-3 w-3 text-slate-400" />
          <input
            type="text"
            placeholder="FILTER ACTION, USER, RESOURCE, IP..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded border border-white/10 bg-[#090B0E] py-1.5 pl-7 pr-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none text-[11px]"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded border border-white/10 bg-[#090B0E] py-1.5 px-2.5 text-slate-200 focus:border-indigo-500 focus:outline-none text-[11px] uppercase"
        >
          <option value="ALL">All Categories</option>
          <option value="remediation">Remediation Executions</option>
          <option value="approval">Approvals & Sign-offs</option>
          <option value="policy">Policy & Guardrails</option>
          <option value="cloud_account">Cloud Accounts</option>
          <option value="billing">Billing & Pricing</option>
        </select>
      </div>

      {/* Audit Log Table */}
      <div className="rounded-lg border border-white/5 bg-[#161920] overflow-hidden font-mono">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="border-b border-white/5 bg-[#090B0E]/80 text-[9px] text-slate-400 uppercase tracking-wider">
                <th className="py-2 px-3 font-semibold">Timestamp</th>
                <th className="py-2 px-2.5 font-semibold">User & Role</th>
                <th className="py-2 px-2.5 font-semibold">Action</th>
                <th className="py-2 px-2.5 font-semibold">Category</th>
                <th className="py-2 px-2.5 font-semibold">Event Details</th>
                <th className="py-2 px-2.5 font-semibold">IP Address</th>
                <th className="py-2 px-3 text-right font-semibold">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-2 px-3 text-slate-400 font-mono text-[10px] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2 px-2.5">
                    <div className="font-semibold text-white">{log.userName}</div>
                    <div className="text-[9px] text-slate-500 uppercase">{log.userRole}</div>
                  </td>
                  <td className="py-2 px-2.5 font-mono font-bold text-indigo-300">
                    {log.action}
                  </td>
                  <td className="py-2 px-2.5">
                    <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[9px] text-slate-300 uppercase">
                      {log.category}
                    </span>
                  </td>
                  <td className="py-2 px-2.5 text-slate-300 max-w-xs font-sans text-[11px]">
                    <div>{log.details}</div>
                    {log.beforeState && (
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Diff: {log.beforeState} → {log.afterState}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-2.5 text-slate-400 font-mono text-[10px]">
                    {log.ipAddress}
                  </td>
                  <td className="py-2 px-3 text-right">
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      log.result === 'success'
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                    }`}>
                      {log.result.toUpperCase()}
                    </span>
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
