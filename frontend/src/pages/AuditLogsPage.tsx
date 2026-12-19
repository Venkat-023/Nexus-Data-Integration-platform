import React from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { PageHeader, StateBox, StatusBadge } from "../components/ui";

export const AuditLogsPage: React.FC = () => {
  const { data, isLoading, error } = useQuery<{ items: Array<Record<string, unknown>> }>({
    queryKey: ["audit"],
    queryFn: () => apiFetch("/api/audit"),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Governance"
        title="Audit Logs"
        subtitle="Immutable append-only security and administrative trail."
      />
      <StateBox loading={isLoading} error={error as Error | null} empty={(data?.items.length ?? 0) === 0}>
        <div className="warm-table-wrap">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-elevated/60 text-ink-muted uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Resource</th>
                <th className="px-4 py-3 font-medium">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.items.map((a) => (
                <tr key={String(a.id)} className="hover:bg-surface-elevated/40">
                  <td className="px-4 py-3 font-mono text-ink-muted">
                    {new Date(String(a.created_at)).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-mono font-medium text-ink">{String(a.action)}</td>
                  <td className="px-4 py-3 text-ink-soft">{String(a.resource_type)}</td>
                  <td className="px-4 py-3"><StatusBadge status={String(a.outcome)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StateBox>
    </div>
  );
};
