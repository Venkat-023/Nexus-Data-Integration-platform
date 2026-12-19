import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch } from "../api/client";
import { MetricCard, StateBox, StatusBadge } from "../components/ui";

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

export const DashboardPage: React.FC = () => {
  const { data, isLoading, error } = useQuery<OverviewResponse>({
    queryKey: ["analytics", "overview"],
    queryFn: () => apiFetch<OverviewResponse>("/api/analytics/overview"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Organisation Dashboard</h1>
        <p className="text-xs text-slate-400">Live metrics aggregated from PostgreSQL across connected providers.</p>
      </div>

      <StateBox loading={isLoading} error={error as Error | null}>
        {data && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard label="Connected Providers" value={data.kpis.connected_providers} accent="blue" />
              <MetricCard label="Unresolved Tasks" value={data.kpis.unresolved_tasks} hint={`of ${data.kpis.total_tasks} total`} accent="amber" />
              <MetricCard label="ContextGraph Links" value={data.kpis.graph_relationships} accent="violet" />
              <MetricCard
                label="Data Trust Score"
                value={data.kpis.trust_score !== null ? `${data.kpis.trust_score.toFixed(1)}` : "N/A"}
                hint="0.30F + 0.25C + 0.25V + 0.20U"
                accent="emerald"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-border bg-surface p-5">
                <h2 className="text-sm font-medium text-slate-200 mb-4">Activity by Provider</h2>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.activity_by_provider}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                      <XAxis dataKey="provider" stroke="#94A3B8" fontSize={12} />
                      <YAxis stroke="#94A3B8" fontSize={12} />
                      <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1F2937" }} />
                      <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-5">
                <h2 className="text-sm font-medium text-slate-200 mb-4">Recent Synchronisation Jobs</h2>
                <div className="space-y-2">
                  {data.recent_jobs.length === 0 ? (
                    <div className="text-xs text-slate-500">No sync jobs executed yet.</div>
                  ) : (
                    data.recent_jobs.map((j) => (
                      <div key={j.id} className="flex items-center justify-between text-xs border border-border rounded-lg px-3 py-2 bg-surface-elevated">
                        <span className="font-mono text-slate-300">{j.trigger_type} · {j.records_fetched} fetched</span>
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
