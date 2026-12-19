import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bot,
  Database,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  Layers,
  LogOut,
  Plug,
  Settings,
  Shield,
  ShieldCheck,
  Users,
  UsersRound,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";

interface NavItem {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  roles?: Array<"ADMIN" | "MANAGER" | "MEMBER">;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/teams", label: "Teams", icon: UsersRound },
  { to: "/users", label: "Users", icon: Users, roles: ["ADMIN", "MANAGER"] },
  { to: "/integrations", label: "Integrations", icon: Plug, roles: ["ADMIN", "MANAGER"] },
  { to: "/data", label: "Data Explorer", icon: Database },
  { to: "/graph", label: "ContextGraph", icon: GitBranch },
  { to: "/ai", label: "AI Intelligence", icon: Bot },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/pipelines", label: "Pipeline Monitor", icon: Activity, roles: ["ADMIN", "MANAGER"] },
  { to: "/quality", label: "Data Quality", icon: ShieldCheck },
  { to: "/audit", label: "Audit Logs", icon: FileSearch, roles: ["ADMIN"] },
  { to: "/settings", label: "Settings", icon: Settings, roles: ["ADMIN"] },
  { to: "/admin", label: "Admin & Security", icon: Shield, roles: ["ADMIN"] },
];

export const AppLayout: React.FC = () => {
  const { user, logout, switchOrganisation } = useAuth();
  const visibleNav = NAV_ITEMS.filter(
    (item) =>
      !item.roles ||
      user?.is_platform_admin ||
      (user?.active_role && item.roles.includes(user.active_role))
  );

  return (
    <div className="min-h-screen flex bg-canvas text-slate-100">
      <aside className="w-60 shrink-0 border-r border-border bg-surface flex flex-col">
        <div className="px-4 py-4 border-b border-border flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-violet flex items-center justify-center">
            <Layers className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white">NEXUS</div>
            <div className="text-[10px] text-slate-400">Intelligence Hub</div>
          </div>
        </div>

        {user && user.memberships.length > 0 && (
          <div className="px-3 py-3 border-b border-border">
            <label className="text-[10px] uppercase tracking-wider text-slate-500 block mb-1">
              Organisation
            </label>
            <select
              value={user.active_organisation_id ?? ""}
              onChange={(e) => void switchOrganisation(e.target.value)}
              className="w-full rounded-md bg-surface-elevated border border-border text-xs px-2 py-1.5 text-slate-200"
            >
              {user.memberships.map((m) => (
                <option key={m.organisation_id} value={m.organisation_id}>
                  {m.organisation_name}
                </option>
              ))}
            </select>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-accent-blue/15 text-blue-300 border border-accent-blue/30"
                      : "text-slate-400 hover:text-slate-100 hover:bg-surface-elevated border border-transparent"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border">
          <div className="text-xs text-slate-200 font-medium truncate">{user?.full_name}</div>
          <div className="text-[11px] text-slate-500 truncate mb-2">
            {user?.active_role ?? "NO ROLE"} · {user?.email}
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs text-slate-300 hover:text-white border border-border rounded-lg px-2 py-1.5 bg-surface-elevated"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
