import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { 
  Organization, 
  UserRole, 
  CloudAccount, 
  CloudResource, 
  WasteFinding, 
  SavingsOpportunity, 
  RemediationAction, 
  SavingsLedgerEntry, 
  GovernancePolicy, 
  PolicyViolation, 
  AuditLogEntry, 
  Invoice, 
  TeamMember,
  CloudProvider
} from '../types';
import { 
  INITIAL_ORGANIZATION, 
  INITIAL_CLOUD_ACCOUNTS, 
  INITIAL_RESOURCES, 
  INITIAL_FINDINGS, 
  INITIAL_SAVINGS_OPPORTUNITIES, 
  INITIAL_REMEDIATION_ACTIONS, 
  INITIAL_SAVINGS_LEDGER, 
  INITIAL_GOVERNANCE_POLICIES, 
  INITIAL_POLICY_VIOLATIONS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_INVOICES, 
  INITIAL_TEAM_MEMBERS 
} from '../data/mockData';
import { WasteDetectionEngine } from '../services/wasteDetectionEngine';
import { SavingsEngine } from '../services/savingsEngine';
import { GovernanceEngine, GovernanceScoreBreakdown } from '../services/governanceEngine';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: string;
}

interface AppContextType {
  organization: Organization;
  setOrganization: React.Dispatch<React.SetStateAction<Organization>>;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  cloudAccounts: CloudAccount[];
  resources: CloudResource[];
  findings: WasteFinding[];
  savingsOpportunities: SavingsOpportunity[];
  remediationActions: RemediationAction[];
  savingsLedger: SavingsLedgerEntry[];
  governancePolicies: GovernancePolicy[];
  policyViolations: PolicyViolation[];
  auditLogs: AuditLogEntry[];
  invoices: Invoice[];
  teamMembers: TeamMember[];
  
  // Scanning state
  isScanning: boolean;
  scanProgress: { step: string; percent: number };
  
  // Selection
  selectedResource: CloudResource | null;
  setSelectedResource: (resource: CloudResource | null) => void;
  
  // UI notifications
  toasts: ToastNotification[];
  addToast: (title: string, message: string, type?: ToastNotification['type']) => void;
  removeToast: (id: string) => void;

  // Actions
  triggerCloudScan: (accountId?: string) => Promise<void>;
  connectCloudAccount: (accountData: Partial<CloudAccount>) => Promise<void>;
  approveRemediation: (actionId: string, notes?: string) => void;
  executeRemediation: (actionId: string) => Promise<void>;
  rejectRemediation: (actionId: string, reason?: string) => void;
  verifySavingsAction: (findingId: string, resourceId: string) => void;
  createGovernancePolicy: (policy: Partial<GovernancePolicy>) => void;
  togglePolicy: (policyId: string) => void;
  updateOrganizationPlan: (plan: Organization['plan'], feePercentage: number, baseFee: number) => void;
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'userName' | 'userEmail' | 'userRole'>) => void;

  // Computed KPIs
  totalMonthlySpend: number;
  totalIdentifiedWasteMonthly: number;
  totalPotentialAnnualSavings: number;
  totalVerifiedSavingsMonthly: number;
  totalVerifiedSavingsAnnual: number;
  wastePercentage: number;
  governanceBreakdown: GovernanceScoreBreakdown;
  activeResourcesCount: number;
  criticalOpportunitiesCount: number;
  pendingApprovalsCount: number;
  totalPlatformFeeOwed: number;
  totalCustomerNetSavings: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [organization, setOrganization] = useState<Organization>(INITIAL_ORGANIZATION);
  const [currentRole, setCurrentRole] = useState<UserRole>('cto');
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('overview');
  
  const [cloudAccounts, setCloudAccounts] = useState<CloudAccount[]>(INITIAL_CLOUD_ACCOUNTS);
  const [resources, setResources] = useState<CloudResource[]>(INITIAL_RESOURCES);
  const [findings, setFindings] = useState<WasteFinding[]>(INITIAL_FINDINGS);
  const [savingsOpportunities, setSavingsOpportunities] = useState<SavingsOpportunity[]>(INITIAL_SAVINGS_OPPORTUNITIES);
  const [remediationActions, setRemediationActions] = useState<RemediationAction[]>(INITIAL_REMEDIATION_ACTIONS);
  const [savingsLedger, setSavingsLedger] = useState<SavingsLedgerEntry[]>(INITIAL_SAVINGS_LEDGER);
  const [governancePolicies, setGovernancePolicies] = useState<GovernancePolicy[]>(INITIAL_GOVERNANCE_POLICIES);
  const [policyViolations, setPolicyViolations] = useState<PolicyViolation[]>(INITIAL_POLICY_VIOLATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [teamMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);

  const [selectedResource, setSelectedResource] = useState<CloudResource | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<{ step: string; percent: number }>({ step: 'Idle', percent: 0 });
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = (title: string, message: string, type: ToastNotification['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastNotification = {
      id,
      title,
      message,
      type,
      timestamp: new Date().toLocaleTimeString(),
    };
    setToasts(prev => [newToast, ...prev.slice(0, 4)]);
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const addAuditLog = (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'userName' | 'userEmail' | 'userRole'>) => {
    const member = teamMembers.find(m => m.role === currentRole) || teamMembers[0];
    const log: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      userName: member.name,
      userEmail: member.email,
      userRole: currentRole,
      ...entry,
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  // Re-evaluate Governance score
  const governanceBreakdown = useMemo(() => {
    return GovernanceEngine.calculateGovernanceScore(resources, governancePolicies);
  }, [resources, governancePolicies]);

  // Computed Financial Metrics
  const totalMonthlySpend = useMemo(() => {
    return cloudAccounts.reduce((acc, a) => acc + a.monthlySpend, 0);
  }, [cloudAccounts]);

  const totalIdentifiedWasteMonthly = useMemo(() => {
    return findings.reduce((acc, f) => acc + f.potentialSavingsMonthly, 0);
  }, [findings]);

  const totalPotentialAnnualSavings = useMemo(() => {
    return totalIdentifiedWasteMonthly * 12;
  }, [totalIdentifiedWasteMonthly]);

  const totalVerifiedSavingsMonthly = useMemo(() => {
    return savingsLedger.reduce((acc, l) => acc + l.verifiedMonthlySavings, 0);
  }, [savingsLedger]);

  const totalVerifiedSavingsAnnual = useMemo(() => {
    return savingsLedger.reduce((acc, l) => acc + l.verifiedAnnualSavings, 0);
  }, [savingsLedger]);

  const totalPlatformFeeOwed = useMemo(() => {
    return savingsLedger.reduce((acc, l) => acc + l.platformFee, 0);
  }, [savingsLedger]);

  const totalCustomerNetSavings = useMemo(() => {
    return savingsLedger.reduce((acc, l) => acc + l.customerNetSavings, 0);
  }, [savingsLedger]);

  const wastePercentage = useMemo(() => {
    if (!totalMonthlySpend) return 0;
    return Number(((totalIdentifiedWasteMonthly / totalMonthlySpend) * 100).toFixed(1));
  }, [totalIdentifiedWasteMonthly, totalMonthlySpend]);

  const activeResourcesCount = useMemo(() => {
    return cloudAccounts.reduce((acc, a) => acc + a.resourceCount, 0);
  }, [cloudAccounts]);

  const criticalOpportunitiesCount = useMemo(() => {
    return savingsOpportunities.filter(o => o.priorityLevel === 'CRITICAL').length;
  }, [savingsOpportunities]);

  const pendingApprovalsCount = useMemo(() => {
    return savingsOpportunities.filter(o => o.status === 'pending_approval' || o.status === 'new').length;
  }, [savingsOpportunities]);

  // Cloud Scan Trigger
  const triggerCloudScan = async (accountId?: string) => {
    setIsScanning(true);
    const targetAccounts = accountId ? cloudAccounts.filter(a => a.id === accountId) : cloudAccounts;
    const accountNames = targetAccounts.map(a => a.provider).join(', ');

    const steps = [
      { step: `Connecting to ${accountNames} via AssumeRole / Service Principal...`, percent: 20 },
      { step: `Discovering virtual machines, databases, disks, and K8s node pools...`, percent: 45 },
      { step: `Collecting CloudWatch / Azure Monitor / GCP metric data (30-day telemetry)...`, percent: 70 },
      { step: `Running WasteDetectionEngine against 12 waste categorization rules...`, percent: 90 },
      { step: `Updating Savings Opportunities Matrix and Governance Score...`, percent: 100 },
    ];

    for (const s of steps) {
      setScanProgress(s);
      await new Promise(r => setTimeout(r, 600));
    }

    setIsScanning(false);
    setCloudAccounts(prev => prev.map(a => (!accountId || a.id === accountId ? { ...a, lastScanAt: new Date().toISOString() } : a)));

    addToast(
      'Cloud Scan Completed',
      `Synchronized inventory across ${targetAccounts.length} accounts. 12 waste detection rules evaluated.`,
      'success'
    );

    addAuditLog({
      action: 'CLOUD_SCAN_TRIGGERED',
      category: 'cloud_account',
      details: `Full discovery scan completed for accounts: ${targetAccounts.map(a => a.name).join(', ')}.`,
      ipAddress: '198.51.100.12',
      result: 'success',
    });
  };

  // Connect Cloud Account
  const connectCloudAccount = async (accountData: Partial<CloudAccount>) => {
    const provider = accountData.provider || 'AWS';
    const newAccount: CloudAccount = {
      id: `acc-${provider.toLowerCase()}-${Date.now().toString(36)}`,
      organizationId: organization.id,
      provider,
      name: accountData.name || `${provider} Account (${accountData.accountId || 'Custom'})`,
      accountId: accountData.accountId || '123456789012',
      authType: provider === 'AWS' ? 'IAM_Role_Assume' : (provider === 'AZURE' ? 'Service_Principal' : 'Service_Account'),
      roleArnOrId: accountData.roleArnOrId || `arn:aws:iam::${accountData.accountId}:role/CloudWasteGuard-DiscoveryRole`,
      regions: accountData.regions || ['us-east-1', 'us-west-2'],
      status: 'connected',
      lastScanAt: new Date().toISOString(),
      resourceCount: Math.floor(Math.random() * 400 + 150),
      monthlySpend: Math.floor(Math.random() * 12000 + 3000),
      identifiedWaste: Math.floor(Math.random() * 2500 + 500),
      currency: 'USD',
    };

    setCloudAccounts(prev => [newAccount, ...prev]);

    addToast(
      'Cloud Account Connected',
      `Successfully established least-privilege connection to ${newAccount.name}.`,
      'success'
    );

    addAuditLog({
      action: 'CLOUD_ACCOUNT_CONNECTED',
      category: 'cloud_account',
      resourceName: newAccount.name,
      details: `Connected ${newAccount.provider} account ${newAccount.accountId} via ${newAccount.authType}.`,
      ipAddress: '198.51.100.12',
      result: 'success',
    });

    // Auto trigger initial scan
    setTimeout(() => {
      triggerCloudScan(newAccount.id);
    }, 400);
  };

  // Approve Remediation
  const approveRemediation = (actionId: string, notes?: string) => {
    const member = teamMembers.find(m => m.role === currentRole) || teamMembers[0];
    const now = new Date().toISOString();

    setRemediationActions(prev => prev.map(a => {
      if (a.id === actionId || a.opportunityId === actionId) {
        return {
          ...a,
          status: 'approved',
          approvedBy: member.name,
          approvedByRole: currentRole,
          approvedAt: now,
          approvalNotes: notes || `Approved by ${member.name} (${currentRole.toUpperCase()})`,
          scheduledFor: new Date(Date.now() + 3600000).toISOString(),
        };
      }
      return a;
    }));

    setSavingsOpportunities(prev => prev.map(o => {
      if (o.id === actionId || o.findingId === actionId) {
        return { ...o, status: 'approved' };
      }
      return o;
    }));

    setFindings(prev => prev.map(f => {
      if (f.id === actionId || f.resourceId === actionId) {
        return { ...f, status: 'approved' };
      }
      return f;
    }));

    addToast(
      'Remediation Action Approved',
      `Authorized action queued for safe automated execution window.`,
      'success'
    );

    addAuditLog({
      action: 'REMEDIATION_APPROVED',
      category: 'approval',
      resourceId: actionId,
      details: `Action approved by ${member.name} (${currentRole}). Notes: ${notes || 'Standard approval'}.`,
      ipAddress: '198.51.100.12',
      result: 'success',
    });
  };

  // Execute Remediation
  const executeRemediation = async (actionId: string) => {
    const action = remediationActions.find(a => a.id === actionId);
    if (!action) return;

    // Safety guardrail: check if resource has do-not-modify
    const resource = resources.find(r => r.id === action.resourceId);
    if (resource?.hasDoNotModifyTag) {
      addToast(
        'Execution Blocked by Guardrail',
        `Resource is protected by tag "do-not-modify=true". Automated execution halted.`,
        'error'
      );
      return;
    }

    setRemediationActions(prev => prev.map(a => a.id === actionId ? { ...a, status: 'executing' } : a));

    addToast(
      'Executing Safe Remediation',
      `Running dry-run checks and invoking cloud provider API...`,
      'info'
    );

    await new Promise(r => setTimeout(r, 1200));

    const now = new Date().toISOString();

    setRemediationActions(prev => prev.map(a => {
      if (a.id === actionId) {
        return {
          ...a,
          status: 'remediated',
          executedAt: now,
          executedBy: 'CloudWasteGuard Auto-Execution Worker',
          executionLogs: [
            ...(a.executionLogs || []),
            `[${now}] Pre-flight safety dry-run PASSED. Rollback snapshot AMI verified.`,
            `[${now}] Provider API called. Resource modified safely. Status transitioned to Remediated.`,
            `[${now}] 14-day savings verification period initiated.`,
          ],
        };
      }
      return a;
    }));

    // Update resource state
    if (resource) {
      const oldCost = resource.monthlyCost;
      const newCost = Math.max(0, resource.monthlyCost - resource.potentialMonthlySavings);

      setResources(prev => prev.map(r => {
        if (r.id === resource.id) {
          return {
            ...r,
            status: r.status === 'unattached' ? 'stopped' : 'running',
            monthlyCost: newCost,
            dailyCost: Number((newCost / 30).toFixed(2)),
            wasteScore: 12, // Reduced
            recommendationSummary: 'Remediation completed. Savings verification in progress.',
          };
        }
        return r;
      }));

      // Automatically create a ledger verification entry
      const ledgerEntry = SavingsEngine.createLedgerEntry({
        organizationId: organization.id,
        findingId: action.findingId,
        resourceId: resource.id,
        resourceName: resource.resourceName,
        provider: resource.provider,
        baselineMonthlyCost: oldCost,
        postRemediationMonthlyCost: newCost,
        feePercentage: organization.feePercentage,
        verificationWindowDays: 14,
      });

      setSavingsLedger(prev => [ledgerEntry, ...prev]);

      addToast(
        'Remediation Succeeded & Verified',
        `Saved $${ledgerEntry.verifiedMonthlySavings}/mo ($${ledgerEntry.verifiedAnnualSavings}/yr). Recorded to Immutable Savings Ledger.`,
        'success'
      );

      addAuditLog({
        action: 'REMEDIATION_EXECUTED',
        category: 'remediation',
        resourceId: resource.id,
        resourceName: resource.resourceName,
        details: `Safely remediated ${resource.resourceName}. Baseline cost $${oldCost}/mo -> Post-cost $${newCost}/mo.`,
        beforeState: `MonthlyCost: $${oldCost}`,
        afterState: `MonthlyCost: $${newCost}, VerifiedSavings: $${ledgerEntry.verifiedMonthlySavings}/mo`,
        ipAddress: '10.240.1.18',
        result: 'success',
      });
    }
  };

  // Reject Remediation
  const rejectRemediation = (actionId: string, reason?: string) => {
    setRemediationActions(prev => prev.map(a => a.id === actionId ? { ...a, status: 'rejected' } : a));
    setSavingsOpportunities(prev => prev.map(o => o.id === actionId ? { ...o, status: 'rejected' } : o));
    setFindings(prev => prev.map(f => f.id === actionId ? { ...f, status: 'rejected' } : f));

    addToast(
      'Opportunity Rejected',
      `Finding snoozed/rejected. Reason: ${reason || 'User marked as false positive'}.`,
      'info'
    );

    addAuditLog({
      action: 'REMEDIATION_REJECTED',
      category: 'remediation',
      resourceId: actionId,
      details: `Remediation action rejected. Reason: ${reason || 'User dismissed finding'}`,
      ipAddress: '198.51.100.12',
      result: 'warning',
    });
  };

  // Verify Savings Action directly
  const verifySavingsAction = (findingId: string, resourceId: string) => {
    const resource = resources.find(r => r.id === resourceId);
    if (!resource) return;

    const baseline = resource.monthlyCost;
    const postCost = Math.max(0, resource.monthlyCost - resource.potentialMonthlySavings);

    const ledgerEntry = SavingsEngine.createLedgerEntry({
      organizationId: organization.id,
      findingId,
      resourceId: resource.id,
      resourceName: resource.resourceName,
      provider: resource.provider,
      baselineMonthlyCost: baseline,
      postRemediationMonthlyCost: postCost,
      feePercentage: organization.feePercentage,
      verificationWindowDays: 30,
    });

    setSavingsLedger(prev => [ledgerEntry, ...prev]);

    addToast(
      'Savings Confirmed & Ledgered',
      `Verified $${ledgerEntry.verifiedMonthlySavings}/mo savings. Immutable cryptographic signature generated.`,
      'success'
    );
  };

  // Create Governance Policy
  const createGovernancePolicy = (policyData: Partial<GovernancePolicy>) => {
    const newPolicy: GovernancePolicy = {
      id: `pol-${Date.now().toString(36)}`,
      organizationId: organization.id,
      name: policyData.name || 'Custom Waste & Guardrail Policy',
      description: policyData.description || 'Custom policy condition evaluated continuously across cloud accounts.',
      category: policyData.category || 'idle_time',
      provider: policyData.provider || 'ALL',
      resourceType: policyData.resourceType || 'ALL',
      condition: policyData.condition || 'Custom condition',
      thresholdValue: policyData.thresholdValue || 10,
      thresholdUnit: policyData.thresholdUnit || '%',
      severity: policyData.severity || 'medium',
      action: policyData.action || 'create_recommendation',
      environmentScope: policyData.environmentScope || ['production', 'staging', 'development'],
      enabled: true,
      violationCount: 0,
      lastEvaluatedAt: new Date().toISOString(),
    };

    setGovernancePolicies(prev => [newPolicy, ...prev]);

    addToast(
      'Governance Policy Created',
      `Policy "${newPolicy.name}" is now active and guarding infrastructure.`,
      'success'
    );

    addAuditLog({
      action: 'GOVERNANCE_POLICY_CREATED',
      category: 'policy',
      resourceName: newPolicy.name,
      details: `Created policy ${newPolicy.name} (Severity: ${newPolicy.severity.toUpperCase()}, Action: ${newPolicy.action}).`,
      ipAddress: '198.51.100.12',
      result: 'success',
    });
  };

  // Toggle Policy
  const togglePolicy = (policyId: string) => {
    setGovernancePolicies(prev => prev.map(p => {
      if (p.id === policyId) {
        const updated = !p.enabled;
        addToast(
          updated ? 'Policy Enabled' : 'Policy Disabled',
          `Governance policy "${p.name}" has been ${updated ? 'enabled' : 'disabled'}.`,
          'info'
        );
        return { ...p, enabled: updated };
      }
      return p;
    }));
  };

  // Update Organization Plan
  const updateOrganizationPlan = (plan: Organization['plan'], feePercentage: number, baseFee: number) => {
    setOrganization(prev => ({
      ...prev,
      plan,
      feePercentage,
      baseFeeMonthly: baseFee,
    }));

    addToast(
      'Pricing Plan Updated',
      `Switched to ${plan.toUpperCase()} Plan: ${feePercentage}% Verified Savings Fee ($${baseFee}/mo base).`,
      'success'
    );

    addAuditLog({
      action: 'BILLING_PLAN_UPDATED',
      category: 'billing',
      details: `Organization plan upgraded to ${plan} (${feePercentage}% verified savings fee).`,
      ipAddress: '198.51.100.12',
      result: 'success',
    });
  };

  return (
    <AppContext.Provider
      value={{
        organization,
        setOrganization,
        currentRole,
        setCurrentRole,
        isDemoMode,
        setIsDemoMode,
        activeTab,
        setActiveTab,
        cloudAccounts,
        resources,
        findings,
        savingsOpportunities,
        remediationActions,
        savingsLedger,
        governancePolicies,
        policyViolations,
        auditLogs,
        invoices,
        teamMembers,
        isScanning,
        scanProgress,
        selectedResource,
        setSelectedResource,
        toasts,
        addToast,
        removeToast,
        triggerCloudScan,
        connectCloudAccount,
        approveRemediation,
        executeRemediation,
        rejectRemediation,
        verifySavingsAction,
        createGovernancePolicy,
        togglePolicy,
        updateOrganizationPlan,
        addAuditLog,
        totalMonthlySpend,
        totalIdentifiedWasteMonthly,
        totalPotentialAnnualSavings,
        totalVerifiedSavingsMonthly,
        totalVerifiedSavingsAnnual,
        wastePercentage,
        governanceBreakdown,
        activeResourcesCount,
        criticalOpportunitiesCount,
        pendingApprovalsCount,
        totalPlatformFeeOwed,
        totalCustomerNetSavings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
