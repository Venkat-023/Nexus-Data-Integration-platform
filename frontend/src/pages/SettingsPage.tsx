import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { StateBox } from "../components/ui";

export const SettingsPage: React.FC = () => {
  const qc = useQueryClient();
  const [threshold, setThreshold] = useState<string>("");
  const { data, isLoading, error } = useQuery<{ settings: Record<string, number> }>({
    queryKey: ["settings"],
    queryFn: () => apiFetch("/api/settings"),
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      apiFetch("/api/settings", {
        method: "PATCH",
        body: JSON.stringify({ quality_alert_threshold: Number(threshold) }),
      }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["settings"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Organisation Settings</h1>
        <p className="text-xs text-slate-400">Sync defaults, raw retention policy, and Data Trust alerting thresholds.</p>
      </div>
      <StateBox loading={isLoading} error={error as Error | null}>
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4 max-w-lg">
          <pre className="text-xs font-mono text-slate-300 bg-canvas border border-border rounded-lg p-3">
            {JSON.stringify(data?.settings ?? {}, null, 2)}
          </pre>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="flex gap-2 items-end"
          >
            <div className="flex-1">
              <label className="text-xs text-slate-400 block mb-1">Quality Alert Threshold (1–99)</label>
              <input
                type="number"
                min={1}
                max={99}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder={String(data?.settings?.quality_alert_threshold ?? 70)}
                className="w-full rounded-lg bg-surface-elevated border border-border px-3 py-1.5 text-sm text-white"
                required
              />
            </div>
            <button type="submit" className="rounded-lg bg-accent-blue text-white text-xs font-medium px-4 py-2">
              Save
            </button>
          </form>
        </div>
      </StateBox>
    </div>
  );
};
