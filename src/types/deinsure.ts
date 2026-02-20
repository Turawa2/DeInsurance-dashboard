export interface Pool {
  id: string;
  name: string;
  riskCategory: "Smart Contract" | "Stablecoin" | "Bridge" | "Oracle" | "DeFi" | "Exchange";
  chain: string;
  tvl: number;
  capacity: number;
  utilization: number;
  apy: number;
  premium: number;
  minCoverage: number;
  maxCoverage: number;
  activePolicies: number;
  description: string;
  createdAt: string;
}

export interface Policy {
  id: string;
  poolId: string;
  poolName: string;
  coverageAmount: number;
  premiumPaid: number;
  startDate: string;
  endDate: string;
  status: "active" | "expired" | "claimed";
}

export interface Claim {
  id: string;
  policyId: string;
  poolName: string;
  amount: number;
  description: string;
  status: "pending" | "under_review" | "approved" | "rejected";
  filedAt: string;
  updatedAt: string;
  evidence?: string;
  riskScore?: number;
}

export interface StakingPosition {
  stakedAmount: number;
  rewardsEarned: number;
  apr: number;
  lockPeriod: string;
  stakedAt: string;
}

export interface StakingHistoryEntry {
  id: string;
  type: "stake" | "unstake" | "claim_reward";
  amount: number;
  date: string;
  txHash: string;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  proposer: string;
  status: "active" | "passed" | "rejected" | "pending";
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  totalVotes: number;
  quorum: number;
  startDate: string;
  endDate: string;
  category: "parameter" | "treasury" | "upgrade" | "general";
}

export interface WalletState {
  connected: boolean;
  address: string;
  balance: number;
  network: string;
  tokenBalance: number;
}

export interface ActivityItem {
  id: string;
  type: "coverage_bought" | "claim_filed" | "stake" | "vote" | "pool_created";
  description: string;
  amount?: number;
  timestamp: string;
}

export interface TVLDataPoint {
  date: string;
  tvl: number;
}
