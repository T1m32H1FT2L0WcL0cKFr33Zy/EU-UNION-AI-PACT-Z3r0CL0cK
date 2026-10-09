import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/portal")({
  component: () => {
    const loc = useLocation();
    // exact /portal -> show overview via index route; else nested
    return <Outlet key={loc.pathname} />;
  },
});
