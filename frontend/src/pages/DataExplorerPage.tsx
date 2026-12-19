import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StateBox, StatusBadge } from "../components/ui";

export const DataExplorerPage: React.FC = () => {
  const { user } = useAuth();
  const canViewRaw = user?.is_platform_admin || user?.active_role === "ADMIN" || user?.active_role === "MANAGER";
  const [tab, setTab] = useState<"tasks" | "processed" | "raw">("tasks");

  const { data, isLoading, error } = useQuery<{ items: Array<Record<string, unknown>> }>({
    queryKey: ["data", tab],
    queryFn: () => apiFetch(`/api/data/${tab}`),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Data Explorer</h1>
          <p className="text-xs text-slate-400">Inspect unified processed entities separately from immutable raw JSONB payloads.</p>
        </div>
        <div className="flex gap-1 bg-surface border border-border rounded-lg p-1 text-xs">
          {(["tasks", "processed", ...(canViewRaw ? ["raw"] : [])] as Array<"tasks" | "processed" | "raw">).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1 rounded capitalize ${tab === t ? "bg-accent-blue text-white" : "text-slate-400 hover:text-white"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <StateBox loading={isLoading} error={error as Error | null} empty={(data?.items.length ?? 0) === 0}>
        <div className="space-y-2">
          {data?.items.map((item, idx) => (
            <div key={String(item.id ?? idx)} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="text-sm font-medium text-white">
                  {String(item.title ?? item.external_record_id ?? item.id)}
                </div>
                <div className="flex gap-2">
                  {Boolean(item.provider) && <span className="text-[11px] font-mono text-slate-400">{String(item.provider)}</span>}
                  {Boolean(item.status ?? item.validation_status) && (
                    <StatusBadge status={String(item.status ?? item.validation_status)} />
                  )}
                </div>
              </div>
              {tab === "raw" || tab === "processed" ? (
                <pre className="text-[11px] font-mono text-slate-300 bg-canvas border border-border rounded-lg p-3 overflow-x-auto max-h-48">
                  {JSON.stringify(tab === "raw" ? item.payload : item.normalised_data, null, 2)}
                </pre>
              ) : (
                <div className="text-xs text-slate-400 flex flex-wrap gap-4">
                  <span>Type: {String(item.task_type ?? "—")}</span>
                  <span>Priority: {String(item.priority ?? "—")}</span>
                  <span>Assignee: {String(item.external_assignee ?? "—")}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </StateBox>
    </div>
  );
};
