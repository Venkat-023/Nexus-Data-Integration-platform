import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiFetch } from "../api/client";
import { StateBox } from "../components/ui";

export const AnalyticsPage: React.FC = () => {
  const projQuery = useQuery<{ items: Array<Record<string, unknown>> }>({
    queryKey: ["analytics", "projects"],
    queryFn: () => apiFetch("/api/analytics/projects"),
  });
  const teamQuery = useQuery<{ items: Array<Record<string, unknown>> }>({
    queryKey: ["analytics", "teams"],
    queryFn: () => apiFetch("/api/analytics/teams"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Analytics</h1>
        <p className="text-xs text-slate-400">SQL-joined project backlog and cross-provider team delivery metrics.</p>
      </div>

      <StateBox loading={projQuery.isLoading || teamQuery.isLoading} error={(projQuery.error || teamQuery.error) as Error | null}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-sm font-medium text-white mb-4">Project Backlog Status</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projQuery.data?.items ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                  <XAxis dataKey="project_name" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1F2937" }} />
                  <Legend />
                  <Bar dataKey="unresolved_count" name="Unresolved" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="resolved_count" name="Resolved" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-sm font-medium text-white mb-4">Team Activity Breakdown</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamQuery.data?.items ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
                  <XAxis dataKey="team_name" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} />
                  <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1F2937" }} />
                  <Legend />
                  <Bar dataKey="commits" name="Commits" fill="#3B82F6" />
                  <Bar dataKey="pull_requests" name="PRs" fill="#8B5CF6" />
                  <Bar dataKey="discussion_refs" name="Slack Refs" fill="#EC4899" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </StateBox>
    </div>
  );
};
