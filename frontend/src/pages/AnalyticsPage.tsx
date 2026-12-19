import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiFetch } from "../api/client";
import { PageHeader, StateBox } from "../components/ui";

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
      <PageHeader
        eyebrow="Intelligence"
        title="Analytics"
        subtitle="SQL-joined project backlog and cross-provider team delivery metrics."
      />

      <StateBox loading={projQuery.isLoading || teamQuery.isLoading} error={(projQuery.error || teamQuery.error) as Error | null}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="warm-card p-6">
            <h2 className="text-sm font-semibold text-ink mb-4">Project Backlog Status</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projQuery.data?.items ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3DACB" vertical={false} />
                  <XAxis dataKey="project_name" stroke="#8A8072" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#8A8072" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#FFFCF7", border: "1px solid #E3DACB", borderRadius: 12 }} />
                  <Legend />
                  <Bar dataKey="unresolved_count" name="Unresolved" fill="#C98A2E" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="resolved_count" name="Resolved" fill="#4D7C6B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="warm-card p-6">
            <h2 className="text-sm font-semibold text-ink mb-4">Team Activity Breakdown</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={teamQuery.data?.items ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E3DACB" vertical={false} />
                  <XAxis dataKey="team_name" stroke="#8A8072" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#8A8072" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "#FFFCF7", border: "1px solid #E3DACB", borderRadius: 12 }} />
                  <Legend />
                  <Bar dataKey="commits" name="Commits" fill="#596094" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="pull_requests" name="PRs" fill="#C26A4A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="discussion_refs" name="Slack Refs" fill="#4D7C6B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </StateBox>
    </div>
  );
};
