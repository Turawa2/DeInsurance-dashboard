import { StatCard } from "@/components/shared/StatCard";
import { GlassCard } from "@/components/shared/GlassCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Shield, FileText, Coins, TrendingUp, ArrowRight, ShieldCheck, Plus, Zap, Activity } from "lucide-react";
// import { mockActivity, mockTVLData } from "@/data/mock-data"; 
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import { useWallet } from "@/hooks/use-wallet";
import { usePolicies } from "@/hooks/use-policies";
import { useDashboardData } from "@/hooks/use-dashboard-data";

const Dashboard = () => {
  const { wallet } = useWallet();
  const { policy, loading: policyLoading } = usePolicies();
  const { tvl, activePoliciesCount, stakingRewards, openClaimsCount, tvlChange, loading: statsLoading } = useDashboardData();
  const displayName = wallet.connected 
    ? `${wallet.address.slice(0, 7)}...${wallet.address.slice(-5)}` 
    : "0x0000...0000";

  // Placeholder for real historical data
  const currentTVLData = [
    { date: "Now", tvl: parseFloat(tvl) }
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="flex flex-col gap-2">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-3xl font-heading font-bold"
        >
          Welcome back, <span className="text-gradient">{displayName}</span>
        </motion.h1>
        <p className="text-muted-foreground">Your decentralized insurance portfolio at a glance.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Insured Value" value={`$${parseFloat(tvl).toLocaleString()}`} change={tvlChange} changePositive={parseFloat(tvlChange) >= 0} icon={Shield} glow="purple" />
        <StatCard label="Active Policies" value={activePoliciesCount.toString()} change="0 expiring soon" icon={ShieldCheck} glow="blue" />
        <StatCard label="Staking Rewards" value={`${stakingRewards} DINS`} change="0.0% APR" changePositive icon={Coins} glow="green" />
        <StatCard label="Open Claims" value={openClaimsCount.toString()} change="0 under review" icon={FileText} />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button asChild className="bg-primary hover:bg-primary/90 glow-purple">
          <Link to="/pools"><Shield className="mr-2 h-4 w-4" /> Buy Coverage</Link>
        </Button>
        <Button asChild variant="outline" className="border-secondary/30 text-secondary hover:bg-secondary/10">
          <Link to="/staking"><Coins className="mr-2 h-4 w-4" /> Stake Tokens</Link>
        </Button>
        <Button asChild variant="outline" className="border-accent/30 text-accent hover:bg-accent/10">
          <Link to="/pools"><Plus className="mr-2 h-4 w-4" /> Create Pool</Link>
        </Button>
      </div>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TVL Chart */}
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-heading font-semibold">Total Value Locked</h2>
              <p className="text-2xl font-heading font-bold text-gradient">${parseFloat(tvl).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-1 text-success text-sm font-medium">
              <TrendingUp className="h-4 w-4" /> {tvlChange}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            {parseFloat(tvl) > 0 ? (
              <AreaChart data={currentTVLData}>
                <defs>
                  <linearGradient id="tvlGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(265, 90%, 65%)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="hsl(265, 90%, 65%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="hsl(220, 15%, 55%)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(220, 15%, 55%)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1e6).toFixed(0)}M`} />
                <Tooltip contentStyle={{ background: "hsl(230, 25%, 11%)", border: "1px solid hsl(230, 20%, 18%)", borderRadius: "8px", color: "hsl(220, 20%, 95%)" }} formatter={(v: number) => [`$${(v / 1e6).toFixed(1)}M`, "TVL"]} />
                <Area type="monotone" dataKey="tvl" stroke="hsl(265, 90%, 65%)" strokeWidth={2} fill="url(#tvlGradient)" />
              </AreaChart>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <p>No historical data available</p>
              </div>
            )}
          </ResponsiveContainer>
        </GlassCard>

        {/* Recent Activity */}
        <GlassCard>
          <h2 className="text-lg font-heading font-semibold mb-4">Recent Activity</h2>
          <div className="space-y-4">
            <div className="flex h-40 items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Activity className="mx-auto h-8 w-8 opacity-20 mb-2" />
                <p>No recent activity</p>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Active Policies */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-semibold">Your Policies</h2>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link to="/pools">View All <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 text-muted-foreground">
                <th className="text-left py-2 font-medium">Pool</th>
                <th className="text-left py-2 font-medium">Coverage</th>
                <th className="text-left py-2 font-medium">Premium</th>
                <th className="text-left py-2 font-medium">Expires</th>
                <th className="text-left py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {policy ? (
                <tr className="border-b border-border/30">
                  <td className="py-3 font-medium">{policy.poolName || "Flight Insurance"}</td>
                  <td className="py-3">${parseFloat(policy.coverageAmount).toLocaleString()}</td>
                  <td className="py-3">${parseFloat(policy.premiumPaid).toLocaleString()}</td>
                  <td className="py-3 text-muted-foreground">{new Date(policy.endTime * 1000).toLocaleDateString()}</td>
                  <td className="py-3"><StatusBadge status={policy.isActive ? "active" : "expired"} /></td>
                </tr>
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    No active policies found. <Link to="/pools" className="text-primary hover:underline">Buy coverage</Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

export default Dashboard;
