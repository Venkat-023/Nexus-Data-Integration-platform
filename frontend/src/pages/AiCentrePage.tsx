import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { StatusBadge } from "../components/ui";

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
      <div>
        <h1 className="text-xl font-semibold text-white">AI Intelligence Centre</h1>
        <p className="text-xs text-slate-400">
          Zero-trust read-only analytics over approved PostgreSQL views (RLS enforced, audited, zero fabricated rows).
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(question);
        }}
        className="flex gap-2"
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask e.g. Which projects have the most unresolved issues?"
          className="flex-1 rounded-lg bg-surface border border-border px-4 py-2.5 text-sm text-white"
          required
        />
        <button
          type="submit"
          disabled={queryMutation.isPending}
          className="rounded-lg bg-accent-violet hover:bg-violet-500 text-white text-sm font-medium px-5 py-2.5"
        >
          {queryMutation.isPending ? "Querying..." : "Ask"}
        </button>
      </form>

      {templates?.items && (
        <div className="flex flex-wrap gap-2">
          {templates.items.map((t) => (
            <button
              key={t.template_id}
              type="button"
              onClick={() => submit(t.example_question)}
              className="text-xs rounded-full border border-border bg-surface-elevated hover:border-accent-violet/50 text-slate-300 px-3 py-1"
            >
              {t.example_question}
            </button>
          ))}
        </div>
      )}

      {res && (
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-medium text-white">{res.title ?? "Query Result"}</div>
            <StatusBadge status={res.status} />
          </div>
          <p className="text-xs text-slate-300">{res.answer}</p>
          {res.sources.length > 0 && (
            <div className="text-[11px] font-mono text-slate-500">
              Sources: {res.sources.join(", ")} · Freshness: {res.data_freshness_at ?? "—"}
            </div>
          )}
          {res.rows.length > 0 && (
            <div className="overflow-x-auto border border-border rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-elevated text-slate-400">
                  <tr>
                    {Object.keys(res.rows[0]).map((col) => (
                      <th key={col} className="px-3 py-2 font-mono">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {res.rows.map((row, idx) => (
                    <tr key={idx}>
                      {Object.values(row).map((val, cidx) => (
                        <td key={cidx} className="px-3 py-2 text-slate-200">{String(val ?? "—")}</td>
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
