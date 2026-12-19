import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StateBox, StatusBadge } from "../components/ui";

interface IntegrationItem {
  id: string;
  provider: string;
  display_name: string;
  status: string;
  sync_interval_minutes: number;
  last_synced_at: string | null;
  last_error: string | null;
  granted_scopes: string[];
}

export const IntegrationsPage: React.FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isAdmin = user?.is_platform_admin || user?.active_role === "ADMIN";

  const { data, isLoading, error } = useQuery<{ items: IntegrationItem[] }>({
    queryKey: ["integrations"],
    queryFn: () => apiFetch("/api/integrations"),
  });

  const syncMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/integrations/${id}/sync`, { method: "POST" }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["integrations"] }),
  });

  const disconnectMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/integrations/${id}/disconnect`, { method: "DELETE" }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["integrations"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-white">Integrations Centre</h1>
          <p className="text-xs text-slate-400">OAuth connections with encrypted credentials (tokens are never exposed).</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            {["github", "jira", "slack"].map((p) => (
              <a
                key={p}
                href={`/api/integrations/${p}/connect`}
                className="rounded-lg border border-border bg-surface-elevated hover:bg-slate-800 px-3 py-1.5 text-xs font-medium capitalize text-white"
              >
                Connect {p}
              </a>
            ))}
          </div>
        )}
      </div>

      <StateBox
        loading={isLoading}
        error={error as Error | null}
        empty={(data?.items.length ?? 0) === 0}
        emptyMessage="No external providers connected yet."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.items.map((conn) => (
            <div key={conn.id} className="rounded-xl border border-border bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white capitalize">{conn.provider}</div>
                  <div className="text-xs text-slate-400">{conn.display_name}</div>
                </div>
                <StatusBadge status={conn.status} />
              </div>
              <div className="text-xs text-slate-400 space-y-1">
                <div>Schedule: Every {conn.sync_interval_minutes} min</div>
                <div>Last sync: {conn.last_synced_at ? new Date(conn.last_synced_at).toLocaleString() : "Never"}</div>
                {conn.granted_scopes.length > 0 && (
                  <div className="font-mono text-[10px] text-slate-500">Scopes: {conn.granted_scopes.join(", ")}</div>
                )}
                {conn.last_error && <div className="text-rose-400 text-[11px]">{conn.last_error}</div>}
              </div>
              {isAdmin && conn.status !== "DISCONNECTED" && (
                <div className="flex gap-2 pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => syncMutation.mutate(conn.id)}
                    className="flex-1 rounded-lg bg-accent-blue hover:bg-blue-500 text-white text-xs py-1.5"
                  >
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={() => disconnectMutation.mutate(conn.id)}
                    className="rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs px-3 py-1.5"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </StateBox>
    </div>
  );
};
