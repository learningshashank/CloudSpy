export type CloudProvider = 'AWS' | 'AZURE' | 'GCP';

export type UserRole = 
  | 'organization_owner'
  | 'cto'
  | 'finops_manager'
  | 'devops_sre'
  | 'engineering_manager'
  | 'finance'
  | 'auditor';

export type ResourceType = 
  | 'EC2'
  | 'Azure_VM'
  | 'GCP_Compute'
  | 'EBS'
  | 'Azure_Managed_Disk'
  | 'GCP_Persistent_Disk'
  | 'RDS'
  | 'Azure_SQL'
  | 'Cloud_SQL'
  | 'S3'
  | 'Azure_Blob'
  | 'GCS'
  | 'EKS'
  | 'AKS'
  | 'GKE'
  | 'ELB'
  | 'Azure_ALB'
  | 'GCP_Load_Balancer'
  | 'NAT_Gateway'
  | 'Elastic_IP'
  | 'Snapshot';

export type WasteCategory =
  | 'idle_compute'
  | 'stopped_resources'
  | 'zombie_resources'
  | 'oversized_resources'
  | 'orphaned_storage'
  | 'old_snapshots'
  | 'unused_load_balancers'
  | 'idle_nat_gateways'
  | 'underutilized_databases'
  | 'idle_kubernetes'
  | 'storage_tier_waste'
  | 'redundant_resources';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type PriorityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type PolicyCategory = 'tagging' | 'idle_time' | 'snapshot_retention' | 'unapproved_region' | 'public_exposure' | 'budget_threshold' | 'cost_threshold' | 'instance_generation';

export type RemediationStatus = 
  | 'new'
  | 'reviewing'
  | 'pending_approval'
  | 'approved'
  | 'scheduled'
  | 'executing'
  | 'remediated'
  | 'verifying'
  | 'verified'
  | 'rejected'
  | 'rolled_back';

export type VerificationStatus = 
  | 'estimated'
  | 'pending_verification'
  | 'verifying'
  | 'verified'
  | 'disputed'
  | 'regression_detected';

export interface CloudAccount {
  id: string;
  organizationId: string;
  provider: CloudProvider;
  name: string;
  accountId: string; // e.g. AWS Account ID, Azure Subscription ID, GCP Project ID
  authType: 'IAM_Role_Assume' | 'Service_Principal' | 'Service_Account';
  roleArnOrId: string;
  regions: string[];
  status: 'connected' | 'syncing' | 'error' | 'disconnected';
  lastScanAt: string;
  resourceCount: number;
  monthlySpend: number;
  identifiedWaste: number;
  currency: string;
}

export interface ResourceMetricPoint {
  timestamp: string;
  cpuUtilization: number; // percentage 0-100
  memoryUtilization: number; // percentage 0-100
  networkInMB: number;
  networkOutMB: number;
  ioReadOps?: number;
  ioWriteOps?: number;
  requestCount?: number;
  cost: number; // daily cost
}

export interface CloudResource {
  id: string;
  organizationId: string;
  cloudAccountId: string;
  provider: CloudProvider;
  accountName: string;
  region: string;
  resourceId: string;
  resourceType: ResourceType;
  resourceName: string;
  owner: string;
  team: string;
  environment: 'production' | 'staging' | 'development' | 'sandbox';
  tags: Record<string, string>;
  status: 'running' | 'stopped' | 'idle' | 'unattached' | 'stale';
  createdAt: string;
  lastActivityAt: string;
  monthlyCost: number;
  dailyCost: number;
  cpuUtilization: number;
  memoryUtilization: number;
  networkActivityLevel: 'none' | 'low' | 'moderate' | 'high';
  wasteScore: number; // 0-100
  wasteCategories: WasteCategory[];
  recommendationSummary: string;
  potentialMonthlySavings: number;
  riskLevel: RiskLevel;
  lastScannedAt: string;
  isProduction: boolean;
  hasDoNotModifyTag: boolean;
  currentSpec: string; // e.g. "m5.4xlarge (16 vCPU, 64 GB)"
  recommendedSpec?: string; // e.g. "m5.xlarge (4 vCPU, 16 GB)"
  metricsHistory: ResourceMetricPoint[];
}

export interface WasteFinding {
  id: string;
  organizationId: string;
  resourceId: string;
  resourceName: string;
  resourceType: ResourceType;
  provider: CloudProvider;
  accountName: string;
  category: WasteCategory;
  title: string;
  description: string;
  evidence: {
    avgCpuLast30Days: number;
    avgMemLast30Days: number;
    networkTrafficMB: number;
    daysIdle: number;
    unattachedSinceDays?: number;
    lastCostChange?: string;
  };
  currentCostMonthly: number;
  potentialSavingsMonthly: number;
  potentialSavingsAnnual: number;
  wasteScore: number;
  confidenceScore: number; // 0-100%
  riskLevel: RiskLevel;
  recommendedAction: string;
  actionType: 'rightsize' | 'stop' | 'terminate' | 'cleanup_snapshot' | 'tier_storage' | 'delete_unattached';
  createdAt: string;
  status: RemediationStatus;
}

export interface SavingsOpportunity {
  id: string;
  findingId: string;
  resourceId: string;
  resourceName: string;
  provider: CloudProvider;
  accountName: string;
  environment: string;
  title: string;
  actionSummary: string;
  currentMonthlyCost: number;
  estimatedMonthlySavings: number;
  estimatedAnnualSavings: number;
  confidencePercent: number;
  riskLevel: RiskLevel;
  priorityScore: number; // calculated 0-100
  priorityLevel: PriorityLevel;
  status: RemediationStatus;
  complexity: 'simple' | 'moderate' | 'complex';
  implementationMethod: 'automated' | 'assisted' | 'manual';
  requiresMaintenanceWindow: boolean;
}

export interface RemediationAction {
  id: string;
  opportunityId: string;
  findingId: string;
  resourceId: string;
  resourceName: string;
  provider: CloudProvider;
  actionType: string;
  description: string;
  environment: string;
  isProduction: boolean;
  status: RemediationStatus;
  approvedBy?: string;
  approvedByRole?: string;
  approvedAt?: string;
  approvalNotes?: string;
  scheduledFor?: string;
  executedAt?: string;
  executedBy?: string;
  executionLogs: string[];
  dryRunOutput?: {
    preCheckPassed: boolean;
    backupSnapshotId?: string;
    impactPrediction: string;
    rollbackScript: string;
  };
  estimatedMonthlySavings: number;
  riskLevel: RiskLevel;
}

export interface SavingsLedgerEntry {
  id: string;
  organizationId: string;
  findingId: string;
  resourceId: string;
  resourceName: string;
  provider: CloudProvider;
  remediationCompletedAt: string;
  baselineDailyCost: number;
  baselineMonthlyCost: number;
  postRemediationDailyCost: number;
  postRemediationMonthlyCost: number;
  verifiedMonthlySavings: number;
  verifiedAnnualSavings: number;
  verificationWindowDays: number;
  verificationMethodology: 'Cloud Cost Baseline Delta' | 'API Metered Delta' | 'Storage Volume Delta';
  verificationDate: string;
  verificationStatus: VerificationStatus;
  feePercentage: number; // e.g. 15%
  platformFee: number; // Verified Savings * Fee%
  customerNetSavings: number; // Verified Savings - Platform Fee
  confidenceScore: number;
  auditSignature: string;
}

export interface GovernancePolicy {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  category: 'tagging' | 'idle_time' | 'snapshot_retention' | 'unapproved_region' | 'public_exposure' | 'budget_threshold';
  provider: CloudProvider | 'ALL';
  resourceType: ResourceType | 'ALL';
  condition: string; // e.g. "CPU < 5% for > 14 days"
  thresholdValue: number;
  thresholdUnit: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  action: 'create_recommendation' | 'flag_violation' | 'send_alert' | 'require_remediation';
  environmentScope: ('production' | 'staging' | 'development' | 'sandbox')[];
  enabled: boolean;
  violationCount: number;
  lastEvaluatedAt: string;
}

export interface PolicyViolation {
  id: string;
  policyId: string;
  policyName: string;
  resourceId: string;
  resourceName: string;
  provider: CloudProvider;
  environment: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  detectedAt: string;
  details: string;
  status: 'active' | 'resolved' | 'exempted';
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  companySize: string;
  monthlyCloudSpend: number;
  plan: 'starter' | 'growth' | 'enterprise';
  feePercentage: number;
  baseFeeMonthly: number;
  currency: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  status: 'active' | 'invited' | 'disabled';
  lastActiveAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  userEmail: string;
  userRole: UserRole;
  action: string;
  category: 'auth' | 'cloud_account' | 'remediation' | 'approval' | 'policy' | 'billing' | 'system';
  resourceId?: string;
  resourceName?: string;
  details: string;
  beforeState?: string;
  afterState?: string;
  ipAddress: string;
  result: 'success' | 'warning' | 'failure';
}

export interface Invoice {
  id: string;
  organizationId: string;
  periodStart: string;
  periodEnd: string;
  basePlatformFee: number;
  verifiedSavingsTotal: number;
  feePercentage: number;
  performanceFee: number;
  totalAmountDue: number;
  status: 'paid' | 'pending' | 'draft' | 'disputed';
  invoiceNumber: string;
  generatedAt: string;
  paidAt?: string;
}

export interface CopilotMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  content: string;
  dataReferences?: {
    type: 'resource' | 'finding' | 'savings' | 'policy';
    id: string;
    label: string;
  }[];
}
