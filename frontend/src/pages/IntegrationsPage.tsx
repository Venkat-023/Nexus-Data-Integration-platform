import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { PageHeader, StateBox, StatusBadge } from "../components/ui";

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
      <PageHeader
        eyebrow="Connectors"
        title="Integrations Centre"
        subtitle="OAuth provider connections with Fernet-encrypted credentials (access tokens are never exposed)."
        actions={
          isAdmin ? (
            <>
              {["github", "jira", "slack"].map((p) => (
                <a key={p} href={`/api/integrations/${p}/connect`} className="warm-btn-secondary capitalize text-xs">
                  Connect {p}
                </a>
              ))}
            </>
          ) : undefined
        }
      />

      <StateBox
        loading={isLoading}
        error={error as Error | null}
        empty={(data?.items.length ?? 0) === 0}
        emptyMessage="No external providers connected yet."
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.items.map((conn) => (
            <div key={conn.id} className="warm-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-ink capitalize text-base">{conn.provider}</div>
                  <div className="text-xs text-ink-soft">{conn.display_name}</div>
                </div>
                <StatusBadge status={conn.status} />
              </div>
              <div className="text-xs text-ink-soft space-y-1">
                <div>Schedule: Every {conn.sync_interval_minutes} min</div>
                <div>Last sync: {conn.last_synced_at ? new Date(conn.last_synced_at).toLocaleString() : "Never"}</div>
                {conn.granted_scopes.length > 0 && (
                  <div className="font-mono text-[10px] text-ink-muted">
                    Scopes: {conn.granted_scopes.join(", ")}
                  </div>
                )}
                {conn.last_error && <div className="text-clay text-[11px]">{conn.last_error}</div>}
              </div>
              {isAdmin && conn.status !== "DISCONNECTED" && (
                <div className="flex gap-2 pt-3 border-t border-border">
                  <button
                    type="button"
                    onClick={() => syncMutation.mutate(conn.id)}
                    className="warm-btn-primary flex-1 text-xs py-1.5"
                  >
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={() => disconnectMutation.mutate(conn.id)}
                    className="rounded-xl border border-clay/30 text-clay hover:bg-clay-soft text-xs font-medium px-3 py-1.5 transition"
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
