import React from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { MetricCard, StateBox, StatusBadge } from "../components/ui";

interface QualityOverview {
  formula: string;
  overall_trust_score: number | null;
  providers: Array<{
    provider_connection_id: string;
    provider: string;
    display_name: string;
    status: string;
    metric: {
      trust_score: number;
      freshness_score: number;
      completeness_score: number;
      validity_score: number;
      uniqueness_score: number;
      issues: { status: string; explanations: string[] };
    } | null;
  }>;
}

export const DataQualityPage: React.FC = () => {
  const { data, isLoading, error } = useQuery<QualityOverview>({
    queryKey: ["quality", "overview"],
    queryFn: () => apiFetch("/api/quality/overview"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Data Quality & Lineage Dashboard</h1>
        <p className="text-xs font-mono text-slate-400">{data?.formula ?? "Trust Score = 0.30F + 0.25C + 0.25V + 0.20U"}</p>
      </div>

      <StateBox loading={isLoading} error={error as Error | null}>
        {data && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                label="Overall Trust Score"
                value={data.overall_trust_score !== null ? data.overall_trust_score.toFixed(1) : "N/A"}
                accent="emerald"
              />
              {data.providers.map((p) => (
                <MetricCard
                  key={p.provider_connection_id}
                  label={`${p.provider.toUpperCase()} Trust`}
                  value={p.metric ? p.metric.trust_score.toFixed(1) : "N/A"}
                  hint={p.display_name}
                  accent="blue"
                />
              ))}
            </div>

            <div className="space-y-3">
              {data.providers.map((p) => (
                <div key={p.provider_connection_id} className="rounded-xl border border-border bg-surface p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-white capitalize">{p.provider} — {p.display_name}</div>
                    <StatusBadge status={p.metric?.issues?.status ?? p.status} />
                  </div>
                  {p.metric && (
                    <div className="grid grid-cols-4 gap-2 text-xs font-mono text-slate-300">
                      <span>Freshness: {p.metric.freshness_score}</span>
                      <span>Completeness: {p.metric.completeness_score}</span>
                      <span>Validity: {p.metric.validity_score}</span>
                      <span>Uniqueness: {p.metric.uniqueness_score}</span>
                    </div>
                  )}
                  {(p.metric?.issues?.explanations?.length ?? 0) > 0 && (
                    <ul className="text-xs text-amber-300 list-disc list-inside">
                      {p.metric!.issues.explanations.map((ex, i) => <li key={i}>{ex}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </StateBox>
    </div>
  );
};
