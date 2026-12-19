import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StateBox } from "../components/ui";

interface TeamItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  member_count: number;
}

export const TeamsPage: React.FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const isAdmin = user?.is_platform_admin || user?.active_role === "ADMIN";

  const { data, isLoading, error } = useQuery<{ items: TeamItem[] }>({
    queryKey: ["teams"],
    queryFn: () => apiFetch("/api/teams"),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch("/api/teams", {
        method: "POST",
        body: JSON.stringify({ name, slug }),
      }),
    onSuccess: () => {
      setName("");
      setSlug("");
      void qc.invalidateQueries({ queryKey: ["teams"] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Team Management</h1>
        <p className="text-xs text-slate-400">Multi-team structure inside your active organisation.</p>
      </div>

      {isAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="rounded-xl border border-border bg-surface p-4 flex flex-wrap gap-3 items-end"
        >
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Team Name</label>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
              }}
              placeholder="Platform Engineering"
              className="rounded-lg bg-surface-elevated border border-border px-3 py-1.5 text-sm text-white"
              required
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Slug</label>
            <input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="platform-engineering"
              className="rounded-lg bg-surface-elevated border border-border px-3 py-1.5 text-sm font-mono text-white"
              required
            />
          </div>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-lg bg-accent-blue hover:bg-blue-500 text-white text-xs font-medium px-4 py-2"
          >
            Create Team
          </button>
        </form>
      )}

      <StateBox loading={isLoading} error={error as Error | null} empty={(data?.items.length ?? 0) === 0}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.items.map((t) => (
            <div key={t.id} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between">
                <div className="font-medium text-white text-sm">{t.name}</div>
                <span className="text-xs font-mono text-slate-400">{t.member_count} members</span>
              </div>
              <div className="text-[11px] font-mono text-slate-500 mt-1">{t.slug}</div>
              {t.description && <p className="text-xs text-slate-400 mt-2">{t.description}</p>}
            </div>
          ))}
        </div>
      </StateBox>
    </div>
  );
};
