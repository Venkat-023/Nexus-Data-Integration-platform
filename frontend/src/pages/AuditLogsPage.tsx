import React from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { StateBox, StatusBadge } from "../components/ui";

export const AuditLogsPage: React.FC = () => {
  const { data, isLoading, error } = useQuery<{ items: Array<Record<string, unknown>> }>({
    queryKey: ["audit"],
    queryFn: () => apiFetch("/api/audit"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Audit Logs</h1>
        <p className="text-xs text-slate-400">Immutable append-only security and administrative trail.</p>
      </div>
      <StateBox loading={isLoading} error={error as Error | null} empty={(data?.items.length ?? 0) === 0}>
        <div className="rounded-xl border border-border bg-surface overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.items.map((a) => (
                <tr key={String(a.id)}>
                  <td className="px-4 py-3 font-mono text-slate-400">{new Date(String(a.created_at)).toLocaleString()}</td>
                  <td className="px-4 py-3 font-mono text-white">{String(a.action)}</td>
                  <td className="px-4 py-3 text-slate-300">{String(a.resource_type)}</td>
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
