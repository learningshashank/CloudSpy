import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Sparkles, 
  X, 
  Send, 
  Bot, 
  User, 
  Layers, 
  TrendingDown, 
  ShieldCheck, 
  DollarSign,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

interface CloudWasteCopilotProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  quickActions?: { label: string; actionTab: string }[];
}

export const CloudWasteCopilot: React.FC<CloudWasteCopilotProps> = ({ isOpen, onClose }) => {
  const { 
    totalMonthlySpend, 
    totalIdentifiedWasteMonthly, 
    totalVerifiedSavingsMonthly, 
    savingsOpportunities, 
    resources, 
    setActiveTab, 
    cloudAccounts 
  } = useApp();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'assistant',
      text: `Hello Alex! I am your FinOps AI Copilot grounded directly in your active multi-cloud inventory (AWS, Azure, GCP). You currently have $${totalMonthlySpend.toLocaleString()}/mo in total cloud spend with $${totalIdentifiedWasteMonthly.toLocaleString()}/mo in identified recoverable waste across ${savingsOpportunities.length} opportunities. How can I assist your engineering and FinOps team today?`,
      timestamp: new Date().toLocaleTimeString(),
      quickActions: [
        { label: 'Where is our biggest waste?', actionTab: 'findings' },
        { label: 'Review critical savings opportunities', actionTab: 'savings' },
        { label: 'Check verified savings ledger', actionTab: 'verification' },
      ],
    },
  ]);

  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (userPrompt: string) => {
    if (!userPrompt.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: userPrompt,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsTyping(true);

    // Simulate intelligent FinOps AI grounding query
    setTimeout(() => {
      let reply = '';
      let actions: { label: string; actionTab: string }[] | undefined = undefined;

      const q = userPrompt.toLowerCase();
      if (q.includes('biggest') || q.includes('where') || q.includes('most')) {
        const topResource = [...resources].sort((a, b) => b.potentialMonthlySavings - a.potentialMonthlySavings)[0];
        reply = `Your single largest identifiable waste hotspot is **${topResource.resourceName}** (${topResource.provider} • ${topResource.resourceType}), costing **$${topResource.monthlyCost}/mo** with average CPU utilization of only **${topResource.cpuUtilization}%**. Rightsizing this resource will recover **+$${topResource.potentialMonthlySavings}/mo** (+$${(topResource.potentialMonthlySavings * 12).toLocaleString()}/year) with zero downtime risk.`;
        actions = [{ label: 'Inspect in Resource Explorer', actionTab: 'resources' }, { label: 'Go to Remediation Center', actionTab: 'remediation' }];
      } else if (q.includes('roi') || q.includes('fee') || q.includes('pricing') || q.includes('how much')) {
        reply = `Under CloudWasteGuard's **12% performance model**, you only pay fees after savings are cryptographically verified over a 14-day telemetry window. On your current $${totalIdentifiedWasteMonthly.toLocaleString()}/mo recoverable waste, you will generate **$${Math.round(totalIdentifiedWasteMonthly * 0.88).toLocaleString()}/mo in pure net profit**, delivering an estimated **7.3x ROI**.`;
        actions = [{ label: 'Open ROI Calculator', actionTab: 'reports' }, { label: 'View Billing Tiers', actionTab: 'billing' }];
      } else if (q.includes('safe') || q.includes('guardrail') || q.includes('risk') || q.includes('production')) {
        reply = `All remediations are protected by 3 core guardrails: \n1. **Pre-flight dry runs** to test cloud provider API calls.\n2. **Automatic rollback snapshots** taken immediately prior to any modification.\n3. **Strict tag governance**: Resources tagged \`do-not-modify=true\` are hard-locked from automated actions until manually cleared.`;
        actions = [{ label: 'View Governance Policies', actionTab: 'governance' }, { label: 'Remediation Center', actionTab: 'remediation' }];
      } else {
        reply = `Based on continuous multi-cloud telemetry, we have discovered **${savingsOpportunities.length} actionable savings opportunities** totaling **+$${totalIdentifiedWasteMonthly.toLocaleString()}/mo**. We recommend starting with your low-risk non-production compute instances, which can be safely scheduled or rightsized with immediate verification.`;
        actions = [{ label: 'View Savings Opportunities', actionTab: 'savings' }];
      }

      const botMsg: Message = {
        id: `b-${Date.now()}`,
        sender: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString(),
        quickActions: actions,
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 700);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-800 bg-slate-950 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5 bg-slate-900/80">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>CloudWaste Copilot</span>
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[9px] text-emerald-300 font-semibold">
                AI FinOps
              </span>
            </h3>
            <p className="text-[10px] text-slate-400">Grounded on real-time AWS, Azure, GCP data</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'assistant' && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <Bot className="h-3.5 w-3.5" />
              </div>
            )}

            <div className={`max-w-[85%] rounded-2xl p-3 leading-relaxed ${
              m.sender === 'user'
                ? 'bg-emerald-500 text-slate-950 font-medium'
                : 'bg-slate-900 border border-slate-800 text-slate-200'
            }`}>
              <div className="whitespace-pre-line">{m.text}</div>

              {/* Quick Actions if available */}
              {m.quickActions && (
                <div className="mt-3 pt-2 border-t border-slate-800 flex flex-col gap-1.5">
                  {m.quickActions.map((qa, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setActiveTab(qa.actionTab);
                        onClose();
                      }}
                      className="flex items-center justify-between rounded-lg bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-400 hover:bg-slate-800 transition-colors"
                    >
                      <span>{qa.label}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              )}

              <div className={`mt-1 text-[9px] ${m.sender === 'user' ? 'text-slate-800' : 'text-slate-500'} text-right`}>
                {m.timestamp}
              </div>
            </div>

            {m.sender === 'user' && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                <User className="h-3.5 w-3.5" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-400" />
            <span>Analyzing multi-cloud telemetry and cost models...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset Prompt Pills */}
      <div className="border-t border-slate-800/80 bg-slate-900/50 p-2.5 overflow-x-auto">
        <div className="flex gap-1.5 whitespace-nowrap text-[11px]">
          <button
            onClick={() => handleSend('Where is our biggest waste right now?')}
            className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-slate-300 hover:border-emerald-500/50 hover:text-white transition-colors"
          >
            🔥 Biggest Waste
          </button>
          <button
            onClick={() => handleSend('How does your 12% verified savings fee work?')}
            className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-slate-300 hover:border-emerald-500/50 hover:text-white transition-colors"
          >
            💰 Pricing & ROI
          </button>
          <button
            onClick={() => handleSend('Explain our automated rollback safety guardrails')}
            className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-slate-300 hover:border-emerald-500/50 hover:text-white transition-colors"
          >
            🛡️ Safety & Guardrails
          </button>
        </div>
      </div>

      {/* Input Form */}
      <div className="border-t border-slate-800 p-3 bg-slate-900">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputVal);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask anything about multi-cloud spend..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isTyping}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-40 transition-colors"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
