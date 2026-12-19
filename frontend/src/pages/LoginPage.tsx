import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, Layers, GitBranch, Terminal } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client";

interface AuthConfig {
  google_enabled: boolean;
  entra_enabled: boolean;
  dev_auth_enabled: boolean;
}

const DEV_ACCOUNTS = [
  { label: "Platform Admin", email: "platform.admin@nexus.local", full_name: "Priya Platform Admin" },
  { label: "Org A Admin", email: "alex@acme.local", full_name: "Alex Chen" },
  { label: "Org A Manager", email: "maya@acme.local", full_name: "Maya Patel" },
  { label: "Org A Member", email: "sam@acme.local", full_name: "Sam Rivera" },
  { label: "Org B Admin (Isolated)", email: "admin@nova.local", full_name: "Jordan Nova" },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: authConfig } = useQuery<AuthConfig>({
    queryKey: ["auth", "config"],
    queryFn: () => apiFetch<AuthConfig>("/api/auth/config"),
    retry: false,
  });

  const devLoginMutation = useMutation({
    mutationFn: (account: { email: string; full_name: string }) =>
      apiFetch("/api/auth/dev-login", {
        method: "POST",
        body: JSON.stringify(account),
      }),
    onSuccess: async () => {
      setErrorMsg(null);
      await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      navigate("/", { replace: true });
    },
    onError: (err: Error) => {
      setErrorMsg(err.message);
    },
  });

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent-blue to-accent-violet flex items-center justify-center">
            <Layers className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">NEXUS</h1>
            <p className="text-xs text-slate-400">Unified Team Data & Intelligence Hub</p>
          </div>
        </div>

        <p className="text-sm text-slate-300 mb-6 leading-relaxed">
          Connect GitHub, Jira, and Slack inside one tenant-isolated intelligence workspace with
          automated lineage, Data Trust scoring, and evidence-backed ContextGraph analytics.
        </p>

        {errorMsg && (
          <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="space-y-3">
          <a
            href="/api/auth/login/google"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-accent-blue hover:bg-blue-500 text-white font-medium text-sm px-4 py-2.5 transition-colors"
          >
            Continue with Google
          </a>
          <a
            href="/api/auth/login/entra"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface-elevated hover:bg-slate-800 text-slate-200 font-medium text-sm px-4 py-2.5 transition-colors"
          >
            Continue with Microsoft Entra ID
          </a>
        </div>

        {authConfig?.dev_auth_enabled ? (
          <div className="mt-6 pt-5 border-t border-border space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-amber-400">
              <Terminal className="h-3.5 w-3.5" />
              <span>Local Dev Quick Sign-In</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {DEV_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  disabled={devLoginMutation.isPending}
                  onClick={() => devLoginMutation.mutate(acct)}
                  className="w-full flex items-center justify-between rounded-lg border border-border bg-surface-elevated hover:border-accent-blue/50 px-3 py-1.5 text-xs text-slate-200 transition-colors"
                >
                  <span className="font-medium">{acct.label}</span>
                  <span className="font-mono text-[11px] text-slate-400">{acct.email}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          authConfig &&
          !authConfig.google_enabled &&
          !authConfig.entra_enabled && (
            <div className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed">
              No OAuth provider credentials configured yet. For local testing, set{" "}
              <code className="font-mono text-amber-100">ENABLE_DEV_AUTH=true</code> in{" "}
              <code className="font-mono text-amber-100">.env</code> (and copy it inside{" "}
              <code className="font-mono text-amber-100">backend\.env</code>) then restart Uvicorn.
            </div>
          )
        )}

        <div className="mt-6 pt-5 border-t border-border grid grid-cols-2 gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-accent-blue shrink-0" />
            <span>PostgreSQL RLS & RBAC</span>
          </div>
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-accent-violet shrink-0" />
            <span>OAuth 2.0 + PKCE</span>
          </div>
        </div>
      </div>
    </div>
  );
};
