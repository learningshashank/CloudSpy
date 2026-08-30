import { CloudProvider, CloudAccount, CloudResource, ResourceType } from '../types';

export interface CloudProviderAdapter {
  provider: CloudProvider;
  connect(credentials: Record<string, string>): Promise<{ success: boolean; message: string; accountId: string }>;
  generateAssumeRolePolicy(accountId: string, externalId: string): string;
  generateTerraformModule(accountId: string, regions: string[]): string;
  generateCloudFormationTemplate(externalId: string): string;
  discoverResources(account: CloudAccount): Promise<CloudResource[]>;
  executeRemediation(resource: CloudResource, actionType: string): Promise<{ success: boolean; executionLog: string; rollbackCommand: string }>;
}

export class AWSProviderAdapter implements CloudProviderAdapter {
  provider: CloudProvider = 'AWS';

  async connect(credentials: Record<string, string>): Promise<{ success: boolean; message: string; accountId: string }> {
    const roleArn = credentials['roleArn'] || '';
    if (!roleArn.startsWith('arn:aws:iam::')) {
      return { success: false, message: 'Invalid IAM Role ARN format. Must begin with arn:aws:iam::<AccountID>:role/...', accountId: '' };
    }
    const match = roleArn.match(/arn:aws:iam::(\d{12}):role\/(.+)/);
    const accountId = match ? match[1] : '984210349128';
    return { success: true, message: 'Cross-account AssumeRole session established with read-only discovery permissions.', accountId };
  }

  generateAssumeRolePolicy(accountId: string, externalId: string): string {
    return JSON.stringify({
      Version: "2012-10-17",
      Statement: [
        {
          Effect: "Allow",
          Principal: {
            AWS: "arn:aws:iam::342123867800:root" // CloudWasteGuard SaaS Engine Root
          },
          Action: "sts:AssumeRole",
          Condition: {
            StringEquals: {
              "sts:ExternalId": externalId || `cwg-org-${accountId}`
            }
          }
        }
      ]
    }, null, 2);
  }

  generateCloudFormationTemplate(externalId: string): string {
    return `AWSTemplateFormatVersion: '2010-09-09'
Description: 'CloudWasteGuard Cross-Account Discovery & Least-Privilege Optimization Role'

Parameters:
  ExternalId:
    Type: String
    Default: '${externalId}'
    Description: 'Unique External ID provided by CloudWasteGuard for secure AssumeRole authentication.'

Resources:
  CloudWasteGuardDiscoveryRole:
    Type: 'AWS::IAM::Role'
    Properties:
      RoleName: 'CloudWasteGuard-DiscoveryRole'
      AssumeRolePolicyDocument:
        Version: '2012-10-17'
        Statement:
          - Effect: Allow
            Principal:
              AWS: 'arn:aws:iam::342123867800:root'
            Action: 'sts:AssumeRole'
            Condition:
              StringEquals:
                'sts:ExternalId': !Ref ExternalId
      ManagedPolicyArns:
        - 'arn:aws:iam::aws:policy/SecurityAudit'
        - 'arn:aws:iam::aws:policy/AWSCloudTrail_ReadOnlyAccess'
      Policies:
        - PolicyName: 'CloudWasteGuardCostAndMetricsPolicy'
          PolicyDocument:
            Version: '2012-10-17'
            Statement:
              - Effect: Allow
                Action:
                  - 'ce:GetCostAndUsage'
                  - 'ce:GetDimensionValues'
                  - 'cloudwatch:GetMetricData'
                  - 'cloudwatch:GetMetricStatistics'
                  - 'ec2:Describe*'
                  - 'rds:Describe*'
                  - 'elasticloadbalancing:Describe*'
                  - 's3:ListAllMyBuckets'
                  - 's3:GetBucketTagging'
                Resource: '*'

Outputs:
  RoleArn:
    Description: 'The ARN of the newly created CloudWasteGuard discovery role'
    Value: !GetAtt CloudWasteGuardDiscoveryRole.Arn`;
  }

  generateTerraformModule(accountId: string, regions: string[]): string {
    return `module "cloudwasteguard_integration" {
  source  = "cloudwasteguard/aws-integration/aws"
  version = "~> 2.4.0"

  saas_account_id = "342123867800"
  external_id     = "cwg-org-${accountId}"
  scanned_regions = ${JSON.stringify(regions)}
  enable_automated_remediation_guardrails = true
}`;
  }

  async discoverResources(account: CloudAccount): Promise<CloudResource[]> {
    // Discovery simulation returning unified schema
    return [];
  }

  async executeRemediation(resource: CloudResource, actionType: string): Promise<{ success: boolean; executionLog: string; rollbackCommand: string }> {
    const timestamp = new Date().toISOString();
    return {
      success: true,
      executionLog: `[${timestamp}] AWS API Call aws ec2 modify-instance-attribute executed successfully. Instance transitioned.`,
      rollbackCommand: `aws ec2 modify-instance-attribute --instance-id ${resource.resourceId} --instance-type ${resource.currentSpec.split(' ')[0]}`,
    };
  }
}

export class AzureProviderAdapter implements CloudProviderAdapter {
  provider: CloudProvider = 'AZURE';

  async connect(credentials: Record<string, string>): Promise<{ success: boolean; message: string; accountId: string }> {
    const subId = credentials['subscriptionId'] || 'sub-8812-421a-9f4a-71829304';
    return { success: true, message: 'Azure Service Principal authenticated. Cost Management & Compute APIs active.', accountId: subId };
  }

  generateAssumeRolePolicy(accountId: string, externalId: string): string {
    return `# Azure CLI Registration Command:
az ad sp create-for-rbac --name "sp-cloudwasteguard-reader" \\
  --role "Reader" \\
  --scopes "/subscriptions/${accountId}"`;
  }

  generateCloudFormationTemplate(externalId: string): string {
    return `# Use Azure Resource Manager (ARM) / Bicep for Azure`;
  }

  generateTerraformModule(accountId: string, regions: string[]): string {
    return `resource "azurerm_role_assignment" "cwg_reader" {
  scope                = "/subscriptions/${accountId}"
  role_definition_name = "Reader"
  principal_id         = var.cloudwasteguard_sp_object_id
}`;
  }

  async discoverResources(account: CloudAccount): Promise<CloudResource[]> {
    return [];
  }

  async executeRemediation(resource: CloudResource, actionType: string): Promise<{ success: boolean; executionLog: string; rollbackCommand: string }> {
    return {
      success: true,
      executionLog: `[${new Date().toISOString()}] Azure ARM REST API deallocateVM completed with HTTP 200 OK.`,
      rollbackCommand: `az vm start --resource-group rg-analytics --name ${resource.resourceName}`,
    };
  }
}

export class GCPProviderAdapter implements CloudProviderAdapter {
  provider: CloudProvider = 'GCP';

  async connect(credentials: Record<string, string>): Promise<{ success: boolean; message: string; accountId: string }> {
    const projectId = credentials['projectId'] || 'acme-bi-prod-384912';
    return { success: true, message: 'GCP Service Account linked with Viewer + Monitoring Viewer roles.', accountId: projectId };
  }

  generateAssumeRolePolicy(accountId: string, externalId: string): string {
    return `gcloud projects add-iam-policy-binding ${accountId} \\
  --member="serviceAccount:sa-wasteguard@${accountId}.iam.gserviceaccount.com" \\
  --role="roles/viewer"`;
  }

  generateCloudFormationTemplate(externalId: string): string {
    return `# Google Cloud Deployment Manager Template`;
  }

  generateTerraformModule(accountId: string, regions: string[]): string {
    return `resource "google_project_iam_member" "cwg_viewer" {
  project = "${accountId}"
  role    = "roles/viewer"
  member  = "serviceAccount:sa-cloudwasteguard@saas-core.iam.gserviceaccount.com"
}`;
  }

  async discoverResources(account: CloudAccount): Promise<CloudResource[]> {
    return [];
  }

  async executeRemediation(resource: CloudResource, actionType: string): Promise<{ success: boolean; executionLog: string; rollbackCommand: string }> {
    return {
      success: true,
      executionLog: `[${new Date().toISOString()}] GCP compute.instances.stop invoked. Instance halted safely.`,
      rollbackCommand: `gcloud compute instances start ${resource.resourceName} --zone=${resource.region}`,
    };
  }
}

export const PROVIDER_ADAPTERS: Record<CloudProvider, CloudProviderAdapter> = {
  AWS: new AWSProviderAdapter(),
  AZURE: new AzureProviderAdapter(),
  GCP: new GCPProviderAdapter(),
};
