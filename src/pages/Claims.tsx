import { useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Plus, Clock, CheckCircle, XCircle, AlertCircle, Upload, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useRiskSystem } from "@/hooks/use-risk-system";
import { useWallet } from "@/hooks/use-wallet";
import { usePolicies } from "@/hooks/use-policies";

const statusIcons = {
  pending: <Clock className="h-4 w-4 text-warning" />,
  under_review: <AlertCircle className="h-4 w-4 text-secondary" />,
  approved: <CheckCircle className="h-4 w-4 text-success" />,
  rejected: <XCircle className="h-4 w-4 text-destructive" />,
};

const Claims = () => {
  const { requestRiskAnalysis, loading: riskLoading } = useRiskSystem();
  const { policy, loading: policyLoading, refetch } = usePolicies();

  // Derived claims list from the single policy for UI compatibility
  const claims = policy ? [{
    id: "1", // Single policy ID for now
    poolName: policy.poolName || "Flight Insurance",
    description: "Flight Delay/Cancellation",
    amount: parseFloat(policy.coverageAmount),
    status: (policy.claimPaid ? "approved" : (policy.isActive ? "pending" : "rejected")) as "approved" | "pending" | "rejected",
    filedAt: new Date(policy.startTime * 1000).toLocaleDateString(),
    riskScore: undefined // calculated off-chain or via event, complex to get here without indexing
  }] : [];

  const handleAnalyzeRisk = async (id: string) => {
    try {
      toast.info("Initiating Oracle Risk Assessment...");
      await requestRiskAnalysis(id);

      // Optimistic update or refetch
      toast.success("Risk assessment requested successfully! Waiting for Oracle response...");
      // In a real app, we'd listen for events. For now, manual refresh might be needed after some time
      setTimeout(refetch, 5000);
    } catch (error) {
      console.error(error);
      toast.error("Failed to request risk assessment");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">Claims <span className="text-gradient-accent">Management</span></h1>
          <p className="text-muted-foreground">File and track your insurance claims.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-secondary hover:bg-secondary/90 glow-blue">
              <Plus className="mr-2 h-4 w-4" /> File Claim
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-strong border-border/50 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-gradient-accent">File New Claim</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm text-muted-foreground">Select Policy</label>
                <Select>
                  <SelectTrigger className="mt-1 bg-muted/30"><SelectValue placeholder="Choose a policy" /></SelectTrigger>
                  <SelectContent>
                    {policy && policy.isActive ? (
                      <SelectItem value="1">{policy.poolName || "Flight Insurance"} - ${parseFloat(policy.coverageAmount).toLocaleString()}</SelectItem>
                    ) : (
                      <SelectItem value="none" disabled>No active policies</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div><label className="text-sm text-muted-foreground">Claim Amount ($)</label><Input type="number" placeholder="10,000" className="mt-1 bg-muted/30" /></div>
              <div><label className="text-sm text-muted-foreground">Describe the Incident</label><Input placeholder="Describe what happened..." className="mt-1 bg-muted/30" /></div>
              <div>
                <label className="text-sm text-muted-foreground">Evidence (optional)</label>
                <div className="mt-1 flex items-center justify-center rounded-lg border border-dashed border-border/60 bg-muted/20 p-6 cursor-pointer hover:border-secondary/40 transition-colors">
                  <div className="text-center">
                    <Upload className="mx-auto h-6 w-6 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Upload tx hash or screenshot</p>
                  </div>
                </div>
              </div>
              <Button className="w-full bg-secondary hover:bg-secondary/90 glow-blue" onClick={() => toast.success("Claim filed successfully! (Mock)")}>
                <FileText className="mr-2 h-4 w-4" /> Submit Claim
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Claims", value: claims.length, color: "text-foreground" },
          { label: "Pending", value: claims.filter(c => c.status === "pending").length, color: "text-warning" },
          { label: "Approved", value: claims.filter(c => c.status === "approved").length, color: "text-success" },
          { label: "Rejected", value: claims.filter(c => c.status === "rejected").length, color: "text-destructive" },
        ].map(s => (
          <GlassCard key={s.label} className="text-center py-4">
            <p className={`text-2xl font-heading font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </GlassCard>
        ))}
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {claims.map((claim, i) => (
          <motion.div key={claim.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
            <GlassCard className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3 flex-1">
                {statusIcons[claim.status]}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-heading font-semibold">{claim.poolName}</h3>
                    <StatusBadge status={claim.status} />
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{claim.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-right">
                  <p className="font-semibold">${claim.amount.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Claim Amount</p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground">{claim.filedAt}</p>
                  <p className="text-xs text-muted-foreground">Filed</p>
                </div>
              </div>

              {/* Risk Score Section */}
              <div className="flex items-center gap-4 min-w-[150px] justify-end">
                {claim.riskScore !== undefined ? (
                  <div className="text-right">
                    <p className={`font-bold ${claim.riskScore > 80 ? "text-success" : "text-muted-foreground"}`}>{claim.riskScore}/100</p>
                    <p className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                      Risk Score <ShieldAlert className="h-3 w-3" />
                    </p>
                  </div>
                ) : (
                  claim.status === "pending" && (
                    <Button size="sm" variant="outline" className="h-8 border-secondary text-secondary hover:bg-secondary/10" onClick={() => handleAnalyzeRisk(claim.id)}>
                      Analyze Risk
                    </Button>
                  )
                )}
              </div>

              {/* Removed extra div */}
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Claims;
