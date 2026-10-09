import { createFileRoute, Outlet, useNavigate, Link, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Activity, Server, Network, Settings, Radar, LogOut, LayoutDashboard, Globe2, Sparkles, Cpu, Shield } from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  component: PortalShell,
});

const NAV = [
  { to: "/portal", label: "OVERVIEW", icon: LayoutDashboard },
  { to: "/portal/globe", label: "HOLO_GLOBE", icon: Globe2 },
  { to: "/portal/nodes", label: "NODES", icon: Server },
  { to: "/portal/pool", label: "RESOURCE_POOL", icon: Cpu },
  { to: "/portal/peerings", label: "PEERINGS", icon: Network },
  { to: "/portal/operations", label: "OPS_CONSOLE", icon: Radar },
  { to: "/portal/wishes", label: "AETHER_MANIFEST", icon: Sparkles },
  { to: "/portal/peace", label: "PEACE_CONTROL", icon: Shield },
  { to: "/portal/settings", label: "SETTINGS", icon: Settings },
] as const;

function PortalShell() {
  const { user, loading, signOut } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    if (!loading && !user) nav({ to: "/" });
  }, [user, loading, nav]);

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground text-xs tracking-widest">// AUTHENTICATING...</div>;
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="p-4 border-b border-sidebar-border">
          <div className="text-[10px] tracking-[0.3em] text-muted-foreground">// HCOS</div>
          <div className="text-xl font-black neon-text-cyan" style={{ fontFamily: "Orbitron, sans-serif" }}>OPERATOR</div>
          <div className="text-[10px] neon-text-magenta tracking-widest">⟨ HNOSS ⟩</div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {NAV.map((item) => {
            const active = loc.pathname === item.to || (item.to !== "/portal" && loc.pathname.startsWith(item.to));
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to}
                className={`flex items-center gap-3 px-3 py-2 rounded text-xs tracking-wider transition ${
                  active ? "bg-sidebar-accent neon-text-cyan border-l-2 border-[var(--neon-cyan)]" : "text-sidebar-foreground hover:bg-sidebar-accent"
                }`}>
                <Icon className="w-4 h-4" />{item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border space-y-2">
          <div className="text-[10px] text-muted-foreground truncate">{user.email}</div>
          <Button size="sm" variant="outline" onClick={() => { signOut(); nav({ to: "/" }); }} className="w-full text-xs">
            <LogOut className="w-3 h-3 mr-1" /> DISCONNECT
          </Button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-12 border-b border-border flex items-center px-6 gap-4 bg-card/50 relative scanlines">
          <Activity className="w-4 h-4 neon-text-cyan animate-pulse" />
          <div className="text-xs tracking-widest text-muted-foreground">// SESSION_ACTIVE · {user.email}</div>
          <div className="ml-auto text-[10px] tracking-widest neon-text-magenta">⟨ POWERED BY HNOSS ⟩</div>
        </header>
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
