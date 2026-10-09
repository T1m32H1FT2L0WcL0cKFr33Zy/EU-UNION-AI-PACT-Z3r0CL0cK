import React from 'react';
import { RouterProvider, createRouter, createRootRoute, createRoute } from '@tanstack/react-router';
import { DashboardLayout } from './components/layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import MatrixView from './pages/MatrixView';
import NodeManager from './pages/NodeManager';
import WishArchive from './pages/WishArchive';
import { useAuth } from './hooks/useAuth';

const queryClient = new QueryClient();

// Create Root Route
const rootRoute = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const { isLoading, isAuthenticated, login } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-black">
        <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-black space-y-6">
        <h1 className="text-4xl font-black text-primary tracking-tighter uppercase italic">Access Denied</h1>
        <p className="text-muted-foreground font-mono">Neural link not established. Authentication required.</p>
        <button 
          onClick={() => login()}
          className="px-8 py-3 bg-primary text-black font-bold uppercase tracking-widest hover:bg-primary/80 transition-all transform hover:scale-105"
        >
          Initialize Auth
        </button>
      </div>
    );
  }

  return <DashboardLayout />;
}

// Define routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
});

const matrixRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/matrix',
  component: MatrixView,
});

const nodesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/nodes',
  component: NodeManager,
});

const wishesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/wishes',
  component: WishArchive,
});

const routeTree = rootRoute.addChildren([indexRoute, matrixRoute, nodesRoute, wishesRoute]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
