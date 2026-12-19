import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { apiFetch } from "../api/client";
import { PageHeader, StatusBadge } from "../components/ui";

interface AiQueryResult {
  status: string;
  title?: string;
  answer: string;
  rows: Array<Record<string, unknown>>;
  sources: string[];
  execution_ms?: number;
  data_freshness_at?: string;
  supported_questions?: string[];
}

export const AiCentrePage: React.FC = () => {
  const [question, setQuestion] = useState("");
  const { data: templates } = useQuery<{ items: Array<{ template_id: string; example_question: string }> }>({
    queryKey: ["ai", "templates"],
    queryFn: () => apiFetch("/api/ai/templates"),
  });

  const queryMutation = useMutation({
    mutationFn: (q: string) =>
      apiFetch<AiQueryResult>("/api/ai/query", {
        method: "POST",
        body: JSON.stringify({ question: q }),
      }),
  });

  const submit = (q: string) => {
    setQuestion(q);
    queryMutation.mutate(q);
  };

  const res = queryMutation.data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Zero-Trust Analytics"
        title="AI Intelligence Centre"
        subtitle="Ask grounded questions over approved read-only PostgreSQL views — RLS enforced, audited, zero fabricated rows."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
        className="warm-card p-3 flex gap-2.5 items-center"
      >
        <Sparkles className="h-4 w-4 text-terracotta ml-2 shrink-0" />
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Which projects have the most unresolved issues?"
          className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none py-1.5"
          required
        />
        <button type="submit" disabled={queryMutation.isPending} className="warm-btn-primary">
          {queryMutation.isPending ? "Querying..." : "Ask Nexus"}
        </button>
      </form>

      {templates?.items && (
        <div className="flex flex-wrap gap-2">
          {templates.items.map((t) => (
            <button
              key={t.template_id}
              type="button"
              onClick={() => submit(t.example_question)}
              className="text-xs rounded-full border border-border bg-surface hover:bg-terracotta-soft hover:border-terracotta/30 hover:text-terracotta-deep text-ink-soft px-3.5 py-1.5 transition"
            >
              {t.example_question}
            </button>
          ))}
        </div>
      )}

      {res && (
        <div className="warm-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-ink">{res.title ?? "Query Result"}</div>
            <StatusBadge status={res.status} />
          </div>
          <p className="text-sm text-ink-soft">{res.answer}</p>
          {res.sources.length > 0 && (
            <div className="text-[11px] font-mono text-ink-muted">
              Sources: {res.sources.join(", ")} · Freshness: {res.data_freshness_at ?? "—"}
            </div>
          )}
          {res.rows.length > 0 && (
            <div className="overflow-x-auto border border-border rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-elevated text-ink-soft">
                  <tr>
                    {Object.keys(res.rows[0]).map((col) => (
                      <th key={col} className="px-3.5 py-2.5 font-mono font-medium">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {res.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-surface-elevated/40">
                      {Object.values(row).map((val, cidx) => (
                        <td key={cidx} className="px-3.5 py-2.5 text-ink">{String(val ?? "—")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
