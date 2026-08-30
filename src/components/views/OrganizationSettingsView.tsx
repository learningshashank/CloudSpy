import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Building, 
  ShieldCheck, 
  Bell, 
  Lock, 
  Key, 
  CheckCircle2, 
  Save, 
  Sliders,
  DollarSign
} from 'lucide-react';

export const OrganizationSettingsView: React.FC = () => {
  const { organization, setOrganization, addToast } = useApp();

  const [orgName, setOrgName] = useState(organization.name);
  const [currency, setCurrency] = useState(organization.currency);
  const [slackWebhook, setSlackWebhook] = useState('https://hooks.slack.com/services/T00/B00/XXXXX');
  const [requireMultiApproval, setRequireMultiApproval] = useState(true);
  const [autoExecuteNonProd, setAutoExecuteNonProd] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setOrganization(prev => ({
      ...prev,
      name: orgName,
      currency,
    }));

    addToast('Settings Saved', 'Organization profile & governance defaults updated.', 'success');
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-white">Organization & FinOps Settings</h1>
        <p className="mt-1 text-xs text-slate-400">
          Manage organization profile, currency defaults, Slack notifications, and automated guardrail policies.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Profile Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Building className="h-4 w-4 text-emerald-400" />
            <span>Organization Profile</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-300">Company / Organization Name</label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-300">Billing Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Guardrail Policy Defaults */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-400" />
            <span>Remediation Guardrail Defaults</span>
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <div>
                <span className="font-semibold text-slate-200">Require Two-Person Approval for Production Changes</span>
                <p className="text-slate-400 text-[11px]">Enforces sign-off from both DevOps/SRE and Engineering Manager before executing.</p>
              </div>
              <input
                type="checkbox"
                checked={requireMultiApproval}
                onChange={(e) => setRequireMultiApproval(e.target.checked)}
                className="h-4 w-4 accent-emerald-500 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <div>
                <span className="font-semibold text-slate-200">Auto-Remediate Development Idle VMs & Disks</span>
                <p className="text-slate-400 text-[11px]">Automatically stops idle development VMs after 14 days of zero activity.</p>
              </div>
              <input
                type="checkbox"
                checked={autoExecuteNonProd}
                onChange={(e) => setAutoExecuteNonProd(e.target.checked)}
                className="h-4 w-4 accent-emerald-500 rounded"
              />
            </label>
          </div>
        </div>

        {/* Webhooks & Alerts */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Bell className="h-4 w-4 text-emerald-400" />
            <span>Slack & Webhook Alerting</span>
          </h3>

          <div>
            <label className="block font-medium text-slate-300">Slack Incoming Webhook URL</label>
            <input
              type="text"
              value={slackWebhook}
              onChange={(e) => setSlackWebhook(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-emerald-500 focus:outline-none"
            />
            <span className="mt-1 block text-[10px] text-slate-500">Sends instant notifications whenever high-ROI savings opportunities are discovered.</span>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Save className="h-4 w-4" />
            <span>Save Organization Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
