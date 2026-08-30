import { CloudResource, WasteFinding, SavingsOpportunity, PriorityLevel, RiskLevel, WasteCategory } from '../types';

export interface WasteScoreBreakdown {
  totalScore: number;
  costImpactScore: number; // 35%
  utilizationScore: number; // 25%
  activityScore: number; // 20%
  ageScore: number; // 10%
  metadataScore: number; // 10%
  classification: 'Healthy' | 'Watch' | 'Moderate Waste' | 'High Waste' | 'Critical Waste';
}

export class WasteDetectionEngine {
  /**
   * Calculates the multi-factor waste score (0-100)
   * Formula:
   * 35% Cost Impact (normalized against monthly cost tiers)
   * 25% Low Utilization (100 - avg(CPU, Memory))
   * 20% Inactivity (days without meaningful traffic / active writes)
   * 10% Age & Retention
   * 10% Ownership & Metadata (missing tags, unattached status)
   */
  public static calculateWasteScore(resource: CloudResource): WasteScoreBreakdown {
    // 1. Cost Impact (0-100)
    let costImpact = 0;
    if (resource.monthlyCost >= 1000) costImpact = 100;
    else if (resource.monthlyCost >= 500) costImpact = 85;
    else if (resource.monthlyCost >= 200) costImpact = 70;
    else if (resource.monthlyCost >= 50) costImpact = 50;
    else costImpact = 30;

    // 2. Utilization Deficit (0-100)
    const avgUtil = (resource.cpuUtilization + (resource.memoryUtilization || resource.cpuUtilization)) / 2;
    const utilizationDeficit = Math.max(0, 100 - avgUtil);

    // 3. Inactivity Score (0-100)
    let activityScore = 0;
    if (resource.status === 'unattached' || resource.status === 'stale') activityScore = 100;
    else if (resource.networkActivityLevel === 'none') activityScore = 90;
    else if (resource.networkActivityLevel === 'low') activityScore = 65;
    else if (resource.networkActivityLevel === 'moderate') activityScore = 30;
    else activityScore = 10;

    // 4. Age & Retention Score (0-100)
    const createdDate = new Date(resource.createdAt);
    const ageInDays = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
    let ageScore = 0;
    if (ageInDays > 365) ageScore = 100;
    else if (ageInDays > 180) ageScore = 80;
    else if (ageInDays > 90) ageScore = 60;
    else if (ageInDays > 30) ageScore = 40;
    else ageScore = 15;

    // 5. Metadata / Ownership Score (0-100)
    const hasOwner = Boolean(resource.tags['Owner'] || resource.owner);
    const hasEnv = Boolean(resource.tags['Environment'] || resource.environment);
    const hasCostCenter = Boolean(resource.tags['CostCenter']);
    let metadataScore = 0;
    if (!hasOwner && !hasEnv && !hasCostCenter) metadataScore = 100;
    else if (!hasOwner || !hasCostCenter) metadataScore = 60;
    else metadataScore = 20;

    const weightedScore = Math.round(
      (0.35 * costImpact) +
      (0.25 * utilizationDeficit) +
      (0.20 * activityScore) +
      (0.10 * ageScore) +
      (0.10 * metadataScore)
    );

    const clampedScore = Math.min(100, Math.max(0, weightedScore));

    let classification: 'Healthy' | 'Watch' | 'Moderate Waste' | 'High Waste' | 'Critical Waste' = 'Healthy';
    if (clampedScore > 80) classification = 'Critical Waste';
    else if (clampedScore > 60) classification = 'High Waste';
    else if (clampedScore > 40) classification = 'Moderate Waste';
    else if (clampedScore > 20) classification = 'Watch';
    else classification = 'Healthy';

    return {
      totalScore: clampedScore,
      costImpactScore: Math.round(costImpact),
      utilizationScore: Math.round(utilizationDeficit),
      activityScore: Math.round(activityScore),
      ageScore: Math.round(ageScore),
      metadataScore: Math.round(metadataScore),
      classification,
    };
  }

  /**
   * Evaluates modular waste detection rules on a resource
   */
  public static evaluateResourceRules(resource: CloudResource): WasteFinding | null {
    if (resource.wasteScore < 40) return null;

    let category: WasteCategory = 'idle_compute';
    let title = '';
    let description = '';
    let actionType: WasteFinding['actionType'] = 'rightsize';
    let potentialSavings = resource.potentialMonthlySavings || Math.round(resource.monthlyCost * 0.7);

    if (resource.status === 'unattached') {
      category = 'orphaned_storage';
      title = `Orphaned ${resource.resourceType} Resource`;
      description = `${resource.resourceName} has remained unattached/unassociated, incurring persistent idle cost.`;
      actionType = 'delete_unattached';
      potentialSavings = resource.monthlyCost;
    } else if (resource.resourceType === 'Snapshot') {
      category = 'old_snapshots';
      title = `Expired Snapshot Retention Policy`;
      description = `Snapshot exceeds recommended retention window (>90 days).`;
      actionType = 'cleanup_snapshot';
      potentialSavings = resource.monthlyCost;
    } else if (resource.resourceType === 'NAT_Gateway') {
      category = 'idle_nat_gateways';
      title = `Idle NAT Gateway Incurring Hourly Base Cost`;
      description = `NAT Gateway has processed minimal network bandwidth over the last 30 days.`;
      actionType = 'terminate';
      potentialSavings = resource.monthlyCost;
    } else if (resource.resourceType === 'ELB' || resource.resourceType === 'Azure_ALB' || resource.resourceType === 'GCP_Load_Balancer') {
      category = 'unused_load_balancers';
      title = `Unused Load Balancer with Zero Targets`;
      description = `Load Balancer has no healthy backend targets and zero HTTP/TCP traffic.`;
      actionType = 'terminate';
      potentialSavings = resource.monthlyCost;
    } else if (resource.resourceType === 'RDS' || resource.resourceType === 'Azure_SQL' || resource.resourceType === 'Cloud_SQL') {
      category = 'underutilized_databases';
      title = `Overprovisioned Database Instance`;
      description = `Database utilization (CPU ${resource.cpuUtilization}%, RAM ${resource.memoryUtilization}%) is well below provisioned capacity.`;
      actionType = 'rightsize';
      potentialSavings = Math.round(resource.monthlyCost * 0.65);
    } else if (resource.resourceType === 'EKS' || resource.resourceType === 'AKS' || resource.resourceType === 'GKE') {
      category = 'idle_kubernetes';
      title = `Overprovisioned Kubernetes Node Pool`;
      description = `Fixed size cluster with average request utilization below 15%.`;
      actionType = 'rightsize';
      potentialSavings = Math.round(resource.monthlyCost * 0.6);
    } else if (resource.resourceType === 'S3' || resource.resourceType === 'Azure_Blob' || resource.resourceType === 'GCS') {
      category = 'storage_tier_waste';
      title = `Inefficient Hot/Standard Storage Tier`;
      description = `Bulk data hasn't been accessed in over 180 days. Transition to Cold/Archive tier.`;
      actionType = 'tier_storage';
      potentialSavings = Math.round(resource.monthlyCost * 0.8);
    } else {
      category = resource.cpuUtilization < 5 ? 'idle_compute' : 'oversized_resources';
      title = resource.cpuUtilization < 5 ? `Idle Compute Resource (${resource.currentSpec})` : `Oversized Virtual Machine (${resource.currentSpec})`;
      description = `Average CPU is ${resource.cpuUtilization}% over the past 30 days.`;
      actionType = resource.cpuUtilization < 2 && resource.environment !== 'production' ? 'stop' : 'rightsize';
      potentialSavings = resource.potentialMonthlySavings || Math.round(resource.monthlyCost * 0.7);
    }

    return {
      id: `find-auto-${resource.id}`,
      organizationId: resource.organizationId,
      resourceId: resource.id,
      resourceName: resource.resourceName,
      resourceType: resource.resourceType,
      provider: resource.provider,
      accountName: resource.accountName,
      category,
      title,
      description,
      evidence: {
        avgCpuLast30Days: resource.cpuUtilization,
        avgMemLast30Days: resource.memoryUtilization,
        networkTrafficMB: resource.networkActivityLevel === 'none' ? 0 : 25,
        daysIdle: 30,
        unattachedSinceDays: resource.status === 'unattached' ? 45 : undefined,
      },
      currentCostMonthly: resource.monthlyCost,
      potentialSavingsMonthly: potentialSavings,
      potentialSavingsAnnual: potentialSavings * 12,
      wasteScore: resource.wasteScore,
      confidenceScore: resource.status === 'unattached' ? 99 : (resource.hasDoNotModifyTag ? 70 : 94),
      riskLevel: resource.isProduction ? (resource.hasDoNotModifyTag ? 'CRITICAL' : 'MEDIUM') : 'LOW',
      recommendedAction: resource.recommendationSummary,
      actionType,
      createdAt: new Date().toISOString(),
      status: 'new',
    };
  }

  /**
   * Calculates priority and generates a savings opportunity
   */
  public static createSavingsOpportunity(finding: WasteFinding, resource: CloudResource): SavingsOpportunity {
    // Priority Formula: Savings Impact * Confidence * Safety * Ease
    const savingsNormalized = Math.min(100, (finding.potentialSavingsMonthly / 1000) * 100);
    const confidenceNormalized = finding.confidenceScore / 100;
    
    let safetyFactor = 1.0;
    if (finding.riskLevel === 'LOW') safetyFactor = 1.0;
    else if (finding.riskLevel === 'MEDIUM') safetyFactor = 0.8;
    else if (finding.riskLevel === 'HIGH') safetyFactor = 0.5;
    else safetyFactor = 0.2; // Critical risk

    let easeFactor = 0.9;
    if (finding.actionType === 'delete_unattached' || finding.actionType === 'stop') easeFactor = 1.0;
    else if (finding.actionType === 'rightsize') easeFactor = 0.8;
    else easeFactor = 0.7;

    const rawPriorityScore = Math.round(savingsNormalized * confidenceNormalized * safetyFactor * easeFactor);
    const priorityScore = Math.min(100, Math.max(10, rawPriorityScore));

    let priorityLevel: PriorityLevel = 'LOW';
    if (priorityScore >= 85) priorityLevel = 'CRITICAL';
    else if (priorityScore >= 65) priorityLevel = 'HIGH';
    else if (priorityScore >= 45) priorityLevel = 'MEDIUM';
    else priorityLevel = 'LOW';

    return {
      id: `opp-auto-${finding.id}`,
      findingId: finding.id,
      resourceId: resource.id,
      resourceName: resource.resourceName,
      provider: resource.provider,
      accountName: resource.accountName,
      environment: resource.environment,
      title: finding.title,
      actionSummary: resource.recommendationSummary,
      currentMonthlyCost: resource.monthlyCost,
      estimatedMonthlySavings: finding.potentialSavingsMonthly,
      estimatedAnnualSavings: finding.potentialSavingsAnnual,
      confidencePercent: finding.confidenceScore,
      riskLevel: finding.riskLevel,
      priorityScore,
      priorityLevel,
      status: 'new',
      complexity: finding.actionType === 'rightsize' && resource.isProduction ? 'moderate' : 'simple',
      implementationMethod: resource.hasDoNotModifyTag ? 'manual' : (resource.isProduction ? 'assisted' : 'automated'),
      requiresMaintenanceWindow: resource.isProduction && (resource.resourceType === 'RDS' || resource.resourceType === 'Cloud_SQL'),
    };
  }
}
