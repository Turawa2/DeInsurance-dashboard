import { cn } from "@/lib/utils";

type Status = "active" | "pending" | "under_review" | "approved" | "rejected" | "expired" | "passed" | "claimed";

const statusStyles: Record<Status, string> = {
  active: "bg-success/15 text-success border-success/30",
  pending: "bg-warning/15 text-warning border-warning/30",
  under_review: "bg-secondary/15 text-secondary border-secondary/30",
  approved: "bg-success/15 text-success border-success/30",
  rejected: "bg-destructive/15 text-destructive border-destructive/30",
  expired: "bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30",
  passed: "bg-success/15 text-success border-success/30",
  claimed: "bg-primary/15 text-primary border-primary/30",
};

const statusLabels: Record<Status, string> = {
  active: "Active",
  pending: "Pending",
  under_review: "Under Review",
  approved: "Approved",
  rejected: "Rejected",
  expired: "Expired",
  passed: "Passed",
  claimed: "Claimed",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", statusStyles[status])}>
      <span className={cn("mr-1.5 h-1.5 w-1.5 rounded-full", status === "active" || status === "approved" || status === "passed" ? "bg-success animate-pulse-glow" : status === "pending" || status === "under_review" ? "bg-warning" : status === "rejected" ? "bg-destructive" : "bg-muted-foreground")} />
      {statusLabels[status]}
    </span>
  );
}
