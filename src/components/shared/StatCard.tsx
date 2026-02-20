import { GlassCard } from "./GlassCard";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  change?: string;
  changePositive?: boolean;
  icon: LucideIcon;
  glow?: "purple" | "blue" | "green";
}

export function StatCard({ label, value, change, changePositive, icon: Icon, glow }: StatCardProps) {
  return (
    <GlassCard glow={glow} className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-heading font-bold">{value}</p>
        {change && (
          <p className={cn("text-xs font-medium", changePositive ? "text-success" : "text-destructive")}>
            {changePositive ? "↑" : "↓"} {change}
          </p>
        )}
      </div>
      <div className="rounded-lg bg-primary/10 p-3">
        <Icon className="h-5 w-5 text-primary" />
      </div>
    </GlassCard>
  );
}
