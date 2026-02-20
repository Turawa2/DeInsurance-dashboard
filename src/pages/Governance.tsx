import { useState, useEffect } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useGovernance from "@/hooks/use-governance";
import { useAppKitAccount } from "@reown/appkit/react";
import { Vote, Plus, ThumbsUp, ThumbsDown, Minus, Clock, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
 

const categoryColors: Record<string, string> = {
  parameter: "bg-primary/15 text-primary border-primary/30",
  treasury: "bg-warning/15 text-warning border-warning/30",
  upgrade: "bg-secondary/15 text-secondary border-secondary/30",
  general: "bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30",
};

const Governance = () => {
  const { proposals, loading, configured } = useGovernance();
  const { address: account } = useAppKitAccount();
  const [localProposals, setLocalProposals] = useState<any[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("deinsure_local_proposals");
      if (raw) setLocalProposals(JSON.parse(raw));
    } catch {}
  }, []);

  const saveLocal = (arr: any[]) => {
    setLocalProposals(arr);
    try { localStorage.setItem("deinsure_local_proposals", JSON.stringify(arr)); } catch {}
  };
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">DAO <span className="text-gradient">Governance</span></h1>
          <p className="text-muted-foreground">Vote on proposals and shape the protocol's future.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 glow-purple">
              <Plus className="mr-2 h-4 w-4" /> Create Proposal
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-strong border-border/50 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-gradient">Create Proposal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm text-muted-foreground">Title</label>
                <Input id="proposalTitle" className="mt-1 bg-muted/30" />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Category</label>
                <Select>
                  <SelectTrigger className="mt-1 bg-muted/30"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="parameter">Parameter Change</SelectItem>
                    <SelectItem value="treasury">Treasury</SelectItem>
                    <SelectItem value="upgrade">Protocol Upgrade</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Description</label>
                <Input id="proposalDescription" placeholder="Describe your proposal..." className="mt-1 bg-muted/30" />
              </div>
              <Button className="w-full bg-primary hover:bg-primary/90 glow-purple" onClick={() => {
                // Local create when no on-chain governor
                const titleEl = (document.getElementById("proposalTitle") as HTMLInputElement);
                const descEl = (document.getElementById("proposalDescription") as HTMLInputElement);
                const title = titleEl?.value?.trim();
                const desc = descEl?.value?.trim();
                if (!title) return toast.error("Enter a title");
                const newP = {
                  id: Date.now().toString(),
                  title,
                  description: desc || "",
                  proposer: account ? `${account.slice(0, 7)}...${account.slice(-5)}` : "0x0000...0000",
                  endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleString(),
                  status: "active",
                  votesFor: 0,
                  votesAgainst: 0,
                  votesAbstain: 0,
                };
                const updated = [newP, ...localProposals];
                saveLocal(updated);
                toast.success("Proposal created (local)");
                if (titleEl) titleEl.value = "";
                if (descEl) descEl.value = "";
              }}>
                <Vote className="mr-2 h-4 w-4" /> Submit Proposal
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Proposals: prefer on-chain when real proposals exist, otherwise show local proposals */}
      <div className="space-y-5">
        {configured && loading ? (
          <div className="text-center py-20 text-muted-foreground">Loading proposals...</div>
        ) : configured && proposals.length > 0 ? (
          proposals.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <GlassCard className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-heading font-semibold text-lg">{p.description.split('\n')[0]}</h3>
                      <StatusBadge status="active" />
                    </div>
                    <p className="text-sm text-muted-foreground">{p.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">by {p.proposer} · Blocks {p.startBlock}–{p.endBlock}</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button size="sm" className="flex-1" onClick={() => toast.info("Voting integration not configured")}>For</Button>
                  <Button size="sm" className="flex-1" onClick={() => toast.info("Voting integration not configured")}>Against</Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => toast.info("Voting integration not configured")}>Abstain</Button>
                </div>
              </GlassCard>
            </motion.div>
          ))
        ) : localProposals.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p>No local proposals yet. Create one using the button above.</p>
          </div>
        ) : (
          localProposals.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <GlassCard className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-heading font-semibold text-lg">{p.title}</h3>
                      <StatusBadge status={p.status || "active"} />
                    </div>
                    <p className="text-sm text-muted-foreground">{p.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">by {p.proposer} · Ends {p.endDate}</p>
                  </div>
                </div>

                {(() => {
                  const total = (p.votesFor || 0) + (p.votesAgainst || 0) + (p.votesAbstain || 0);
                  const forPct = total > 0 ? ((p.votesFor || 0) / total) * 100 : 0;
                  const againstPct = total > 0 ? ((p.votesAgainst || 0) / total) * 100 : 0;
                  const abstainPct = total > 0 ? ((p.votesAbstain || 0) / total) * 100 : 0;

                  return (
                    <>
                      {total > 0 && (
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-success w-16 flex items-center gap-1"><ThumbsUp className="h-3 w-3" /> For</span>
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full bg-success" style={{ width: `${forPct}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground w-12 text-right">{forPct.toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-destructive w-16 flex items-center gap-1"><ThumbsDown className="h-3 w-3" /> Against</span>
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full bg-destructive" style={{ width: `${againstPct}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground w-12 text-right">{againstPct.toFixed(1)}%</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground w-16 flex items-center gap-1"><Minus className="h-3 w-3" /> Abstain</span>
                            <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                              <div className="h-full rounded-full bg-muted-foreground/50" style={{ width: `${abstainPct}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground w-12 text-right">{abstainPct.toFixed(1)}%</span>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-3 pt-2">
                        <Button size="sm" className="flex-1 bg-success/15 text-success hover:bg-success/25 border border-success/20" onClick={() => {
                          const updated = localProposals.map(lp => lp.id === p.id ? { ...lp, votesFor: (lp.votesFor||0)+1 } : lp);
                          saveLocal(updated);
                          toast.success("Vote recorded");
                        }}>
                          <ThumbsUp className="mr-2 h-4 w-4" /> For
                        </Button>
                        <Button size="sm" className="flex-1 bg-destructive/15 text-destructive hover:bg-destructive/25 border border-destructive/20" onClick={() => {
                          const updated = localProposals.map(lp => lp.id === p.id ? { ...lp, votesAgainst: (lp.votesAgainst||0)+1 } : lp);
                          saveLocal(updated);
                          toast.success("Vote recorded");
                        }}>
                          <ThumbsDown className="mr-2 h-4 w-4" /> Against
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1" onClick={() => {
                          const updated = localProposals.map(lp => lp.id === p.id ? { ...lp, votesAbstain: (lp.votesAbstain||0)+1 } : lp);
                          saveLocal(updated);
                          toast.success("Vote recorded");
                        }}>
                          <Minus className="mr-2 h-4 w-4" /> Abstain
                        </Button>
                      </div>
                    </>
                  );
                })()}

              </GlassCard>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default Governance;
