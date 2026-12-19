import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Background,
  Controls,
  Edge,
  Node,
  ReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { apiFetch } from "../api/client";
import { StateBox } from "../components/ui";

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

const NODE_COLORS: Record<string, string> = {
  PERSON: "#8B5CF6",
  PR: "#3B82F6",
  ISSUE: "#F59E0B",
  PROJECT: "#10B981",
  REPO: "#06B6D4",
  DISCUSSION: "#EC4899",
};

export const ContextGraphPage: React.FC = () => {
  const [selected, setSelected] = useState<GraphNodeData | null>(null);
  const { data, isLoading, error } = useQuery<{ nodes: GraphNodeData[]; edges: GraphEdgeData[] }>({
    queryKey: ["graph", "relationships"],
    queryFn: () => apiFetch("/api/graph/relationships"),
  });

  const { flowNodes, flowEdges } = useMemo(() => {
    const nodes: Node[] = (data?.nodes ?? []).map((n, idx) => ({
      id: n.id,
      position: { x: (idx % 4) * 260 + 40, y: Math.floor(idx / 4) * 140 + 40 },
      data: { label: `[${n.entity_type}] ${n.display_name}` },
      style: {
        background: "#111827",
        color: "#F8FAFC",
        border: `1.5px solid ${NODE_COLORS[n.entity_type] ?? "#475569"}`,
        borderRadius: 10,
        padding: "8px 12px",
        fontSize: 11,
        width: 220,
      },
    }));
    const edges: Edge[] = (data?.edges ?? []).map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: `${e.relationship_type} (${Math.round(e.confidence_score * 100)}%)`,
      style: { stroke: "#64748B" },
      labelStyle: { fill: "#CBD5E1", fontSize: 10 },
    }));
    return { flowNodes: nodes, flowEdges: edges };
  }, [data]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">ContextGraph Explorer</h1>
        <p className="text-xs text-slate-400">
          Evidence-based cross-provider relationships rendered with React Flow. Zero fabricated links.
        </p>
      </div>

      <StateBox
        loading={isLoading}
        error={error as Error | null}
        empty={(data?.nodes.length ?? 0) === 0}
        emptyMessage="No evidence-backed graph relationships yet. Connect and sync providers first."
      >
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-3 h-[540px] rounded-xl border border-border bg-surface overflow-hidden">
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              fitView
              onNodeClick={(_e, node) => {
                const match = data?.nodes.find((n) => n.id === node.id) ?? null;
                setSelected(match);
              }}
            >
              <Background color="#1F2937" gap={20} />
              <Controls />
            </ReactFlow>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4 text-xs space-y-3">
            <h2 className="font-semibold text-slate-200">Selected Entity</h2>
            {selected ? (
              <div className="space-y-2">
                <div className="font-medium text-white">{selected.display_name}</div>
                <div className="font-mono text-slate-400">
                  {selected.entity_type} · {selected.provider}
                </div>
                {selected.source_url && (
                  <a
                    href={selected.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-blue-400 hover:underline"
                  >
                    Open original provider record →
                  </a>
                )}
              </div>
            ) : (
              <p className="text-slate-500">Click any node in the graph to inspect details & evidence.</p>
            )}
          </div>
        </div>
      </StateBox>
    </div>
  );
};
