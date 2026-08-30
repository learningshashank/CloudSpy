import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { OverviewView } from './components/views/OverviewView';
import { CloudAccountsView } from './components/views/CloudAccountsView';
import { ResourceExplorerView } from './components/views/ResourceExplorerView';
import { WasteFindingsView } from './components/views/WasteFindingsView';
import { SavingsOpportunitiesView } from './components/views/SavingsOpportunitiesView';
import { RemediationCenterView } from './components/views/RemediationCenterView';
import { SavingsVerificationView } from './components/views/SavingsVerificationView';
import { GovernanceView } from './components/views/GovernanceView';
import { ReportsView } from './components/views/ReportsView';
import { BillingView } from './components/views/BillingView';
import { AuditLogView } from './components/views/AuditLogView';
import { TeamView } from './components/views/TeamView';
import { OrganizationSettingsView } from './components/views/OrganizationSettingsView';
import { CloudWasteCopilot } from './components/views/CloudWasteCopilot';
import { LandingPageView } from './components/views/LandingPageView';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { activeTab, setActiveTab, toasts, removeToast } = useApp();
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isLandingView, setIsLandingView] = useState(false);

  if (isLandingView) {
    return <LandingPageView onEnterApp={() => setIsLandingView(false)} />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewView />;
      case 'accounts':
        return <CloudAccountsView />;
      case 'resources':
        return <ResourceExplorerView />;
      case 'findings':
        return <WasteFindingsView />;
      case 'savings':
        return <SavingsOpportunitiesView />;
      case 'remediation':
        return <RemediationCenterView />;
      case 'verification':
        return <SavingsVerificationView />;
      case 'governance':
        return <GovernanceView />;
      case 'reports':
        return <ReportsView />;
      case 'billing':
        return <BillingView />;
      case 'audit':
        return <AuditLogView />;
      case 'team':
        return <TeamView />;
      case 'settings':
        return <OrganizationSettingsView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0F1115] text-[#94A3B8] selection:bg-indigo-600 selection:text-white font-sans text-[13px]">
      {/* Top Header */}
      <Header
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onOpenConnectModal={() => setActiveTab('accounts')}
        onToggleLandingPage={() => setIsLandingView(true)}
        isLandingPage={isLandingView}
      />

      {/* Main App Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Content View Container */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#0F1115]">
          <div className="max-w-[1400px] mx-auto">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* FinOps AI Copilot Drawer */}
      <CloudWasteCopilot
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
      />

      {/* Global Toast Notifications Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start justify-between rounded-lg border border-white/10 bg-[#161920] p-3.5 shadow-2xl backdrop-blur-md transition-all text-xs"
          >
            <div className="flex items-start gap-2.5">
              {toast.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />}
              {toast.type === 'error' && <AlertCircle className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />}
              {toast.type === 'info' && <Info className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />}
              {toast.type === 'warning' && <AlertCircle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />}
              <div>
                <div className="font-bold text-white">{toast.title}</div>
                <p className="text-slate-300 mt-0.5 leading-relaxed font-mono text-[11px]">{toast.message}</p>
                <span className="text-[10px] font-mono text-slate-500 mt-1 block">{toast.timestamp}</span>
              </div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-500 hover:text-slate-300 transition-colors p-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}

export default App;
