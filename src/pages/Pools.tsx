import { useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Search, Plus, TrendingUp, Users, Shield, Filter, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAppKitProvider, useAppKitAccount } from "@reown/appkit/react";
import { BrowserProvider, Contract, parseEther } from "ethers";
import InsurancePoolABI from "@/lib/abis/InsurancePool.json";
import PoolFactoryABI from "@/lib/abis/PoolFactory.json";
import { INSURANCE_POOL_ADDRESS, POOL_FACTORY_ADDRESS, RISK_ORACLE_MANAGER_ADDRESS } from "@/config/contracts";
import { usePools } from "@/hooks/use-pools";
import { usePoolFactoryOwner } from "@/hooks/use-pool-factory-owner";

const riskCategories = ["All", "Smart Contract", "Stablecoin", "Bridge", "Oracle", "DeFi", "Exchange"];

const Pools = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null);
  const [purchaseAmount, setPurchaseAmount] = useState("");
  const [purchasing, setPurchasing] = useState(false);

  const { walletProvider } = useAppKitProvider('eip155');
  const { isConnected } = useAppKitAccount();
  const { isOwner, factoryOwner, loading: ownershipLoading } = usePoolFactoryOwner();

  const handlePurchase = async () => {
    if (!isConnected) return toast.error("Please connect your wallet");
    if (!purchaseAmount || isNaN(Number(purchaseAmount))) return toast.error("Invalid amount");

    setPurchasing(true);
    try {
      const ethersProvider = new BrowserProvider(walletProvider as any);
      const signer = await ethersProvider.getSigner();
      const insurancePool = new Contract(INSURANCE_POOL_ADDRESS, InsurancePoolABI.abi, signer);

      // Calculate premium/value. For simplicity in this demo, strict amount = value
      // The contract takes msg.value and calculates coverage based on it.
      // purchasePolicy(duration)
      const duration = 365 * 24 * 60 * 60; // 1 year
      const tx = await insurancePool.purchasePolicy(duration, {
        value: parseEther(purchaseAmount)
      });

      toast.info("Transaction sent! Waiting for confirmation...");
      await tx.wait();
      toast.success("Coverage purchased successfully!");
      setSelectedPoolId(null);
      setPurchaseAmount("");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Purchase failed");
    } finally {
      setPurchasing(false);
    }
  };

  // Use real data hook
  const { pools, loading, refetch } = usePools();

  // Create pool form state (owner only)
  const [newPoolName, setNewPoolName] = useState("");
  const [premiumPercent, setPremiumPercent] = useState("");
  const [initialDeposit, setInitialDeposit] = useState("");
  const [priceFeed, setPriceFeed] = useState("");
  const [riskOracleManager, setRiskOracleManager] = useState(RISK_ORACLE_MANAGER_ADDRESS || "");
  const [creatingPool, setCreatingPool] = useState(false);

  const handleCreatePool = async () => {
    if (!isOwner) return toast.error("Only owner can create pools");
    if (!newPoolName) return toast.error("Provide a pool name");

    try {
      setCreatingPool(true);
      const ethersProvider = new BrowserProvider((walletProvider as any) || (window as any).ethereum);
      const signer = await ethersProvider.getSigner();
      const factory = new Contract(POOL_FACTORY_ADDRESS, PoolFactoryABI.abi, signer);

      // Convert premium percent (e.g., 2.5) to basis points (bps)
      const percentNum = Number(premiumPercent || 0);
      const premiumBps = Math.round(percentNum * 100); // 2.5% -> 250 bps

      const priceFeedAddress = priceFeed && priceFeed.length > 0 ? priceFeed : "0x0000000000000000000000000000000000000000";
      const oracleManagerAddr = riskOracleManager && riskOracleManager.length > 0 ? riskOracleManager : RISK_ORACLE_MANAGER_ADDRESS;

      // Step 1: Create pool
      const tx = await factory.createPool(newPoolName, premiumBps, priceFeedAddress, oracleManagerAddr);
      toast.info("Creating pool — waiting for confirmation...");
      const receipt = await tx.wait();

      // Step 2: Extract new pool address from event logs
      let newPoolAddress: string | null = null;
      if (receipt?.logs) {
        const event = receipt.logs
          .map((log: any) => {
            try {
              const parsed = factory.interface.parseLog(log);
              return parsed;
            } catch {
              return null;
            }
          })
          .find((e: any) => e?.name === "PoolCreated");
        if (event?.args?.[0]) newPoolAddress = event.args[0];
      }

      if (!newPoolAddress) {
        toast.error("Pool created but could not parse address. Refresh to see it.");
        setNewPoolName("");
        setPremiumPercent("");
        setInitialDeposit("");
        setPriceFeed("");
        await refetch();
        setCreatingPool(false);
        return;
      }

      // Step 3: Add initial liquidity if specified
      const depositAmount = initialDeposit?.trim() ? Number(initialDeposit) : 0;
      if (depositAmount > 0) {
        toast.info("Funding pool with initial deposit...");
        const pool = new Contract(newPoolAddress, InsurancePoolABI.abi, signer);
        const fundTx = await pool.addLiquidity({ value: parseEther(depositAmount.toString()) });
        await fundTx.wait();
        toast.success(`Pool created and funded with ${depositAmount} ETH!`);
      } else {
        toast.success("Pool created successfully! (No initial deposit added)");
      }

      setNewPoolName("");
      setPremiumPercent("");
      setInitialDeposit("");
      setPriceFeed("");
      // Refresh pools
      try { await refetch(); } catch {}
    } catch (err: any) {
      console.error("createPool error", err);
      toast.error(err?.message || "Pool creation failed");
    } finally {
      setCreatingPool(false);
    }
  };

  // Filter pools based on search (Category filter is less relevant with real data for now, but kept)
  const filtered = pools.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    // For now we don't have categories on-chain, so we ignore category filter or assume "All"
    const matchCategory = category === "All" || true;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">Insurance <span className="text-gradient">Pools</span></h1>
          <p className="text-muted-foreground">Browse and create decentralized insurance pools.</p>
        </div>
        {isOwner && (
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 glow-purple">
                <Plus className="mr-2 h-4 w-4" /> Create Pool
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-strong border-border/50 sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-heading text-gradient">Create Insurance Pool</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <label className="text-sm text-muted-foreground">Pool Name</label>
                  <Input placeholder="e.g., Aave V4 Shield" className="mt-1 bg-muted/30" value={newPoolName} onChange={(e) => setNewPoolName(e.target.value)} />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Risk Category</label>
                  <Select>
                    <SelectTrigger className="mt-1 bg-muted/30"><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>{riskCategories.filter(c => c !== "All").map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Initial Deposit (ETH)</label>
                    <Input type="number" placeholder="0.1" className="mt-1 bg-muted/30" value={initialDeposit} onChange={(e) => setInitialDeposit(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1">Funds available for payouts.</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Premium Rate (%)</label>
                    <Input type="number" placeholder="2.5" className="mt-1 bg-muted/30" value={premiumPercent} onChange={(e) => setPremiumPercent(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Price Feed Address (optional)</label>
                  <Input placeholder="0x..." className="mt-1 bg-muted/30" value={priceFeed} onChange={(e) => setPriceFeed(e.target.value)} />
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90 glow-purple" onClick={handleCreatePool} disabled={creatingPool}>
                  {creatingPool ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Shield className="mr-2 h-4 w-4" />} {creatingPool ? "Creating..." : "Create Pool"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search pools..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-muted/30" />
        </div>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full sm:w-48 bg-muted/30"><Filter className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
          <SelectContent>{riskCategories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {/* Pool Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p>No active pools found. Be the first to create one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((pool, i) => (
            <motion.div key={pool.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <GlassCard hover className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-heading font-semibold text-lg">{pool.name}</h3>
                    <span className="text-xs text-muted-foreground truncate max-w-[150px] block" title={pool.address}>
                      {pool.address}
                    </span>
                  </div>
                  <StatusBadge status="active" />
                </div>
                {/* Description placeholder since it's not on-chain yet */}
                <p className="text-sm text-muted-foreground line-clamp-2">Decentralized insurance pool governed by smart contracts.</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">TVL (Liquidity)</p>
                    <p className="font-semibold">{pool.tvl} ETH</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">APY</p>
                    <p className="font-semibold text-success">-- %</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Premium Rate</p>
                    <p className="font-semibold">{pool.premiumRate}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Utilization</p>
                    <p className="font-semibold">-- %</p>
                  </div>
                </div>
                {/* Utilization bar placeholder */}
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary" style={{ width: `5%` }} />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {pool.activePolicies} policies</span>
                  <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> {pool.capacity} ETH capacity</span>
                </div>
                <Button className="w-full bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20" onClick={() => setSelectedPoolId(pool.id)}>
                  <Shield className="mr-2 h-4 w-4" /> Buy Coverage
                </Button>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}

      <Dialog open={!!selectedPoolId} onOpenChange={(open) => !open && setSelectedPoolId(null)}>
        <DialogContent className="glass-strong border-border/50 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-gradient">Purchase Coverage</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <p className="text-sm text-muted-foreground">
              You are purchasing coverage for <strong>{pools.find(p => p.id === selectedPoolId)?.name || "Selected Pool"}</strong>.
            </p>
            <div>
              <label className="text-sm text-muted-foreground">Premium Amount (ETH)</label>
              <Input
                type="number"
                placeholder="0.1"
                className="mt-1 bg-muted/30"
                value={purchaseAmount}
                onChange={(e) => setPurchaseAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Est. Coverage: ${purchaseAmount ? (Number(purchaseAmount) * 2000 * 20).toLocaleString() : "0"} (Approx)
              </p>
            </div>
            <Button className="w-full bg-primary hover:bg-primary/90 glow-purple" onClick={handlePurchase} disabled={purchasing}>
              {purchasing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Shield className="mr-2 h-4 w-4" />}
              {purchasing ? "Purchasing..." : "Confirm Purchase"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Pools;
