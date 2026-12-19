import React from "react";
import { ShieldCheck, Layers, GitBranch } from "lucide-react";

export const LoginPage: React.FC = () => {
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
