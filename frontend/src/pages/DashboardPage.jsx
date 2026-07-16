import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import { StatusBadge } from '../components/Badge';
import EmptyState from '../components/EmptyState';
import { SkeletonCard } from '../components/Skeleton';
import { dashboardService } from '../services';

const PIE_COLORS = ['#3B82F6', '#22C55E', '#F59E0B', '#EF4444', '#A78BFA', '#06B6D4', '#F472B6', '#84CC16', '#F97316', '#64748B'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService
      .stats()
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Dashboard">
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard label="Total Leads" value={stats.totalLeads} icon="🧑‍🤝‍🧑" />
            <StatCard label="New" value={stats.newLeads} accent="text-primary" icon="✨" />
            <StatCard label="Contacted" value={stats.contactedLeads} accent="text-amber-400" icon="📞" />
            <StatCard label="Converted" value={stats.convertedLeads} accent="text-success" icon="🎯" />
            <StatCard label="Lost" value={stats.lostLeads} accent="text-danger" icon="📉" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card-surface p-5">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Conversion Rate</p>
              <p className="mt-2 text-4xl font-bold text-success">{stats.conversionRate}%</p>
              <p className="text-xs text-slate-400 mt-1">of all leads converted to customers</p>
            </div>

            <div className="card-surface p-5 lg:col-span-2">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3">Leads — last 6 months</p>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlyChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#33415580" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                    />
                    <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card-surface p-5">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3">Lead Sources</p>
              {stats.sourceBreakdown.length === 0 ? (
                <EmptyState title="No leads yet" message="Add your first lead to see source breakdown." />
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={stats.sourceBreakdown} dataKey="count" nameKey="source" innerRadius={45} outerRadius={75} paddingAngle={2}>
                        {stats.sourceBreakdown.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="card-surface p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Recent Leads</p>
                <Link to="/leads" className="text-xs text-primary font-medium hover:underline">View all</Link>
              </div>
              {stats.recentLeads.length === 0 ? (
                <EmptyState title="No leads yet" message="Leads you add will show up here." />
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-700/50">
                  {stats.recentLeads.map((lead) => (
                    <li key={lead._id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{lead.name}</p>
                        <p className="text-xs text-slate-400">{lead.company || lead.source}</p>
                      </div>
                      <StatusBadge status={lead.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="card-surface p-5">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3">Recent Activity</p>
            {stats.recentActivity.length === 0 ? (
              <EmptyState title="No activity yet" message="Follow-up notes you add to leads will appear here." />
            ) : (
              <ul className="space-y-3">
                {stats.recentActivity.map((item, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="text-primary">•</span>
                    <p className="text-slate-600 dark:text-slate-300">
                      Note added on <Link to={`/leads/${item.leadId}`} className="font-medium text-slate-900 dark:text-white hover:underline">{item.leadName}</Link>: “{item.text}”
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
