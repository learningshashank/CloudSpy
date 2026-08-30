import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Invoice } from '../../types';
import { 
  CreditCard, 
  CheckCircle2, 
  Download, 
  Sparkles, 
  DollarSign, 
  FileText, 
  ShieldCheck, 
  Check,
  Calendar,
  Lock
} from 'lucide-react';

export const BillingView: React.FC = () => {
  const { 
    organization, 
    invoices, 
    totalVerifiedSavingsMonthly, 
    updateOrganizationPlan, 
    addToast 
  } = useApp();

  const [selectedInvoiceForPdf, setSelectedInvoiceForPdf] = useState<Invoice | null>(null);

  const plans = [
    {
      id: 'starter' as const,
      name: 'Starter Tier',
      feePercentage: 15,
      baseFee: 0,
      description: 'Ideal for early-stage cloud deployments up to $50k monthly spend.',
      features: [
        'Up to 3 Connected Accounts (AWS, Azure, GCP)',
        'Continuous 24-hour waste scanning',
        '15% Performance fee on verified savings',
        'Standard 14-day verification window',
        'Community & Email Support',
      ],
    },
    {
      id: 'growth' as const,
      name: 'Growth Tier (Most Popular)',
      feePercentage: 12,
      baseFee: 499,
      description: 'Full-featured FinOps automation for multi-team scale-ups and mid-market.',
      popular: true,
      features: [
        'Unlimited Multi-Cloud Accounts',
        'Continuous 1-hour discovery & metrics sync',
        '12% Performance fee on verified savings',
        'Cryptographic Immutable Savings Ledger',
        'Pre-Flight Dry Runs & Auto-Rollback AMIs',
        'Dedicated Slack & FinOps Engineer Support',
      ],
    },
    {
      id: 'enterprise' as const,
      name: 'Enterprise Tier',
      feePercentage: 8,
      baseFee: 1999,
      description: 'Custom governance, RBAC, SSO, and dedicated FinOps account managers.',
      features: [
        'Unlimited Accounts & Custom VPC Peering',
        'Custom 8% Performance fee tier',
        'SSO / SAML & Advanced Granular RBAC',
        'Custom Governance Policy Builder & Webhooks',
        'Quarterly Executive Board Briefings',
        '99.99% Uptime SLA & Dedicated Technical Lead',
      ],
    },
  ];

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Header */}
      <div className="border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]"></span>
          <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Billing, Performance Pricing & Invoices</h1>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
          Outcome-based pricing: Pay only a percentage of verified, cryptographically proven savings.
        </p>
      </div>

      {/* Pricing Tier Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
        {plans.map((plan) => {
          const isCurrent = organization.plan === plan.id;

          return (
            <div
              key={plan.id}
              className={`rounded-lg border p-4 flex flex-col justify-between transition-all ${
                plan.popular 
                  ? 'border-indigo-500/40 bg-[#161920] shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
                  : 'border-white/5 bg-[#161920]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase">{plan.name}</h3>
                  {plan.popular && (
                    <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold text-indigo-300 border border-indigo-500/30">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[10px] text-slate-400 font-sans">{plan.description}</p>

                <div className="mt-3 border-t border-white/5 pt-2.5">
                  <div className="text-xl font-extrabold text-white">
                    {plan.feePercentage}%
                    <span className="text-[10px] font-normal text-slate-500 font-sans"> of verified savings</span>
                  </div>
                  {plan.baseFee > 0 && (
                    <div className="mt-0.5 text-[10px] text-slate-400 font-medium">
                      + ${plan.baseFee}/mo base fee
                    </div>
                  )}
                </div>

                <div className="mt-3 space-y-1.5 text-[10px] text-slate-300 font-sans">
                  {plan.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-1.5">
                      <Check className="h-3 w-3 shrink-0 text-emerald-400 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-white/5">
                <button
                  onClick={() => updateOrganizationPlan(plan.id, plan.feePercentage, plan.baseFee)}
                  disabled={isCurrent}
                  className={`w-full rounded py-1.5 text-[10px] font-bold uppercase transition-all ${
                    isCurrent
                      ? 'bg-white/5 text-slate-500 border border-white/5 cursor-default'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.3)]'
                  }`}
                >
                  {isCurrent ? 'CURRENT ACTIVE PLAN' : `SELECT ${plan.name.split(' ')[0].toUpperCase()}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Monthly Performance Invoices Table */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3 space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <div>
            <h2 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
              <FileText className="h-3.5 w-3.5 text-emerald-400" />
              <span>Performance Invoices</span>
            </h2>
            <p className="text-[10px] text-slate-500 font-sans">Itemized line-items reconciled directly against immutable ledger records.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="border-b border-white/5 bg-[#090B0E]/60 text-[9px] text-slate-400 uppercase tracking-wider">
                <th className="py-2 px-2.5 font-semibold">Invoice #</th>
                <th className="py-2 px-2 font-semibold">Period</th>
                <th className="py-2 px-2 font-semibold">Verified Savings</th>
                <th className="py-2 px-2 font-semibold">Performance Fee ({organization.feePercentage}%)</th>
                <th className="py-2 px-2 font-semibold">Base Fee</th>
                <th className="py-2 px-2 font-semibold">Total Due</th>
                <th className="py-2 px-2 font-semibold">Status</th>
                <th className="py-2 px-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-slate-300">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-2 px-2.5 font-mono font-bold text-white text-[10px]">{inv.invoiceNumber}</td>
                  <td className="py-2 px-2 text-slate-400 text-[10px]">{inv.periodStart} to {inv.periodEnd}</td>
                  <td className="py-2 px-2 font-semibold text-emerald-400">${inv.verifiedSavingsTotal.toLocaleString()}</td>
                  <td className="py-2 px-2 text-slate-300">${inv.performanceFee.toLocaleString()}</td>
                  <td className="py-2 px-2 text-slate-400">${inv.basePlatformFee}</td>
                  <td className="py-2 px-2 font-bold text-white">${inv.totalAmountDue.toLocaleString()}</td>
                  <td className="py-2 px-2">
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      inv.status === 'paid'
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                    }`}>
                      {inv.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2 px-2.5 text-right">
                    <button
                      onClick={() => setSelectedInvoiceForPdf(inv)}
                      className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-200 hover:bg-white/10 transition-colors"
                    >
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice PDF Preview Modal */}
      {selectedInvoiceForPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm font-sans">
          <div className="w-full max-w-xl rounded-lg border border-white/10 bg-[#161920] p-5 shadow-2xl space-y-3 font-mono">
            <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-white uppercase">Invoice {selectedInvoiceForPdf.invoiceNumber}</h3>
                <p className="text-[10px] text-slate-400">Period: {selectedInvoiceForPdf.periodStart} to {selectedInvoiceForPdf.periodEnd}</p>
              </div>
              <button
                onClick={() => setSelectedInvoiceForPdf(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="rounded border border-white/5 bg-[#090B0E] p-3 space-y-2 text-[11px]">
              <div className="flex justify-between text-slate-400">
                <span>Customer:</span>
                <strong className="text-white font-mono">{organization.name}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Verified Cost Reductions:</span>
                <strong className="text-emerald-400 font-mono">${selectedInvoiceForPdf.verifiedSavingsTotal.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Performance Fee ({organization.feePercentage}%):</span>
                <strong className="text-cyan-300 font-mono">${selectedInvoiceForPdf.performanceFee.toLocaleString()}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Base Platform Fee:</span>
                <strong className="text-white font-mono">${selectedInvoiceForPdf.basePlatformFee}</strong>
              </div>
              <div className="border-t border-white/5 pt-2 flex justify-between font-bold text-white text-xs">
                <span>Total Due:</span>
                <span className="font-mono text-emerald-400">${selectedInvoiceForPdf.totalAmountDue.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-white/5 text-[11px]">
              <span className="text-slate-400">Status: <strong className="text-emerald-400 uppercase">{selectedInvoiceForPdf.status}</strong></span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    addToast('PDF Downloaded', `Saved ${selectedInvoiceForPdf.invoiceNumber}.pdf`, 'success');
                    setSelectedInvoiceForPdf(null);
                  }}
                  className="rounded bg-indigo-600 px-3 py-1 text-[10px] font-semibold text-white hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                >
                  DOWNLOAD PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
