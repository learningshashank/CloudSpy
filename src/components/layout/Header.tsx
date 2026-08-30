import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { 
  ShieldCheck, 
  Search, 
  RefreshCw, 
  Sparkles, 
  Bell, 
  Building, 
  CheckCircle2, 
  AlertTriangle, 
  Sliders, 
  Database,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

interface HeaderProps {
  onOpenCopilot: () => void;
  onOpenConnectModal: () => void;
  onToggleLandingPage?: () => void;
  isLandingPage?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onOpenCopilot, 
  onOpenConnectModal,
  onToggleLandingPage,
  isLandingPage 
}) => {
  const { 
    organization, 
    currentRole, 
    setCurrentRole, 
    isDemoMode, 
    setIsDemoMode, 
    triggerCloudScan, 
    isScanning, 
    scanProgress,
    findings,
    savingsOpportunities,
    setSelectedResource,
    resources,
    setActiveTab
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const roleLabels: Record<UserRole, { label: string; badge: string; color: string }> = {
    cto: { label: 'CTO (Alex Rivera)', badge: 'Executive Access', color: 'bg-indigo-600/10 text-indigo-400 border-indigo-500/30' },
    finops_manager: { label: 'FinOps Lead (Marcus Chen)', badge: 'Cost & Savings', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
    devops_sre: { label: 'DevOps / SRE (Devon Vance)', badge: 'Infra & Remediation', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' },
    organization_owner: { label: 'Org Owner (Sarah Jenkins)', badge: 'Admin & Billing', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
    engineering_manager: { label: 'Eng Manager (Elena Rostova)', badge: 'Approvals & Teams', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
    finance: { label: 'Finance (Priya Sharma)', badge: 'ROI & Invoices', color: 'bg-teal-500/10 text-teal-400 border-teal-500/30' },
    auditor: { label: 'Auditor (Robert Vance)', badge: 'Read-Only Audit', color: 'bg-slate-500/10 text-slate-400 border-slate-500/30' },
  };

  const filteredSearchResults = searchQuery.trim().length > 1 ? resources.filter(r => 
    r.resourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.resourceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.recommendationSummary.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 5) : [];

  return (
    <header className="sticky top-0 z-30 flex h-12 w-full items-center justify-between border-b border-white/5 bg-[#090B0E] px-4 md:px-6 select-none">
      {/* Brand & Telemetry Info */}
      <div className="flex items-center gap-6">
        <div 
          onClick={() => {
            if (isLandingPage && onToggleLandingPage) onToggleLandingPage();
            else setActiveTab('overview');
          }}
          className="flex cursor-pointer items-center gap-2 text-white font-bold tracking-tight"
        >
          <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-[10px] text-white font-mono font-bold shadow-[0_0_10px_rgba(99,102,241,0.5)]">
            CW
          </div>
          <span className="text-sm font-bold tracking-tight text-white font-mono">CLOUDWASIE.OS</span>
        </div>

        {/* High Density Current Node / Active Sessions indicators */}
        <div className="hidden xl:flex items-center gap-6 text-[11px]">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-widest text-slate-500 font-medium">Current Node</span>
            <span className="text-white font-mono text-[11px]">US-EAST-B2 // 10.0.4.88</span>
          </div>
          <div className="h-5 w-px bg-white/10"></div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-widest text-slate-500 font-medium">Active Resources</span>
            <span className="text-white font-mono text-[11px]">{resources.length.toLocaleString()}</span>
          </div>
        </div>

        {/* Demo Mode Badge */}
        <div className="hidden lg:flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-mono text-slate-300">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="text-slate-400">MODE:</span>
          <button
            onClick={() => setIsDemoMode(!isDemoMode)}
            className={`font-semibold transition-colors ${isDemoMode ? 'text-amber-400 hover:text-amber-300' : 'text-indigo-400 hover:text-indigo-300'}`}
            title="Click to toggle Demo vs Live mode"
          >
            {isDemoMode ? 'DEMO_DATA' : 'LIVE_AWS_AZURE_GCP'}
          </button>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="relative mx-4 hidden max-w-sm flex-1 md:block">
        <div className="relative flex items-center">
          <Search className="absolute left-2.5 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search resources, findings, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded border border-white/10 bg-[#161920] py-1 pl-8 pr-4 text-[11px] font-mono text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-2 text-xs text-slate-400 hover:text-slate-200"
            >
              ×
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {filteredSearchResults.length > 0 && (
          <div className="absolute left-0 top-full mt-1.5 w-full rounded border border-white/10 bg-[#161920] p-2 shadow-2xl z-50">
            <div className="px-2 py-1 text-[9px] font-semibold font-mono uppercase tracking-widest text-slate-400">
              Matching Resources ({filteredSearchResults.length})
            </div>
            {filteredSearchResults.map(res => (
              <div
                key={res.id}
                onClick={() => {
                  setSelectedResource(res);
                  setSearchQuery('');
                }}
                className="flex cursor-pointer items-center justify-between rounded p-1.5 text-[11px] font-mono hover:bg-white/5 transition-colors"
              >
                <div>
                  <div className="font-medium text-white">{res.resourceName}</div>
                  <div className="text-[10px] text-slate-400">{res.provider} • {res.resourceType}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-emerald-400">${res.monthlyCost}/mo</div>
                  <span className="text-[9px] text-amber-400">Waste: {res.wasteScore}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action Controls & Telemetry Stats */}
      <div className="flex items-center gap-3">
        {/* Refresh Ticker & UTC Stamp */}
        <div className="hidden 2xl:flex items-center gap-3 text-[11px] font-mono text-slate-400">
          <div className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[10px] font-mono text-slate-300">
            REFRESH: 15s
          </div>
          <span className="text-slate-500">UTC: LIVE</span>
        </div>

        {/* Landing toggle button */}
        {onToggleLandingPage && (
          <button
            onClick={onToggleLandingPage}
            className="hidden sm:inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-mono text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            {isLandingPage ? 'DASHBOARD' : 'LANDING'}
          </button>
        )}

        {/* Scan Button */}
        <button
          onClick={() => triggerCloudScan()}
          disabled={isScanning}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-mono font-medium transition-all ${
            isScanning 
              ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-300' 
              : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
          title="Run continuous waste discovery scan across AWS, Azure, GCP"
        >
          <RefreshCw className={`h-3 w-3 ${isScanning ? 'animate-spin text-indigo-400' : ''}`} />
          <span className="hidden sm:inline">{isScanning ? 'SCANNING...' : 'SCAN'}</span>
        </button>

        {/* Copilot Trigger */}
        <button
          onClick={onOpenCopilot}
          className="flex items-center gap-1.5 rounded border border-indigo-500/40 bg-indigo-600/20 px-2.5 py-1 text-[11px] font-mono font-medium text-indigo-300 hover:bg-indigo-600/30 transition-colors"
        >
          <Sparkles className="h-3 w-3 text-indigo-400" />
          <span className="hidden sm:inline">COPILOT AI</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative flex h-7 w-7 items-center justify-center rounded border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Bell className="h-3.5 w-3.5" />
            {savingsOpportunities.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-[8px] font-bold text-black font-mono">
                {savingsOpportunities.length}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-white/10 bg-[#161920] p-3 shadow-2xl z-50">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-[11px] font-mono font-semibold text-white uppercase tracking-wider">Alert Matrix & Actions</span>
                <span className="text-[10px] font-mono text-slate-400">{savingsOpportunities.length} pending</span>
              </div>
              <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto">
                {savingsOpportunities.slice(0, 4).map(opp => (
                  <div 
                    key={opp.id} 
                    onClick={() => {
                      setActiveTab('savings');
                      setShowNotifMenu(false);
                    }}
                    className="cursor-pointer rounded bg-white/5 p-2 text-xs hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between font-medium text-slate-200">
                      <span className="truncate">{opp.title}</span>
                      <span className="text-emerald-400 font-mono shrink-0">+${opp.estimatedMonthlySavings}/mo</span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-slate-400 line-clamp-1">{opp.actionSummary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Role Switcher Pill */}
        <div className="relative">
          <button
            onClick={() => setShowRoleMenu(!showRoleMenu)}
            className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] font-mono font-medium transition-colors ${roleLabels[currentRole].color}`}
          >
            <span className="font-semibold">{roleLabels[currentRole].label.split(' ')[0]}</span>
            <span className="hidden md:inline text-[9px] opacity-80 uppercase font-mono">[{currentRole}]</span>
            <ChevronDown className="h-2.5 w-2.5 opacity-60" />
          </button>

          {showRoleMenu && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-lg border border-white/10 bg-[#161920] p-2 shadow-2xl z-50">
              <div className="px-2 py-1 text-[9px] font-mono font-semibold uppercase tracking-widest text-slate-400 border-b border-white/5 mb-1">
                RBAC Access Matrix
              </div>
              {(Object.keys(roleLabels) as UserRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    setCurrentRole(role);
                    setShowRoleMenu(false);
                  }}
                  className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[11px] font-mono transition-colors ${
                    currentRole === role ? 'bg-indigo-600/20 text-indigo-300 font-semibold' : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div>
                    <div>{roleLabels[role].label}</div>
                    <div className="text-[9px] text-slate-500">{roleLabels[role].badge}</div>
                  </div>
                  {currentRole === role && <CheckCircle2 className="h-3 w-3 text-indigo-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Active Scan Progress Bar */}
      {isScanning && (
        <div className="absolute bottom-0 left-0 h-0.5 w-full bg-white/5">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300 shadow-[0_0_8px_rgba(99,102,241,1)]"
            style={{ width: `${scanProgress.percent}%` }}
          />
        </div>
      )}
    </header>
  );
};
