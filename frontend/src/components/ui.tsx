import React from "react";

export const MetricCard: React.FC<{
  label: string;
  value: string | number;
  hint?: string;
  accent?: "blue" | "violet" | "emerald" | "amber";
}> = ({ label, value, hint, accent = "blue" }) => {
  const accentMap = {
    blue: "text-blue-400",
    violet: "text-violet-400",
    emerald: "text-emerald-400",
    amber: "text-amber-400",
  };
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</div>
      <div className={`mt-2 text-2xl font-semibold tabular-nums ${accentMap[accent]}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || "").toUpperCase();
  const cls =
    ["CONNECTED", "SUCCEEDED", "VALID", "HEALTHY", "ACTIVE", "DONE", "ALLOW", "OK"].includes(s)
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
      : ["PARTIAL", "DEGRADED", "WARNING", "IN_PROGRESS", "IN_REVIEW", "PENDING", "RUNNING"].includes(s)
        ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
        : ["FAILED", "ERROR", "CRITICAL", "INVALID", "DENY", "NEEDS_REAUTH"].includes(s)
          ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
          : "bg-slate-500/15 text-slate-300 border-slate-500/30";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono ${cls}`}>
      {status}
    </span>
  );
};

export const StateBox: React.FC<{
  loading?: boolean;
  error?: Error | null;
  empty?: boolean;
  emptyMessage?: string;
  children: React.ReactNode;
}> = ({ loading, error, empty, emptyMessage = "No records found.", children }) => {
  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-slate-400">
        Loading live data...
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
        Failed to load data: {error.message}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }
  return <>{children}</>;
};
