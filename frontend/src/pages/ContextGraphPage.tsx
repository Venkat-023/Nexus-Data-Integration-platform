import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Background, Controls, Edge, Node, ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ExternalLink } from "lucide-react";
import { apiFetch } from "../api/client";
import { PageHeader, StateBox } from "../components/ui";

interface GraphNodeData {
  id: string;
  entity_type: string;
  provider: string;
  display_name: string;
  source_url: string | null;
}

interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  relationship_type: string;
  evidence_type: string;
  evidence_ref: string;
  confidence_score: number;
}

const NODE_STYLES: Record<string, { border: string; bg: string }> = {
  PERSON: { border: "#596094", bg: "#EAECF6" },
  PR: { border: "#C26A4A", bg: "#F7E6DF" },
  ISSUE: { border: "#C98A2E", bg: "#FBF1DE" },
  PROJECT: { border: "#4D7C6B", bg: "#E4EFEA" },
  REPO: { border: "#4D7C6B", bg: "#E4EFEA" },
  DISCUSSION: { border: "#B85450", bg: "#F8E5E4" },
};

export const ContextGraphPage: React.FC = () => {
  const [selected, setSelected] = useState<GraphNodeData | null>(null);
  const { data, isLoading, error } = useQuery<{ nodes: GraphNodeData[]; edges: GraphEdgeData[] }>({
    queryKey: ["graph", "relationships"],
    queryFn: () => apiFetch("/api/graph/relationships"),
  });

  const { flowNodes, flowEdges } = useMemo(() => {
    const nodes: Node[] = (data?.nodes ?? []).map((n, idx) => {
      const style = NODE_STYLES[n.entity_type] ?? { border: "#CFC3B0", bg: "#FFFCF7" };
      return {
        id: n.id,
        position: { x: (idx % 4) * 265 + 40, y: Math.floor(idx / 4) * 145 + 40 },
        data: { label: `[${n.entity_type}] ${n.display_name}` },
        style: {
          background: style.bg,
          color: "#221F1A",
          border: `1.5px solid ${style.border}`,
          borderRadius: 14,
          padding: "10px 14px",
          fontSize: 11,
          fontWeight: 500,
          width: 230,
          boxShadow: "0 8px 20px -12px rgba(34,31,26,0.18)",
        },
      };
    });
    const edges: Edge[] = (data?.edges ?? []).map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: `${e.relationship_type} (${Math.round(e.confidence_score * 100)}%)`,
      style: { stroke: "#8A8072", strokeWidth: 1.5 },
      labelStyle: { fill: "#5C5449", fontSize: 10, fontWeight: 500 },
      labelBgStyle: { fill: "#FFFCF7", fillOpacity: 0.9 },
    }));
    return { flowNodes: nodes, flowEdges: edges };
  }, [data]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Cross-Provider Intelligence"
        title="ContextGraph Explorer"
        subtitle="Evidence-based links connecting people, pull requests, issues, and Slack discussions. Zero fabricated edges."
      />

      <StateBox
        loading={isLoading}
        error={error as Error | null}
        empty={(data?.nodes.length ?? 0) === 0}
        emptyMessage="No evidence-backed graph relationships yet. Connect and sync providers first."
      >
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3 h-[560px] warm-card overflow-hidden">
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              fitView
              onNodeClick={(_e, node) => {
                const match = data?.nodes.find((n) => n.id === node.id) ?? null;
                setSelected(match);
              }}
            >
              <Background color="#DDD3C2" gap={22} />
              <Controls />
            </ReactFlow>
          </div>

          <div className="warm-card p-5 text-xs space-y-3">
            <h2 className="text-sm font-semibold text-ink">Entity Inspector</h2>
            {selected ? (
              <div className="space-y-3">
                <div className="font-medium text-ink text-sm leading-snug">
                  {selected.display_name}
                </div>
                <div className="inline-flex rounded-full bg-surface-elevated border border-border px-2.5 py-0.5 font-mono text-[10px] text-ink-soft">
                  {selected.entity_type} · {selected.provider}
                </div>
                {selected.source_url && (
                  <a
                    href={selected.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-terracotta-deep hover:underline font-medium"
                  >
                    Open original record
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ) : (
              <p className="text-ink-muted leading-relaxed">
                Select any node on the canvas to inspect its provider origin and jump to the source
                record.
              </p>
            )}
          </div>
        </div>
      </StateBox>
    </div>
  );
};
