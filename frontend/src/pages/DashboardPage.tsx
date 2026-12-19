import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, GitBranch, Plug, ShieldCheck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch } from "../api/client";
import { MetricCard, PageHeader, StateBox, StatusBadge } from "../components/ui";

interface OverviewResponse {
  kpis: {
    projects: number;
    total_tasks: number;
    unresolved_tasks: number;
    pull_requests: number;
    activities: number;
    graph_relationships: number;
    connected_providers: number;
    trust_score: number | null;
  };
  activity_by_provider: Array<{ provider: string; count: number }>;
  recent_jobs: Array<{
    id: string;
    status: string;
    trigger_type: string;
    records_fetched: number;
    completed_at: string | null;
  }>;
}

const PROVIDER_COLORS: Record<string, string> = {
  github: "#596094",
  jira: "#C26A4A",
  slack: "#4D7C6B",
};

export const DashboardPage: React.FC = () => {
  const { data, isLoading, error } = useQuery<OverviewResponse>({
    queryKey: ["analytics", "overview"],
    queryFn: () => apiFetch<OverviewResponse>("/api/analytics/overview"),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace Overview"
        title="Organisation Dashboard"
        subtitle="Live intelligence aggregated from PostgreSQL across every connected provider."
      />

      <StateBox loading={isLoading} error={error as Error | null}>
        {data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                label="Connected Providers"
                value={data.kpis.connected_providers}
                hint={`${data.kpis.projects} unified projects`}
                accent="indigo"
                icon={<Plug className="h-4 w-4" />}
              />
              <MetricCard
                label="Unresolved Tasks"
                value={data.kpis.unresolved_tasks}
                hint={`of ${data.kpis.total_tasks} tracked items`}
                accent="amber"
                icon={<Activity className="h-4 w-4" />}
              />
              <MetricCard
                label="ContextGraph Links"
                value={data.kpis.graph_relationships}
                hint="Evidence-backed relationships"
                accent="terracotta"
                icon={<GitBranch className="h-4 w-4" />}
              />
              <MetricCard
                label="Data Trust Score"
                value={data.kpis.trust_score !== null ? `${data.kpis.trust_score.toFixed(1)}` : "N/A"}
                hint="0.30F + 0.25C + 0.25V + 0.20U"
                accent="sage"
                icon={<ShieldCheck className="h-4 w-4" />}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 warm-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-ink">Activity by Provider</h2>
                  <span className="text-[11px] font-mono text-ink-muted">
                    {data.kpis.activities} total events
                  </span>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.activity_by_provider}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E3DACB" vertical={false} />
                      <XAxis dataKey="provider" stroke="#8A8072" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#8A8072" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "#FFFCF7",
                          border: "1px solid #E3DACB",
                          borderRadius: 12,
                          color: "#221F1A",
                          boxShadow: "0 8px 24px -12px rgba(34,31,26,0.16)",
                        }}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                        {data.activity_by_provider.map((entry) => (
                          <Cell
                            key={entry.provider}
                            fill={PROVIDER_COLORS[entry.provider.toLowerCase()] ?? "#C26A4A"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 warm-card p-6">
                <h2 className="text-sm font-semibold text-ink mb-4">Recent Synchronisation Jobs</h2>
                <div className="space-y-2.5">
                  {data.recent_jobs.length === 0 ? (
                    <div className="text-xs text-ink-muted">No sync jobs executed yet.</div>
                  ) : (
                    data.recent_jobs.map((j) => (
                      <div
                        key={j.id}
                        className="flex items-center justify-between text-xs border border-border rounded-xl px-3.5 py-2.5 bg-surface-elevated/60"
                      >
                        <div>
                          <div className="font-mono font-medium text-ink">{j.trigger_type}</div>
                          <div className="text-[11px] text-ink-muted">
                            {j.records_fetched} records fetched
                          </div>
                        </div>
                        <StatusBadge status={j.status} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </StateBox>
    </div>
  );
};
