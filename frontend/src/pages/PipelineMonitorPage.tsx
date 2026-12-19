import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StateBox, StatusBadge } from "../components/ui";

interface JobItem {
  id: string;
  provider: string;
  connection_name: string;
  trigger_type: string;
  status: string;
  records_fetched: number;
  records_inserted: number;
  records_failed: number;
  retry_count: number;
  error_summary: string | null;
  created_at: string;
}

export const PipelineMonitorPage: React.FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isAdmin = user?.is_platform_admin || user?.active_role === "ADMIN";

  const { data, isLoading, error } = useQuery<{ items: JobItem[] }>({
    queryKey: ["sync", "jobs"],
    queryFn: () => apiFetch("/api/sync/jobs"),
  });

  const replayMutation = useMutation({
    mutationFn: (jobId: string) => apiFetch(`/api/sync/jobs/${jobId}/replay`, { method: "POST" }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["sync", "jobs"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Pipeline Monitor (Operations Centre)</h1>
        <p className="text-xs text-slate-400">Live sync execution history, retry counts, errors, and failed-job replay.</p>
      </div>

      <StateBox loading={isLoading} error={error as Error | null} empty={(data?.items.length ?? 0) === 0}>
        <div className="rounded-xl border border-border bg-surface overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Trigger</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Records</th>
                <th className="px-4 py-3">Retries</th>
                <th className="px-4 py-3">Error / Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.items.map((j) => (
                <tr key={j.id}>
                  <td className="px-4 py-3 capitalize text-white">{j.provider} · {j.connection_name}</td>
                  <td className="px-4 py-3 font-mono text-slate-400">{j.trigger_type}</td>
                  <td className="px-4 py-3"><StatusBadge status={j.status} /></td>
                  <td className="px-4 py-3 text-slate-300 font-mono">
                    {j.records_fetched} fetched / {j.records_inserted} new / {j.records_failed} err
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-400">{j.retry_count}</td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    <span className="text-rose-400 truncate max-w-[200px]">{j.error_summary ?? "—"}</span>
                    {isAdmin && (j.status === "FAILED" || j.status === "PARTIAL") && (
                      <button
                        type="button"
                        onClick={() => replayMutation.mutate(j.id)}
                        className="rounded border border-accent-blue/40 text-blue-300 px-2 py-0.5 text-[11px]"
                      >
                        Replay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StateBox>
    </div>
  );
};
