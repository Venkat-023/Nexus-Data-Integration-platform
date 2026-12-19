import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { PageHeader, StateBox } from "../components/ui";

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
      <PageHeader
        eyebrow="Configuration"
        title="Organisation Settings"
        subtitle="Sync defaults, raw retention policy, and Data Trust alerting thresholds."
      />
      <StateBox loading={isLoading} error={error as Error | null}>
        <div className="warm-card p-6 space-y-4 max-w-xl">
          <pre className="text-xs font-mono text-ink-soft bg-surface-elevated border border-border rounded-xl p-4">
            {JSON.stringify(data?.settings ?? {}, null, 2)}
          </pre>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="flex gap-2.5 items-end"
          >
            <div className="flex-1">
              <label className="text-xs font-medium text-ink-soft block mb-1">
                Quality Alert Threshold (1–99)
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder={String(data?.settings?.quality_alert_threshold ?? 70)}
                className="warm-input w-full"
                required
              />
            </div>
            <button type="submit" className="warm-btn-primary py-2">
              Save
            </button>
          </form>
        </div>
      </StateBox>
    </div>
  );
};
