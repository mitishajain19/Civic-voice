import React, { useEffect, useState } from 'react';
import { 
  Building2, AlertTriangle, CheckCircle, Clock, 
  Layers, Filter, ArrowUpRight, ChevronRight, Activity,
  RefreshCw, TrendingUp
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, BarChart, Bar, Cell, PieChart, Pie, Legend 
} from 'recharts';
import { fetchAnalyticsOverview, fetchComplaints, updateComplaintStatus } from '../services/api';
import { AnalyticsOverview, Complaint } from '../types';

export const AdminDashboardPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocality, setSelectedLocality] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      fetchAnalyticsOverview({
        category: selectedCategory,
        locality: selectedLocality,
        urgency: selectedUrgency,
        status: selectedStatus,
      }),
      fetchComplaints({
        category: selectedCategory,
        locality: selectedLocality,
        urgency: selectedUrgency,
        status: selectedStatus,
        limit: 15,
      }),
    ])
      .then(([aData, cData]) => {
        setAnalytics(aData);
        setComplaints(cData);
      })
      .catch((e) => console.error(e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [selectedCategory, selectedLocality, selectedUrgency, selectedStatus]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateComplaintStatus(id, newStatus);
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
    } catch (e) {
      console.error(e);
    }
  };

  const overview = analytics?.overview || {
    total_complaints: 0,
    active_complaints: 0,
    critical_issues: 0,
    resolved_complaints: 0,
    recurring_issues: 0,
    total_localities: 0,
    avg_resolution_days: 2.4,
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-slate-100 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-block text-[11px] font-mono tracking-widest text-teal-400 font-semibold uppercase mb-1">
            MUNICIPAL COMMAND DASHBOARD
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            City Grievance Intelligence
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time synthesis across Indore Smart City municipal zones
          </p>
        </div>

        <button
          onClick={loadData}
          className="self-start sm:self-auto flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-slate-300 hover:text-white text-xs transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* WORKING FILTER BAR */}
      <div className="rounded-xl bg-[#111726] border border-slate-800 p-4 shadow-lg flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center space-x-1.5 text-slate-400 font-medium">
          <Filter className="w-3.5 h-3.5 text-teal-400" />
          <span>Filters:</span>
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-teal-500"
        >
          <option value="All">All Categories</option>
          <option value="Water Supply">Water Supply</option>
          <option value="Roads">Roads</option>
          <option value="Sanitation">Sanitation</option>
          <option value="Electricity">Electricity</option>
          <option value="Drainage">Drainage</option>
          <option value="Streetlights">Streetlights</option>
          <option value="Public Safety">Public Safety</option>
        </select>

        {/* Locality Filter */}
        <select
          value={selectedLocality}
          onChange={(e) => setSelectedLocality(e.target.value)}
          className="rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-teal-500"
        >
          <option value="All">All Localities</option>
          <option value="Vijay Nagar">Vijay Nagar</option>
          <option value="Palasia">Palasia</option>
          <option value="Rajwada">Rajwada</option>
          <option value="Bhanwarkuan">Bhanwarkuan</option>
          <option value="Scheme 54">Scheme 54</option>
          <option value="AB Road">AB Road</option>
        </select>

        {/* Urgency Filter */}
        <select
          value={selectedUrgency}
          onChange={(e) => setSelectedUrgency(e.target.value)}
          className="rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-teal-500"
        >
          <option value="All">All Urgencies</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="rounded-lg bg-[#0d1320] border border-slate-700 px-3 py-1.5 text-slate-200 focus:outline-none focus:border-teal-500"
        >
          <option value="All">All Statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="In Progress">In Progress</option>
          <option value="Investigating">Investigating</option>
          <option value="Resolved">Resolved</option>
        </select>

        {(selectedCategory !== 'All' || selectedLocality !== 'All' || selectedUrgency !== 'All' || selectedStatus !== 'All') && (
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSelectedLocality('All');
              setSelectedUrgency('All');
              setSelectedStatus('All');
            }}
            className="text-teal-400 hover:text-teal-300 underline text-xs ml-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* TOP STATISTICS CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Complaints</span>
            <Building2 className="w-4 h-4 text-slate-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-2">
            {overview.total_complaints.toLocaleString()}
          </div>
          <div className="text-[11px] text-teal-400 mt-1 flex items-center space-x-1">
            <TrendingUp className="w-3 h-3" />
            <span>Across 6 urban zones</span>
          </div>
        </div>

        {/* Active */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Complaints</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-2">
            {overview.active_complaints.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Pending investigation</div>
        </div>

        {/* Critical */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Critical Issues</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-red-400 mt-2">
            {overview.critical_issues.toLocaleString()}
          </div>
          <div className="text-[11px] text-red-400/80 mt-1 font-semibold">Immediate hazard flags</div>
        </div>

        {/* Resolved */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-4 shadow-lg">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Resolved</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-2">
            {overview.resolved_complaints.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Avg 2.4 days closure</div>
        </div>

        {/* Recurring */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-4 shadow-lg col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Recurring Patterns</span>
            <Layers className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-teal-400 mt-2">
            {overview.recurring_issues.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">HDBSCAN clustered</div>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Complaint Volume Trend (2 cols) */}
        <div className="lg:col-span-2 rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Complaint Velocity Trend</h3>
              <p className="text-xs text-slate-400">Daily submissions and resolution curve</p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center space-x-1 text-teal-400">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
                <span>Submissions</span>
              </span>
              <span className="flex items-center space-x-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span>Resolved</span>
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.trends || []}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="total" stroke="#14B8A6" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" name="Complaints" />
                <Area type="monotone" dataKey="resolved" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorResolved)" name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Urgency Distribution */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Urgency Breakdown</h3>
            <p className="text-xs text-slate-400 mb-4">Risk prioritization distribution</p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.urgency_distribution || []}
                  dataKey="count"
                  nameKey="urgency"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {(analytics?.urgency_distribution || []).map((entry, index) => {
                    const color =
                      entry.urgency === 'Critical' ? '#EF4444' :
                      entry.urgency === 'High' ? '#F97316' :
                      entry.urgency === 'Medium' ? '#FBBF24' : '#10B981';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="text-[11px] text-slate-500 text-center pt-2 border-t border-slate-800">
            Critical flags trigger priority police/discom dispatches.
          </div>
        </div>

      </div>

      {/* SECOND CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Category Breakdown Bar Chart */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-xl">
          <h3 className="text-sm font-bold text-white">Category Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">Volume per civic domain</p>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.category_distribution || []} layout="vertical">
                <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis dataKey="category" type="category" stroke="#64748B" fontSize={11} tickLine={false} width={110} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {(analytics?.category_distribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || '#38BDF8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Multilingual Representation */}
        <div className="rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-xl">
          <h3 className="text-sm font-bold text-white">Multilingual Ingestion Breakdown</h3>
          <p className="text-xs text-slate-400 mb-4">Proportion of grievances by language</p>

          <div className="space-y-4 pt-2">
            {(analytics?.language_distribution || []).map((l) => (
              <div key={l.language} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-semibold">{l.language}</span>
                  <span className="font-mono text-slate-400">{l.count} complaints ({l.percentage}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-400"
                    style={{ width: `${l.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-teal-500/10 border border-teal-500/20 text-xs text-teal-300 mt-6">
            <b>NLP Engine Notice:</b> All languages project into the same 384-dimensional vector space, 
            allowing cross-lingual clustering without translation bottlenecks.
          </div>
        </div>

      </div>

      {/* RECENT COMPLAINTS TABLE */}
      <div className="rounded-xl bg-[#111726] border border-slate-800 p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Live Complaint Feed</h3>
            <p className="text-xs text-slate-400">Recent citizen grievance submissions</p>
          </div>
          <span className="text-xs text-slate-400">Showing latest {complaints.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0d1320] text-slate-400 uppercase text-[10px] font-semibold tracking-wider">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Complaint Text</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Locality</th>
                <th className="px-4 py-3">Language</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Status Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {complaints.map((c) => (
                <tr key={c.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="px-4 py-3 font-mono font-bold text-teal-400 whitespace-nowrap">
                    {c.id}
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate" title={c.complaint_text}>
                    {c.complaint_text}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200">
                      {c.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-400">
                    {c.locality}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="text-slate-300 font-mono text-[11px]">{c.language}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      c.urgency === 'Critical' ? 'bg-red-500/20 text-red-400' :
                      c.urgency === 'High' ? 'bg-orange-500/20 text-orange-400' :
                      c.urgency === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {c.urgency}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <select
                      value={c.status}
                      onChange={(e) => handleStatusChange(c.id, e.target.value)}
                      className="rounded bg-[#0d1320] border border-slate-700 text-slate-200 text-xs px-2 py-1 focus:outline-none focus:border-teal-500"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
