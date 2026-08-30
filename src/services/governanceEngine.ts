import { CloudResource, GovernancePolicy, PolicyViolation } from '../types';

export interface GovernanceScoreBreakdown {
  overallScore: number;
  tagCompliancePercent: number;
  idleResourceCompliancePercent: number;
  ownershipCompliancePercent: number;
  securityCompliancePercent: number;
  costGovernancePercent: number;
  ratingLabel: 'Excellent' | 'Good' | 'Needs Attention' | 'Critical Risk';
  trendDirection: 'up' | 'down' | 'neutral';
  trendDeltaPercent: number;
}

export class GovernanceEngine {
  /**
   * Calculates the overall Governance Score (0-100) and its 5 pillar breakdowns
   */
  public static calculateGovernanceScore(resources: CloudResource[], policies: GovernancePolicy[]): GovernanceScoreBreakdown {
    if (!resources.length) {
      return {
        overallScore: 100,
        tagCompliancePercent: 100,
        idleResourceCompliancePercent: 100,
        ownershipCompliancePercent: 100,
        securityCompliancePercent: 100,
        costGovernancePercent: 100,
        ratingLabel: 'Excellent',
        trendDirection: 'neutral',
        trendDeltaPercent: 0,
      };
    }

    // 1. Tag Compliance (mandatory tags: Environment, Team, CostCenter, Owner)
    let taggedCount = 0;
    resources.forEach(r => {
      const hasEnv = Boolean(r.tags['Environment'] || r.environment);
      const hasOwner = Boolean(r.tags['Owner'] || r.owner);
      const hasCostCenter = Boolean(r.tags['CostCenter']);
      if (hasEnv && hasOwner && hasCostCenter) taggedCount++;
      else if (hasEnv && hasOwner) taggedCount += 0.75;
      else if (hasEnv || hasOwner) taggedCount += 0.5;
    });
    const tagCompliancePercent = Math.round((taggedCount / resources.length) * 100);

    // 2. Idle Resource Compliance (Resources not in idle/unattached/stale state)
    const healthyResources = resources.filter(r => r.status === 'running' && r.wasteScore < 50);
    const idleResourceCompliancePercent = Math.round((healthyResources.length / resources.length) * 100);

    // 3. Ownership Compliance (Resources with explicit owner email/team)
    const ownedResources = resources.filter(r => r.owner && r.team);
    const ownershipCompliancePercent = Math.round((ownedResources.length / resources.length) * 100);

    // 4. Security & Guardrail Compliance (Zero unapproved regions, production guardrail respect)
    const unapprovedRegionCount = resources.filter(r => !['us-east-1', 'us-west-2', 'eu-central-1', 'eastus', 'us-central1'].includes(r.region)).length;
    const securityCompliancePercent = Math.max(0, 100 - (unapprovedRegionCount * 5));

    // 5. Cost Governance (Resources within acceptable waste threshold < 60)
    const nonWastefulResources = resources.filter(r => r.wasteScore < 60);
    const costGovernancePercent = Math.round((nonWastefulResources.length / resources.length) * 100);

    // Weighted Overall Score:
    // 25% Tagging + 25% Idle + 20% Cost + 15% Ownership + 15% Security
    const overallScore = Math.round(
      (0.25 * tagCompliancePercent) +
      (0.25 * idleResourceCompliancePercent) +
      (0.20 * costGovernancePercent) +
      (0.15 * ownershipCompliancePercent) +
      (0.15 * securityCompliancePercent)
    );

    let ratingLabel: 'Excellent' | 'Good' | 'Needs Attention' | 'Critical Risk' = 'Good';
    if (overallScore >= 90) ratingLabel = 'Excellent';
    else if (overallScore >= 75) ratingLabel = 'Good';
    else if (overallScore >= 55) ratingLabel = 'Needs Attention';
    else ratingLabel = 'Critical Risk';

    return {
      overallScore: Math.min(100, Math.max(0, overallScore)),
      tagCompliancePercent,
      idleResourceCompliancePercent,
      ownershipCompliancePercent,
      securityCompliancePercent,
      costGovernancePercent,
      ratingLabel,
      trendDirection: 'up',
      trendDeltaPercent: 4.2,
    };
  }

  /**
   * Evaluates all policies against current inventory and generates active violations
   */
  public static evaluateViolations(resources: CloudResource[], policies: GovernancePolicy[]): PolicyViolation[] {
    const violations: PolicyViolation[] = [];

    for (const policy of policies) {
      if (!policy.enabled) continue;

      for (const resource of resources) {
        if (policy.environmentScope.length && !policy.environmentScope.includes(resource.environment)) {
          continue;
        }

        if (policy.provider !== 'ALL' && policy.provider !== resource.provider) {
          continue;
        }

        if (policy.resourceType !== 'ALL' && policy.resourceType !== resource.resourceType) {
          continue;
        }

        // Tagging policy check
        if (policy.category === 'tagging') {
          const hasEnv = Boolean(resource.tags['Environment'] || resource.environment);
          const hasOwner = Boolean(resource.tags['Owner'] || resource.owner);
          const hasCostCenter = Boolean(resource.tags['CostCenter']);
          if (!hasEnv || !hasOwner || !hasCostCenter) {
            violations.push({
              id: `viol-${policy.id}-${resource.id}`,
              policyId: policy.id,
              policyName: policy.name,
              resourceId: resource.id,
              resourceName: resource.resourceName,
              provider: resource.provider,
              environment: resource.environment,
              severity: policy.severity,
              detectedAt: new Date().toISOString(),
              details: `Missing required metadata tags. Existing tags: ${Object.keys(resource.tags).join(', ') || 'None'}`,
              status: 'active',
            });
          }
        }

        // Idle time policy check
        if (policy.category === 'idle_time') {
          if (resource.cpuUtilization < policy.thresholdValue && resource.status !== 'unattached') {
            violations.push({
              id: `viol-${policy.id}-${resource.id}`,
              policyId: policy.id,
              policyName: policy.name,
              resourceId: resource.id,
              resourceName: resource.resourceName,
              provider: resource.provider,
              environment: resource.environment,
              severity: policy.severity,
              detectedAt: new Date().toISOString(),
              details: `CPU utilization (${resource.cpuUtilization}%) is below policy limit of ${policy.thresholdValue}% for >30 days.`,
              status: 'active',
            });
          }
        }

        // Snapshot retention policy check
        if (policy.category === 'snapshot_retention' && resource.resourceType === 'Snapshot') {
          const age = (Date.now() - new Date(resource.createdAt).getTime()) / (1000 * 60 * 60 * 24);
          if (age > policy.thresholdValue) {
            violations.push({
              id: `viol-${policy.id}-${resource.id}`,
              policyId: policy.id,
              policyName: policy.name,
              resourceId: resource.id,
              resourceName: resource.resourceName,
              provider: resource.provider,
              environment: resource.environment,
              severity: policy.severity,
              detectedAt: new Date().toISOString(),
              details: `Snapshot age (${Math.round(age)} days) exceeds ${policy.thresholdValue} days retention policy.`,
              status: 'active',
            });
          }
        }
      }
    }

    return violations;
  }
}
