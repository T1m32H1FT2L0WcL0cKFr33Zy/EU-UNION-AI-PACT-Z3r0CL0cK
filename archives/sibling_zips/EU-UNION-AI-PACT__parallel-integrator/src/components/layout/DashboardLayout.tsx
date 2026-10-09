import React from 'react';
import { AppShell, Sidebar, SidebarContent, SidebarHeader, SidebarItem, SidebarFooter } from '@blinkdotnew/ui';
import { Link, Outlet, useLocation } from '@tanstack/react-router';
import { LayoutDashboard, Globe, Cpu, Heart, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: 'Command Center', icon: LayoutDashboard, href: '/' },
    { name: 'Global Matrix', icon: Globe, href: '/matrix' },
    { name: 'Node Manager', icon: Cpu, href: '/nodes' },
    { name: 'Wish Archive', icon: Heart, href: '/wishes' },
  ];

  return (
    <AppShell
      sidebar={
        <Sidebar className="border-r border-primary/20 bg-background/95 backdrop-blur-md">
          <SidebarHeader className="border-b border-primary/20 p-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded bg-primary neural-pulse" />
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tighter text-primary leading-none">HCOS-v1</span>
                <span className="text-[10px] font-mono text-primary/60 uppercase">Neural Interface</span>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-2">
            {navigation.map((item) => (
              <Link key={item.name} to={item.href}>
                <SidebarItem
                  icon={item.icon}
                  active={location.pathname === item.href}
                  className="mb-1 rounded-md transition-all hover:bg-primary/10 hover:text-primary"
                >
                  {item.name}
                </SidebarItem>
              </Link>
            ))}
          </SidebarContent>
          <SidebarFooter className="border-t border-primary/20 p-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-muted-foreground truncate max-w-[120px]">
                  {user?.email}
                </span>
                <span className="text-[10px] text-primary/60 uppercase">Authenticated</span>
              </div>
              <button 
                onClick={() => logout()}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors"
              >
                <LogOut size={18} />
              </button>
            </div>
          </SidebarFooter>
        </Sidebar>
      }
    >
      <main className="relative min-h-screen bg-background text-foreground overflow-hidden">
        {/* Cyberpunk Scanlines Overlay */}
        <div className="scanlines" />
        
        {/* Glow Effects */}
        <div className="fixed -top-24 -left-24 h-96 w-96 rounded-full bg-primary/10 blur-[120px]" />
        <div className="fixed -bottom-24 -right-24 h-96 w-96 rounded-full bg-secondary/10 blur-[120px]" />

        <div className="relative z-10 p-6">
          <Outlet />
        </div>
      </main>
    </AppShell>
  );
}
