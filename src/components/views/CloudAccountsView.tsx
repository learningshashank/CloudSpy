import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CloudProvider, CloudAccount } from '../../types';
import { PROVIDER_ADAPTERS } from '../../services/providerAdapters';
import { 
  Cloud, 
  Plus, 
  CheckCircle2, 
  RefreshCw, 
  ShieldCheck, 
  Copy, 
  Terminal, 
  ExternalLink, 
  AlertCircle,
  FileCode,
  Key,
  Layers,
  DollarSign
} from 'lucide-react';

export const CloudAccountsView: React.FC = () => {
  const { 
    cloudAccounts, 
    triggerCloudScan, 
    connectCloudAccount, 
    isScanning, 
    scanProgress,
    addToast
  } = useApp();

  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<CloudProvider>('AWS');
  const [accountName, setAccountName] = useState('');
  const [accountId, setAccountId] = useState('');
  const [roleArn, setRoleArn] = useState('');
  const [copiedTab, setCopiedTab] = useState<string | null>(null);
  const [activeCodeTab, setActiveCodeTab] = useState<'cloudformation' | 'terraform' | 'json'>('cloudformation');

  const externalId = `cwg-org-984210349128`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(label);
    addToast('Copied to Clipboard', `Copied ${label} to clipboard.`, 'info');
    setTimeout(() => setCopiedTab(null), 2000);
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName || !accountId) {
      addToast('Validation Error', 'Please provide an account name and ID/ARN.', 'error');
      return;
    }

    await connectCloudAccount({
      provider: selectedProvider,
      name: accountName,
      accountId,
      roleArnOrId: roleArn || `arn:aws:iam::${accountId}:role/CloudWasteGuard-DiscoveryRole`,
      regions: ['us-east-1', 'us-west-2'],
    });

    setShowConnectModal(false);
    setAccountName('');
    setAccountId('');
    setRoleArn('');
  };

  const awsAdapter = PROVIDER_ADAPTERS['AWS'];
  const cfTemplate = awsAdapter.generateCloudFormationTemplate(externalId);
  const tfTemplate = awsAdapter.generateTerraformModule(accountId || '984210349128', ['us-east-1', 'us-west-2']);
  const jsonPolicy = awsAdapter.generateAssumeRolePolicy(accountId || '984210349128', externalId);

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Connected Cloud Accounts</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Least-privilege AssumeRole, Service Principal, and Service Account integrations for continuous waste monitoring.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono">
          <button
            onClick={() => triggerCloudScan()}
            disabled={isScanning}
            className="flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/10 transition-colors"
          >
            <RefreshCw className={`h-3 w-3 ${isScanning ? 'animate-spin text-cyan-400' : ''}`} />
            <span>{isScanning ? 'SCANNING...' : 'SYNC ACCOUNTS'}</span>
          </button>
          <button
            onClick={() => setShowConnectModal(true)}
            className="flex items-center gap-1.5 rounded bg-indigo-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>CONNECT ACCOUNT</span>
          </button>
        </div>
      </div>

      {/* Account Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
        {cloudAccounts.map(account => (
          <div 
            key={account.id}
            className="rounded-lg border border-white/5 bg-[#161920] p-3.5 shadow-lg flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[9px] font-bold text-white tracking-wide">
                  {account.provider}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {account.status.toUpperCase()}
                </span>
              </div>

              <h3 className="mt-2.5 text-xs font-bold text-white truncate uppercase">{account.name}</h3>
              <p className="mt-0.5 text-[10px] text-slate-400 font-mono truncate">{account.accountId}</p>

              <div className="mt-3 space-y-1.5 border-t border-white/5 pt-2 text-[10px]">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="uppercase text-slate-500">Auth Method:</span>
                  <span className="font-medium text-slate-200">{account.authType.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="uppercase text-slate-500">Regions:</span>
                  <span className="font-medium text-slate-200">{account.regions.join(', ')}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="uppercase text-slate-500">Assets:</span>
                  <span className="font-medium text-slate-200">{account.resourceCount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="uppercase text-slate-500">Monthly Spend:</span>
                  <span className="font-bold text-white">${account.monthlySpend.toLocaleString()}/mo</span>
                </div>
                <div className="flex items-center justify-between text-rose-400">
                  <span className="uppercase text-rose-500/80">Identified Waste:</span>
                  <span className="font-bold text-rose-300">${account.identifiedWaste.toLocaleString()}/mo</span>
                </div>
              </div>
            </div>

            <div className="mt-3 border-t border-white/5 pt-2 flex items-center justify-between text-[10px] text-slate-500">
              <span>Last: {new Date(account.lastScanAt).toLocaleTimeString()}</span>
              <button
                onClick={() => triggerCloudScan(account.id)}
                disabled={isScanning}
                className="font-semibold text-cyan-400 hover:text-cyan-300 transition-colors uppercase"
              >
                SCAN NOW
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Security & Least-Privilege Architecture Note */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3 font-mono">
        <div className="flex items-start gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-[11px] font-bold text-white uppercase">Security & Zero Long-Lived Key Architecture</h4>
            <p className="mt-0.5 text-[10px] text-slate-400 font-sans leading-relaxed">
              CloudWasteGuard operates strictly through temporary STS AssumeRole credentials on AWS, Reader Service Principals on Azure, and bounded Service Accounts on GCP. We never ask for or store static root or admin access keys. All discovery calls execute read-only metadata lookups via AWS Cost Explorer, CloudWatch, and Resource Descriptors.
            </p>
          </div>
        </div>
      </div>

      {/* Connect Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-sans">
          <div className="w-full max-w-2xl rounded-lg border border-white/10 bg-[#161920] p-5 shadow-2xl font-mono">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <div>
                <h3 className="text-xs font-bold uppercase text-white">Connect New Cloud Account</h3>
                <p className="text-[10px] text-slate-400 font-sans">Establish read-only discovery using infrastructure-as-code or IAM trust.</p>
              </div>
              <button
                onClick={() => setShowConnectModal(false)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            {/* Provider Tabs */}
            <div className="mt-3 flex gap-1.5 border-b border-white/5 pb-2.5">
              {(['AWS', 'AZURE', 'GCP'] as CloudProvider[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedProvider(p)}
                  className={`rounded px-2.5 py-1 text-[10px] font-semibold uppercase transition-colors ${
                    selectedProvider === p 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {p === 'AWS' ? 'AWS (AssumeRole)' : p === 'AZURE' ? 'Azure (Service Principal)' : 'GCP (Service Account)'}
                </button>
              ))}
            </div>

            <form onSubmit={handleConnectSubmit} className="mt-3 space-y-3 text-[11px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] uppercase text-slate-400 font-semibold">Account Friendly Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AWS Production Workloads"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-slate-400 font-semibold">
                    {selectedProvider === 'AWS' ? 'AWS Account ID (12 digits)' : selectedProvider === 'AZURE' ? 'Subscription ID' : 'GCP Project ID'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={selectedProvider === 'AWS' ? '984210349128' : selectedProvider === 'AZURE' ? 'sub-8812-421a...' : 'acme-bi-prod-384912'}
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                  />
                </div>
              </div>

              {selectedProvider === 'AWS' && (
                <div>
                  <label className="block text-[10px] uppercase text-slate-400 font-semibold">Role ARN</label>
                  <input
                    type="text"
                    placeholder="arn:aws:iam::984210349128:role/CloudWasteGuard-DiscoveryRole"
                    value={roleArn}
                    onChange={(e) => setRoleArn(e.target.value)}
                    className="mt-1 w-full rounded border border-white/10 bg-[#090B0E] px-2.5 py-1.5 text-white focus:border-indigo-500 focus:outline-none text-[11px]"
                  />
                </div>
              )}

              {/* Ready-to-copy Setup Scripts */}
              <div className="rounded border border-white/5 bg-[#090B0E] p-2.5">
                <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Terminal className="h-3 w-3 text-cyan-400" />
                    <span className="text-[10px] font-semibold text-slate-200 uppercase">IaC Snippets</span>
                  </div>
                  <div className="flex gap-1 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setActiveCodeTab('cloudformation')}
                      className={`px-2 py-0.5 rounded ${activeCodeTab === 'cloudformation' ? 'bg-white/10 text-cyan-400 font-semibold' : 'text-slate-500'}`}
                    >
                      CFN
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCodeTab('terraform')}
                      className={`px-2 py-0.5 rounded ${activeCodeTab === 'terraform' ? 'bg-white/10 text-cyan-400 font-semibold' : 'text-slate-500'}`}
                    >
                      TF
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCodeTab('json')}
                      className={`px-2 py-0.5 rounded ${activeCodeTab === 'json' ? 'bg-white/10 text-cyan-400 font-semibold' : 'text-slate-500'}`}
                    >
                      JSON
                    </button>
                  </div>
                </div>

                <div className="relative mt-2">
                  <pre className="max-h-32 overflow-y-auto rounded bg-[#090B0E] p-2 text-[10px] font-mono text-slate-300">
                    {activeCodeTab === 'cloudformation' && cfTemplate}
                    {activeCodeTab === 'terraform' && tfTemplate}
                    {activeCodeTab === 'json' && jsonPolicy}
                  </pre>
                  <button
                    type="button"
                    onClick={() => {
                      const text = activeCodeTab === 'cloudformation' ? cfTemplate : activeCodeTab === 'terraform' ? tfTemplate : jsonPolicy;
                      copyToClipboard(text, activeCodeTab);
                    }}
                    className="absolute right-2 top-2 rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-medium text-slate-300 hover:bg-white/10 transition-colors"
                  >
                    {copiedTab ? 'COPIED!' : 'COPY'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowConnectModal(false)}
                  className="rounded border border-white/10 bg-white/5 px-3 py-1 text-[10px] text-slate-300 hover:bg-white/10"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="rounded bg-indigo-600 px-3 py-1 text-[10px] font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                >
                  VERIFY & CONNECT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
