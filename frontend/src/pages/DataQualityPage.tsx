import React from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { MetricCard, PageHeader, StateBox, StatusBadge } from "../components/ui";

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
      <PageHeader
        eyebrow="Observability"
        title="Data Trust & Lineage"
        subtitle={data?.formula ?? "Trust Score = 0.30F + 0.25C + 0.25V + 0.20U"}
      />

      <StateBox loading={isLoading} error={error as Error | null}>
        {data && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard
                label="Overall Trust"
                value={data.overall_trust_score !== null ? data.overall_trust_score.toFixed(1) : "N/A"}
                accent="sage"
              />
              {data.providers.map((p) => (
                <MetricCard
                  key={p.provider_connection_id}
                  label={`${p.provider.toUpperCase()} Trust`}
                  value={p.metric ? p.metric.trust_score.toFixed(1) : "N/A"}
                  hint={p.display_name}
                  accent={p.metric && p.metric.trust_score < 85 ? "amber" : "terracotta"}
                />
              ))}
            </div>

            <div className="space-y-3">
              {data.providers.map((p) => (
                <div key={p.provider_connection_id} className="warm-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-ink capitalize">
                      {p.provider} — {p.display_name}
                    </div>
                    <StatusBadge status={p.metric?.issues?.status ?? p.status} />
                  </div>
                  {p.metric && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
                      {[
                        ["Freshness", p.metric.freshness_score],
                        ["Completeness", p.metric.completeness_score],
                        ["Validity", p.metric.validity_score],
                        ["Uniqueness", p.metric.uniqueness_score],
                      ].map(([label, score]) => (
                        <div key={String(label)} className="rounded-xl bg-surface-elevated/70 border border-border px-3 py-2">
                          <span className="text-ink-muted block text-[10px] uppercase">{label}</span>
                          <span className="text-ink font-semibold text-sm">{score}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {(p.metric?.issues?.explanations?.length ?? 0) > 0 && (
                    <ul className="text-xs text-[#8C5B12] bg-amberwarm-soft border border-amberwarm/25 rounded-xl px-4 py-2.5 list-disc list-inside space-y-0.5">
                      {p.metric!.issues.explanations.map((ex, i) => (
                        <li key={i}>{ex}</li>
                      ))}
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
