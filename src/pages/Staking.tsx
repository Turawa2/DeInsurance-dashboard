import { useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { StatCard } from "@/components/shared/StatCard";
import { TokenInput } from "@/components/shared/TokenInput";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Coins, TrendingUp, Lock, Gift, ArrowUpRight, ArrowDownRight, Star, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useStaking } from "@/hooks/use-staking";
import { useAppKitAccount } from "@reown/appkit/react";

const Staking = () => {
  const [stakeAmount, setStakeAmount] = useState("");
  const [unstakeAmount, setUnstakeAmount] = useState("");
  const [staking, setStaking] = useState(false);
  const [unstaking, setUnstaking] = useState(false);

  const { isConnected } = useAppKitAccount();
  const { 
    stakedAmount, 
    pendingRewards, 
    userTokenBalance, 
    loading,
    stake,
    withdraw,
    refetch
  } = useStaking();

  const handleStake = async () => {
    if (!stakeAmount || isNaN(Number(stakeAmount))) {
      return toast.error("Invalid amount");
    }

    setStaking(true);
    try {
      const txHash = await stake(stakeAmount);
      toast.success(`Staked ${stakeAmount} DINS! TX: ${txHash?.slice(0, 10)}...`);
      setStakeAmount("");
      await refetch();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Staking failed");
    } finally {
      setStaking(false);
    }
  };

  const handleUnstake = async () => {
    if (!unstakeAmount || isNaN(Number(unstakeAmount))) {
      return toast.error("Invalid amount");
    }

    setUnstaking(true);
    try {
      const txHash = await withdraw(unstakeAmount);
      toast.success(`Unstaked ${unstakeAmount} DINS! TX: ${txHash?.slice(0, 10)}...`);
      setUnstakeAmount("");
      await refetch();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Unstaking failed");
    } finally {
      setUnstaking(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold">Token <span className="text-gradient-accent">Staking</span></h1>
        <p className="text-muted-foreground">Stake DINS tokens to earn yield and participate in governance.</p>
      </div>

      {!isConnected && (
        <Alert className="bg-blue-950/30 border-blue-700/50">
          <AlertCircle className="h-4 w-4 text-blue-500" />
          <AlertDescription className="text-blue-100 ml-2">
            Connect your wallet to view and manage your staking position.
          </AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              label="Your Staked" 
              value={`${parseFloat(stakedAmount).toLocaleString()} DINS`} 
              icon={Lock} 
              glow="purple" 
            />
            <StatCard 
              label="Claimable Rewards" 
              value={`${parseFloat(pendingRewards).toLocaleString()} DINS`} 
              change="Ready to claim" 
              changePositive 
              icon={Gift} 
              glow="green" 
            />
            <StatCard 
              label="Available Balance" 
              value={`${parseFloat(userTokenBalance).toLocaleString()} DINS`} 
              icon={Coins} 
              glow="blue" 
            />
            <StatCard 
              label="Status" 
              value={parseFloat(stakedAmount) > 0 ? "Active" : "Inactive"} 
              change={parseFloat(stakedAmount) > 0 ? "Earning rewards" : "No active stake"}
              changePositive={parseFloat(stakedAmount) > 0}
              icon={TrendingUp} 
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Stake/Unstake */}
            <GlassCard gradient>
              <Tabs defaultValue="stake">
                <TabsList className="w-full bg-muted/30">
                  <TabsTrigger value="stake" className="flex-1">Stake</TabsTrigger>
                  <TabsTrigger value="unstake" className="flex-1">Unstake</TabsTrigger>
                </TabsList>
                <TabsContent value="stake" className="space-y-4 pt-4">
                  <TokenInput 
                    value={stakeAmount} 
                    onChange={setStakeAmount} 
                    maxAmount={parseFloat(userTokenBalance)} 
                    label="Amount to Stake" 
                  />
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Available Balance</span>
                    <span className="text-success font-semibold">{parseFloat(userTokenBalance).toLocaleString()} DINS</span>
                  </div>
                  <Button 
                    className="w-full bg-primary hover:bg-primary/90 glow-purple" 
                    onClick={handleStake}
                    disabled={!isConnected || staking || !stakeAmount}
                  >
                    {staking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Coins className="mr-2 h-4 w-4" />}
                    {staking ? "Staking..." : "Stake DINS"}
                  </Button>
                </TabsContent>
                <TabsContent value="unstake" className="space-y-4 pt-4">
                  <TokenInput 
                    value={unstakeAmount} 
                    onChange={setUnstakeAmount} 
                    maxAmount={parseFloat(stakedAmount)} 
                    label="Amount to Unstake" 
                  />
                  <p className="text-xs text-warning">⚠ Unstaking has a 7-day cooldown period</p>
                  <Button 
                    variant="outline" 
                    className="w-full border-destructive/30 text-destructive hover:bg-destructive/10" 
                    onClick={handleUnstake}
                    disabled={!isConnected || unstaking || !unstakeAmount || parseFloat(stakedAmount) === 0}
                  >
                    {unstaking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {unstaking ? "Unstaking..." : "Unstake DINS"}
                  </Button>
                </TabsContent>
              </Tabs>
            </GlassCard>

            {/* Rewards */}
            <GlassCard glow="green">
              <h2 className="text-lg font-heading font-semibold mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-success" /> Rewards
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-success/5 border border-success/20">
                  <div>
                    <p className="text-sm text-muted-foreground">Claimable Rewards</p>
                    <p className="text-2xl font-heading font-bold text-success">{parseFloat(pendingRewards).toLocaleString()} DINS</p>
                  </div>
                  <Button 
                    className="bg-success hover:bg-success/90 text-success-foreground"
                    disabled={!isConnected || parseFloat(pendingRewards) === 0}
                  >
                    <Gift className="mr-2 h-4 w-4" /> Claim
                  </Button>
                </div>
                <div className="text-sm text-muted-foreground space-y-2 p-4 rounded-lg bg-muted/20">
                  <p className="font-semibold text-foreground mb-3">How Staking Rewards Work:</p>
                  <ul className="space-y-2 list-disc list-inside">
                    <li>Rewards come from insurance premiums collected</li>
                    <li>Shared proportionally among all stakers</li>
                    <li>Earn continuously as long as you have DINS staked</li>
                    <li>Claim anytime - no lock period on rewards</li>
                  </ul>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Info Card */}
          <GlassCard>
            <h2 className="text-lg font-heading font-semibold mb-4">About Staking in DeInsure</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                <strong>Staking DINS tokens</strong> is how you participate in the DeInsure ecosystem as a liquidity provider and governance participant. When you stake your DINS tokens:
              </p>
              <div className="space-y-3 pl-4 border-l border-accent/50">
                <div>
                  <p className="font-semibold text-foreground">💰 Earn Rewards</p>
                  <p className="text-sm">Receive a share of insurance premiums paid by policy holders. The more you stake, the larger your share of rewards.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">🗳️ Governance Voting</p>
                  <p className="text-sm">Your staked DINS gives you voting power in protocol decisions - parameter changes, fee adjustments, and new pool approvals.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">📈 Risk Sharing</p>
                  <p className="text-sm">Stakers collectively backstop the insurance pools. In the event of large claims, rewards may be reduced to cover payouts.</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">🔄 Flexible Unstaking</p>
                  <p className="text-sm">Withdraw your stake anytime with a 7-day cooldown period. Your claimable rewards can be withdrawn immediately.</p>
                </div>
              </div>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
};

export default Staking;
