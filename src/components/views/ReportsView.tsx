import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileText, 
  Download, 
  Printer, 
  Calculator, 
  TrendingDown, 
  DollarSign, 
  CheckCheck, 
  Sparkles,
  PieChart,
  ShieldCheck
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { 
    organization, 
    totalMonthlySpend, 
    totalIdentifiedWasteMonthly, 
    totalVerifiedSavingsMonthly, 
    totalCustomerNetSavings,
    governanceBreakdown,
    savingsOpportunities,
    addToast 
  } = useApp();

  // ROI Calculator Interactive State
  const [calcMonthlySpend, setCalcMonthlySpend] = useState<number>(125000);
  const [calcWastePercent, setCalcWastePercent] = useState<number>(15);
  const [calcFeePercent, setCalcFeePercent] = useState<number>(12);

  const calcAnnualSpend = calcMonthlySpend * 12;
  const calcMonthlyWaste = (calcMonthlySpend * calcWastePercent) / 100;
  const calcAnnualWaste = calcMonthlyWaste * 12;
  const calcAnnualPlatformFee = (calcAnnualWaste * calcFeePercent) / 100;
  const calcAnnualNetCustomerSavings = calcAnnualWaste - calcAnnualPlatformFee;
  const calcRoiMultiplier = ((calcAnnualNetCustomerSavings / (calcAnnualPlatformFee || 1))).toFixed(1);

  const handlePrintReport = () => {
    window.print();
    addToast('Executive Report Ready', 'Opening print preview dialog.', 'info');
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">FinOps Reports & Executive ROI Calculator</h1>
          <p className="mt-1 text-xs text-slate-400">
            Export audit-ready executive summaries, compliance audits, and calculate projected performance returns.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrintReport}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <Printer className="h-4 w-4" />
            <span>Print Executive Summary</span>
          </button>
        </div>
      </div>

      {/* Interactive ROI Calculator Card */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Interactive Performance-Pricing ROI Calculator</h2>
            <p className="text-xs text-slate-400">Model verified net savings under our 100% success-based fee structure.</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls */}
          <div className="space-y-5 text-xs">
            <div>
              <div className="flex justify-between font-semibold text-slate-300">
                <span>Monthly Multi-Cloud Spend</span>
                <span className="font-mono text-emerald-400 text-sm font-bold">${calcMonthlySpend.toLocaleString()}/mo</span>
              </div>
              <input
                type="range"
                min="10000"
                max="1000000"
                step="5000"
                value={calcMonthlySpend}
                onChange={(e) => setCalcMonthlySpend(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>$10k/mo</span>
                <span>$500k/mo</span>
                <span>$1M/mo</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-300">
                <span>Estimated Infrastructure Waste %</span>
                <span className="font-mono text-amber-400 text-sm font-bold">{calcWastePercent}% (Industry Avg: 15-25%)</span>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                step="1"
                value={calcWastePercent}
                onChange={(e) => setCalcWastePercent(Number(e.target.value))}
                className="mt-2 w-full accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>5% (Strictly Optimized)</span>
                <span>20% (Typical Multi-Cloud)</span>
                <span>40% (High Growth Sprawl)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-300">
                <span>Performance Fee Share</span>
                <span className="font-mono text-cyan-400 text-sm font-bold">{calcFeePercent}% of Verified Savings</span>
              </div>
              <input
                type="range"
                min="8"
                max="15"
                step="1"
                value={calcFeePercent}
                onChange={(e) => setCalcFeePercent(Number(e.target.value))}
                className="mt-2 w-full accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>8% (Enterprise)</span>
                <span>12% (Standard)</span>
                <span>15% (Starter)</span>
              </div>
            </div>
          </div>

          {/* Results Display */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 flex flex-col justify-between space-y-4">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400">Total Annual Spend:</span>
                <div className="mt-1 text-base font-bold text-white">${calcAnnualSpend.toLocaleString()}/yr</div>
              </div>
              <div>
                <span className="text-emerald-400 font-semibold">Total Recoverable Waste:</span>
                <div className="mt-1 text-base font-bold text-emerald-400">${calcAnnualWaste.toLocaleString()}/yr</div>
              </div>
              <div>
                <span className="text-slate-400">Performance Fee ({calcFeePercent}%):</span>
                <div className="mt-1 text-sm font-bold text-cyan-300">${Math.round(calcAnnualPlatformFee).toLocaleString()}/yr</div>
              </div>
              <div>
                <span className="text-emerald-400 font-semibold">Net Customer Profit ({100 - calcFeePercent}%):</span>
                <div className="mt-1 text-base font-bold text-white">${Math.round(calcAnnualNetCustomerSavings).toLocaleString()}/yr</div>
              </div>
            </div>

            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-300">Effective FinOps ROI Multiplier:</span>
              <span className="text-xl font-bold text-emerald-400">{calcRoiMultiplier}x Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Generated Executive Summary Report Snapshot */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white">Executive FinOps Briefing — {organization.name}</h3>
            <p className="text-xs text-slate-400">Generated on {new Date().toLocaleDateString()} for Alex Rivera (CTO)</p>
          </div>
          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
            AUDIT GRADE
          </span>
        </div>

        <div className="prose prose-invert max-w-none text-xs text-slate-300 space-y-3 leading-relaxed">
          <p>
            During the latest multi-cloud discovery window across AWS, Azure, and Google Cloud, CloudWasteGuard analyzed <strong>4,827 cloud assets</strong>. Total monthly infrastructure expenditure is currently tracking at <strong>${totalMonthlySpend.toLocaleString()}/month</strong>.
          </p>
          <p>
            The continuous detection engine identified <strong>${totalIdentifiedWasteMonthly.toLocaleString()}/month</strong> in eliminateable waste (14.8% of spend), representing <strong>${(totalIdentifiedWasteMonthly * 12).toLocaleString()}</strong> in annualized cost optimization runway.
          </p>
          <p>
            To date, <strong>${totalVerifiedSavingsMonthly.toLocaleString()}/month</strong> in verified savings have been safely executed and recorded with immutable SHA-256 signatures to the customer ledger. Under the current 12% performance agreement, {organization.name} has retained <strong>${Math.round(totalCustomerNetSavings).toLocaleString()}/month</strong> in net profitability.
          </p>
        </div>
      </div>
    </div>
  );
};
