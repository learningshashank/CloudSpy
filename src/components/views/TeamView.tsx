import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { 
  Users, 
  ShieldCheck, 
  Plus, 
  Mail, 
  Check, 
  X, 
  CheckCircle2, 
  Lock,
  UserCheck
} from 'lucide-react';

export const TeamView: React.FC = () => {
  const { teamMembers, currentRole, setCurrentRole, addToast } = useApp();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<UserRole>('devops_sre');

  const permissionsMatrix: { permission: string; description: string; roles: UserRole[] }[] = [
    {
      permission: 'View Spend & Waste Analytics',
      description: 'Access to high-level dashboards, executive reports, and inventory explorer.',
      roles: ['organization_owner', 'cto', 'finops_manager', 'devops_sre', 'engineering_manager', 'finance', 'auditor'],
    },
    {
      permission: 'Approve Dev/Staging Remediation',
      description: 'Approve rightsizing, stopping idle VMs, and deleting unattached disks in non-prod.',
      roles: ['organization_owner', 'cto', 'finops_manager', 'devops_sre', 'engineering_manager'],
    },
    {
      permission: 'Approve Production Remediation',
      description: 'Sign-off on production instance resizing, database downsizing, and snapshot removals.',
      roles: ['organization_owner', 'cto', 'engineering_manager', 'devops_sre'],
    },
    {
      permission: 'Connect & Modify Cloud Accounts',
      description: 'Add or update IAM AssumeRole, Azure SP, or GCP service account credentials.',
      roles: ['organization_owner', 'cto', 'devops_sre'],
    },
    {
      permission: 'Create & Modify Governance Policies',
      description: 'Configure automated guardrails, threshold limits, and notification webhooks.',
      roles: ['organization_owner', 'cto', 'finops_manager'],
    },
    {
      permission: 'Manage Billing & Invoices',
      description: 'View immutable savings ledger, sign fee reconciliations, and manage payment methods.',
      roles: ['organization_owner', 'cto', 'finance'],
    },
    {
      permission: 'Export Cryptographic Audit Logs',
      description: 'Export immutable compliance ledgers and forensic event logs.',
      roles: ['organization_owner', 'cto', 'auditor', 'finance'],
    },
  ];

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail) return;

    addToast('Invitation Sent', `Sent organization invite to ${inviteEmail} (${inviteRole.toUpperCase()}).`, 'success');
    setShowInviteModal(false);
    setInviteName('');
    setInviteEmail('');
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Team Members & Role-Based Access Control (RBAC)</h1>
          <p className="mt-1 text-xs text-slate-400">
            Granular permission controls aligning engineering, DevOps, FinOps, finance, and executive stakeholders.
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Plus className="h-4 w-4" />
          <span>Invite Team Member</span>
        </button>
      </div>

      {/* Team Member Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teamMembers.map((member) => (
          <div key={member.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-sm">
                  {member.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{member.name}</h4>
                  <p className="text-xs text-slate-400 font-mono">{member.email}</p>
                </div>
              </div>

              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                member.status === 'active' 
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' 
                  : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
              }`}>
                {member.status.toUpperCase()}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
              <span className="rounded bg-slate-800 px-2 py-0.5 font-semibold text-slate-300 uppercase text-[10px]">
                {member.role.replace(/_/g, ' ')}
              </span>
              <button
                onClick={() => setCurrentRole(member.role)}
                className={`font-semibold text-[11px] transition-colors ${
                  currentRole === member.role ? 'text-emerald-400' : 'text-slate-400 hover:text-white'
                }`}
              >
                {currentRole === member.role ? '● Active Persona' : 'Switch to this Persona'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* RBAC Permission Matrix Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-400" />
            <span>Granular RBAC Authorization Matrix</span>
          </h2>
          <p className="text-xs text-slate-400">Strict separation of duties between financial analysis and production cloud mutation.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-3 font-semibold w-1/3">Permission Scope</th>
                <th className="pb-3 text-center font-semibold">CTO</th>
                <th className="pb-3 text-center font-semibold">FinOps</th>
                <th className="pb-3 text-center font-semibold">DevOps/SRE</th>
                <th className="pb-3 text-center font-semibold">Eng Lead</th>
                <th className="pb-3 text-center font-semibold">Finance</th>
                <th className="pb-3 text-center font-semibold">Auditor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {permissionsMatrix.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30">
                  <td className="py-3">
                    <div className="font-semibold text-white">{item.permission}</div>
                    <div className="text-[11px] text-slate-400">{item.description}</div>
                  </td>
                  {(['cto', 'finops_manager', 'devops_sre', 'engineering_manager', 'finance', 'auditor'] as UserRole[]).map((role) => (
                    <td key={role} className="py-3 text-center">
                      {item.roles.includes(role) ? (
                        <Check className="h-4 w-4 text-emerald-400 mx-auto" />
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white">Invite Team Member</h3>
            <p className="mt-1 text-xs text-slate-400">Assign role permissions and send single sign-on invitation.</p>

            <form onSubmit={handleInviteSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-300">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rachel Adams"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">Work Email</label>
                <input
                  type="email"
                  required
                  placeholder="rachel.adams@acme.corp"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">Role & Permission Tier</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as UserRole)}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="devops_sre">DevOps / SRE (Infra & Remediation)</option>
                  <option value="finops_manager">FinOps Manager (Cost & Savings)</option>
                  <option value="engineering_manager">Engineering Manager (Approvals)</option>
                  <option value="finance">Finance (Invoices & ROI)</option>
                  <option value="auditor">Auditor (Read-Only Audit)</option>
                  <option value="cto">CTO / VP Engineering</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="rounded-lg border border-slate-800 bg-slate-950 px-4 py-2 font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  Send SSO Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
