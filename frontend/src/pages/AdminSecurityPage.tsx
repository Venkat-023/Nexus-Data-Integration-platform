import React from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { StateBox, StatusBadge } from "../components/ui";

export const AdminSecurityPage: React.FC = () => {
  const orgsQuery = useQuery<{ items: Array<{ id: string; name: string; slug: string; status: string }> }>({
    queryKey: ["organisations"],
    queryFn: () => apiFetch("/api/organisations"),
  });
  const secQuery = useQuery<{
    items: Array<{
      id: string;
      commit_sha: string;
      run_source: string;
      completed_at: string;
      total_tests: number;
      passed: number;
      failed: number;
    }>;
  }>({
    queryKey: ["security", "runs"],
    queryFn: () => apiFetch("/api/security/runs"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Administration & Security Centre</h1>
        <p className="text-xs text-slate-400">Authorised organisations and verifiable CI security test runs (no fabricated results).</p>
      </div>

      <StateBox loading={orgsQuery.isLoading} error={orgsQuery.error as Error | null}>
        <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-sm font-medium text-white">Organisations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {orgsQuery.data?.items.map((o) => (
              <div key={o.id} className="rounded-lg border border-border bg-surface-elevated p-3 flex items-center justify-between">
                <div>
                  <div className="text-sm text-white font-medium">{o.name}</div>
                  <div className="text-[11px] font-mono text-slate-500">{o.slug}</div>
                </div>
                <StatusBadge status={o.status} />
              </div>
            ))}
          </div>
        </div>
      </StateBox>

      <StateBox
        loading={secQuery.isLoading}
        error={secQuery.error as Error | null}
        empty={(secQuery.data?.items.length ?? 0) === 0}
        emptyMessage="No CI security test runs uploaded yet. Run GitHub Actions or POST real pytest results to /api/security/runs/ingest."
      >
        <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <h2 className="text-sm font-medium text-white">Security Verification Runs</h2>
          {secQuery.data?.items.map((r) => (
            <div key={r.id} className="rounded-lg border border-border bg-surface-elevated p-3 flex items-center justify-between text-xs">
              <div className="font-mono text-slate-300">
                {r.commit_sha.slice(0, 8)} · {r.run_source} · {r.passed}/{r.total_tests} passed
              </div>
              <StatusBadge status={r.failed === 0 ? "HEALTHY" : "FAILED"} />
            </div>
          ))}
        </div>
      </StateBox>
    </div>
  );
};
