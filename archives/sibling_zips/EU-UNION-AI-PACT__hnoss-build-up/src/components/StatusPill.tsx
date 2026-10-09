type Status = "online" | "offline" | "degraded" | "unknown";

const styles: Record<Status, string> = {
  online: "bg-success/20 text-success border-success/50",
  offline: "bg-destructive/20 text-destructive border-destructive/50",
  degraded: "bg-warning/20 text-warning border-warning/50",
  unknown: "bg-muted text-muted-foreground border-border",
};

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest border ${styles[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === "online" ? "bg-success animate-pulse" : status === "offline" ? "bg-destructive" : status === "degraded" ? "bg-warning animate-pulse" : "bg-muted-foreground"}`} />
      {status.toUpperCase()}
    </span>
  );
}
