import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/portal/nodes")({
  component: () => {
    const loc = useLocation();
    return <Outlet key={loc.pathname} />;
  },
});
