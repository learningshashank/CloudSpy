import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { CloudProvider, CloudResource, ResourceType } from '../../types';
import { ResourceDetailModal } from './ResourceDetailModal';
import { 
  Search, 
  Filter, 
  Download, 
  Layers, 
  ArrowUpDown, 
  ExternalLink, 
  Lock, 
  CheckSquare, 
  Square,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

export const ResourceExplorerView: React.FC = () => {
  const { 
    resources, 
    selectedResource, 
    setSelectedResource, 
    addToast, 
    approveRemediation 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [providerFilter, setProviderFilter] = useState<string>('ALL');
  const [envFilter, setEnvFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [wasteScoreFilter, setWasteScoreFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'cost' | 'wasteScore' | 'cpu' | 'name'>('wasteScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Unique resource types
  const availableTypes = useMemo(() => {
    return Array.from(new Set(resources.map(r => r.resourceType)));
  }, [resources]);

  // Filtered & Sorted resources
  const filteredResources = useMemo(() => {
    return resources.filter(r => {
      // Search
      const matchesSearch = 
        r.resourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.resourceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.team.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // Provider
      if (providerFilter !== 'ALL' && r.provider !== providerFilter) return false;

      // Environment
      if (envFilter !== 'ALL' && r.environment !== envFilter) return false;

      // Type
      if (typeFilter !== 'ALL' && r.resourceType !== typeFilter) return false;

      // Waste Score
      if (wasteScoreFilter === 'CRITICAL' && r.wasteScore < 80) return false;
      if (wasteScoreFilter === 'HIGH' && (r.wasteScore < 60 || r.wasteScore >= 80)) return false;
      if (wasteScoreFilter === 'MODERATE' && (r.wasteScore < 40 || r.wasteScore >= 60)) return false;

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'cost') comparison = a.monthlyCost - b.monthlyCost;
      else if (sortBy === 'wasteScore') comparison = a.wasteScore - b.wasteScore;
      else if (sortBy === 'cpu') comparison = a.cpuUtilization - b.cpuUtilization;
      else comparison = a.resourceName.localeCompare(b.resourceName);

      return sortOrder === 'desc' ? -comparison : comparison;
    });
  }, [resources, searchQuery, providerFilter, envFilter, typeFilter, wasteScoreFilter, sortBy, sortOrder]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredResources.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredResources.map(r => r.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleExportCSV = () => {
    const headers = ['Provider', 'Resource Name', 'Resource ID', 'Type', 'Region', 'Environment', 'Owner', 'Monthly Cost', 'CPU Util %', 'Waste Score', 'Potential Savings', 'Status'];
    const rows = filteredResources.map(r => [
      r.provider,
      r.resourceName,
      r.resourceId,
      r.resourceType,
      r.region,
      r.environment,
      r.owner,
      r.monthlyCost,
      r.cpuUtilization,
      r.wasteScore,
      r.potentialMonthlySavings,
      r.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `cloudwasteguard_resources_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('CSV Exported', `Exported ${filteredResources.length} cloud resources to CSV file.`, 'success');
  };

  return (
    <div className="space-y-4 pb-8 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]"></span>
            <h1 className="text-sm font-bold tracking-tight text-white font-mono uppercase">Multi-Cloud Infrastructure Matrix</h1>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400 font-mono">
            Unified resource topology across AWS, Azure, and GCP with live CPU, IOPS, and waste scoring.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-200 hover:bg-white/10 transition-colors"
          >
            <Download className="h-3 w-3" />
            <span>EXPORT CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-lg border border-white/5 bg-[#161920] p-3 space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 text-xs">
          {/* Search */}
          <div className="relative md:col-span-2">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search resource name, ID, owner, team..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded border border-white/10 bg-[#090B0E] py-1.5 pl-8 pr-3 text-[11px] font-mono text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Provider Filter */}
          <div>
            <select
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
              className="w-full rounded border border-white/10 bg-[#090B0E] py-1.5 px-2 text-[11px] font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="ALL">ALL PROVIDERS</option>
              <option value="AWS">AWS</option>
              <option value="AZURE">AZURE</option>
              <option value="GCP">GCP</option>
            </select>
          </div>

          {/* Environment Filter */}
          <div>
            <select
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value)}
              className="w-full rounded border border-white/10 bg-[#090B0E] py-1.5 px-2 text-[11px] font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="ALL">ALL ENVIRONMENTS</option>
              <option value="production">PRODUCTION</option>
              <option value="staging">STAGING</option>
              <option value="development">DEVELOPMENT</option>
            </select>
          </div>

          {/* Waste Score Filter */}
          <div>
            <select
              value={wasteScoreFilter}
              onChange={(e) => setWasteScoreFilter(e.target.value)}
              className="w-full rounded border border-white/10 bg-[#090B0E] py-1.5 px-2 text-[11px] font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="ALL">ALL WASTE SCORES</option>
              <option value="CRITICAL">CRITICAL (&gt; 80)</option>
              <option value="HIGH">HIGH (60-79)</option>
              <option value="MODERATE">MODERATE (40-59)</option>
            </select>
          </div>
        </div>

        {/* Selected Batch Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between rounded border border-indigo-500/30 bg-indigo-600/10 p-2 text-[11px] font-mono text-indigo-300">
            <span>{selectedIds.length} resources selected</span>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  addToast('Bulk Review', `Queued ${selectedIds.length} resources for engineering review.`, 'info');
                  setSelectedIds([]);
                }}
                className="rounded bg-indigo-600 px-2.5 py-1 text-white font-bold text-[10px] hover:bg-indigo-500"
              >
                QUEUE BATCH REVIEW
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Resource Inventory Table */}
      <div className="rounded-lg border border-white/5 bg-[#161920] overflow-hidden flex flex-col">
        <div className="px-4 py-2 bg-[#1C2028] border-b border-white/5 flex items-center justify-between">
          <span className="text-white text-[11px] font-mono font-bold uppercase tracking-wider">
            Inventory Table ({filteredResources.length} matched)
          </span>
          <span className="text-[10px] font-mono text-slate-400">SORT: {sortBy.toUpperCase()} ({sortOrder.toUpperCase()})</span>
        </div>

        <div className="overflow-x-auto p-2">
          <table className="w-full text-left text-[11px] font-mono border-separate border-spacing-y-1">
            <thead className="text-slate-500">
              <tr className="uppercase text-[9px] tracking-widest">
                <th className="py-2 px-3 w-8">
                  <button onClick={toggleSelectAll} className="text-slate-400 hover:text-white">
                    {selectedIds.length === filteredResources.length && filteredResources.length > 0 ? (
                      <CheckSquare className="h-3.5 w-3.5 text-indigo-400" />
                    ) : (
                      <Square className="h-3.5 w-3.5" />
                    )}
                  </button>
                </th>
                <th className="py-2 px-3 font-semibold">Resource Details</th>
                <th className="py-2 px-3 font-semibold">Provider</th>
                <th className="py-2 px-3 font-semibold">Environment</th>
                <th className="py-2 px-3 font-semibold">
                  <button 
                    onClick={() => {
                      setSortBy('cost');
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    }}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    <span>Monthly Cost</span>
                    <ArrowUpDown className="h-2.5 w-2.5" />
                  </button>
                </th>
                <th className="py-2 px-3 font-semibold">
                  <button 
                    onClick={() => {
                      setSortBy('cpu');
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    }}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    <span>CPU Util</span>
                    <ArrowUpDown className="h-2.5 w-2.5" />
                  </button>
                </th>
                <th className="py-2 px-3 font-semibold">
                  <button 
                    onClick={() => {
                      setSortBy('wasteScore');
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    }}
                    className="flex items-center gap-1 hover:text-white"
                  >
                    <span>Waste Score</span>
                    <ArrowUpDown className="h-2.5 w-2.5" />
                  </button>
                </th>
                <th className="py-2 px-3 font-semibold">Recommendation</th>
                <th className="py-2 px-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              {filteredResources.map((resource) => (
                <tr key={resource.id} className="bg-white/[0.02] hover:bg-white/5 transition-colors">
                  <td className="py-2 px-3">
                    <button onClick={() => toggleSelect(resource.id)} className="text-slate-400 hover:text-white">
                      {selectedIds.includes(resource.id) ? (
                        <CheckSquare className="h-3.5 w-3.5 text-indigo-400" />
                      ) : (
                        <Square className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </td>
                  <td className="py-2 px-3">
                    <div 
                      onClick={() => setSelectedResource(resource)}
                      className="cursor-pointer hover:text-indigo-400 transition-colors"
                    >
                      <div className="font-medium text-white flex items-center gap-1.5">
                        <span>{resource.resourceName}</span>
                        {resource.hasDoNotModifyTag && (
                          <span title="Tagged do-not-modify">
                            <Lock className="h-2.5 w-2.5 text-amber-400" />
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {resource.resourceId} • {resource.resourceType} • {resource.region}
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className="rounded bg-white/5 border border-white/10 px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                      {resource.provider}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <span className={`rounded px-1.5 py-0.5 text-[9px] font-mono ${
                      resource.environment === 'production' 
                        ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' 
                        : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                    }`}>
                      {resource.environment.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-semibold text-slate-200">
                    ${resource.monthlyCost}/mo
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1.5">
                      <div className="h-1 w-12 rounded-full bg-white/5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${resource.cpuUtilization > 50 ? 'bg-indigo-500' : 'bg-rose-500'}`}
                          style={{ width: `${Math.min(100, resource.cpuUtilization * 2)}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400">{resource.cpuUtilization}%</span>
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      resource.wasteScore >= 80 
                        ? 'bg-rose-500/20 text-rose-300' 
                        : resource.wasteScore >= 60 
                        ? 'bg-amber-500/20 text-amber-300' 
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {resource.wasteScore}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-slate-300 max-w-xs truncate text-[10px]">
                    {resource.recommendationSummary}
                  </td>
                  <td className="py-2 px-3 text-right">
                    <button
                      onClick={() => setSelectedResource(resource)}
                      className="rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-mono text-slate-200 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      INSPECT
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resource Detail Drawer/Modal */}
      {selectedResource && (
        <ResourceDetailModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
        />
      )}
    </div>
  );
};
