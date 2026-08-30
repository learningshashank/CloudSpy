import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  LayoutDashboard, 
  Cloud, 
  Layers, 
  Trash2, 
  TrendingDown, 
  Wrench, 
  CheckCheck, 
  ShieldAlert, 
  FileText, 
  Users, 
  CreditCard, 
  History, 
  Settings,
  DollarSign,
  Lock
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { 
    findings, 
    savingsOpportunities, 
    remediationActions, 
    governancePolicies,
    totalVerifiedSavingsMonthly,
    totalCustomerNetSavings,
    organization
  } = useApp();

  const pendingApprovalsCount = savingsOpportunities.filter(o => o.status === 'pending_approval' || o.status === 'new').length;
  const criticalFindingsCount = findings.filter(f => f.wasteScore >= 80).length;

  const mainNavItems = [
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'accounts', label: 'Cloud Accounts', icon: Cloud },
    { id: 'resources', label: 'Infrastructure Map', icon: Layers },
    { id: 'findings', label: 'Waste Findings', icon: Trash2, badge: criticalFindingsCount > 0 ? `${criticalFindingsCount} HIGH` : undefined, badgeColor: 'bg-rose-500/20 text-rose-300' },
    { id: 'savings', label: 'Savings Opportunities', icon: TrendingDown, badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount}` : undefined, badgeColor: 'bg-indigo-500/20 text-indigo-300' },
    { id: 'remediation', label: 'Safe Remediation', icon: Wrench },
    { id: 'verification', label: 'Immutable Ledger', icon: CheckCheck },
    { id: 'governance', label: 'Governance & Rules', icon: ShieldAlert },
    { id: 'reports', label: 'Executive Reports', icon: FileText },
  ];

  const adminNavItems = [
    { id: 'team', label: 'Team & RBAC', icon: Users },
    { id: 'billing', label: 'Commercial Ledger', icon: CreditCard },
    { id: 'audit', label: 'Audit Trail', icon: History },
    { id: 'settings', label: 'Org Settings', icon: Settings },
  ];

  return (
    <aside className="flex h-[calc(100vh-3rem)] w-60 flex-col justify-between border-r border-white/5 bg-[#090B0E] p-2 select-none">
      <div className="space-y-4 overflow-y-auto pr-1">
        {/* Main Section */}
        <div>
          <div className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">
            Core Systems
          </div>
          <nav className="space-y-0.5">
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center justify-between rounded px-3 py-1.5 text-[12px] font-mono transition-colors ${
                    isActive
                      ? 'bg-indigo-600/10 text-indigo-400 font-semibold border border-indigo-500/20'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,1)]' : 'bg-slate-600'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`rounded px-1.5 py-0.2 text-[9px] font-mono font-bold ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Administration Section */}
        <div>
          <div className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">
            Governance & Ops
          </div>
          <nav className="space-y-0.5">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-2.5 rounded px-3 py-1.5 text-[12px] font-mono transition-colors ${
                    isActive
                      ? 'bg-indigo-600/10 text-indigo-400 font-semibold border border-indigo-500/20'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,1)]' : 'bg-slate-600'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* System Stability & Verified Savings High Density Widget */}
      <div className="space-y-2 pt-2 border-t border-white/5">
        <div className="p-3 border border-white/5 bg-[#0D0F14] rounded-lg">
          <div className="flex justify-between items-center text-[10px] mb-1.5 font-mono">
            <span className="text-slate-500 uppercase tracking-wider">SYSTEM STABILITY</span>
            <span className="text-emerald-400 font-bold">99.98%</span>
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-[99.9%]"></div>
          </div>
        </div>

        <div className="p-3 border border-white/5 bg-[#0D0F14] rounded-lg text-xs font-mono">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
            <span className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
              Verified Savings
            </span>
            <span className="text-emerald-400 font-bold font-mono">${totalVerifiedSavingsMonthly.toLocaleString()}/mo</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
            <span>Customer Retains:</span>
            <span className="text-slate-300 font-medium">${Math.round(totalCustomerNetSavings).toLocaleString()} ({100 - organization.feePercentage}%)</span>
          </div>
          <div className="mt-2 pt-1.5 border-t border-white/5 flex items-center justify-between text-[9px] text-slate-500">
            <span className="flex items-center gap-1">
              <Lock className="h-2.5 w-2.5 text-indigo-400" />
              <span>SHA-256 LEDGER</span>
            </span>
            <span className="text-emerald-400 font-bold">ACTIVE</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
