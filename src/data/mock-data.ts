import type { Pool, Claim, StakingPosition, StakingHistoryEntry, Proposal, ActivityItem, TVLDataPoint, Policy } from "@/types/deinsure";

export const mockPools: Pool[] = [];

export const mockPolicies: Policy[] = [
  { id: "pol-1", poolId: "pool-1", poolName: "Aave V3 Shield", coverageAmount: 50000, premiumPaid: 1250, startDate: "2025-12-01", endDate: "2026-06-01", status: "active" },
  { id: "pol-2", poolId: "pool-2", poolName: "USDC Depeg Guard", coverageAmount: 100000, premiumPaid: 1800, startDate: "2025-11-15", endDate: "2026-05-15", status: "active" },
  { id: "pol-3", poolId: "pool-5", poolName: "Uniswap V4 Guard", coverageAmount: 25000, premiumPaid: 700, startDate: "2025-06-01", endDate: "2025-12-01", status: "expired" },
];

export const mockClaims: Claim[] = [
  { id: "claim-1", policyId: "pol-1", poolName: "Aave V3 Shield", amount: 25000, description: "Flash loan attack caused loss of deposited funds in Aave V3 pool.", status: "under_review", filedAt: "2026-01-15", updatedAt: "2026-01-18", evidence: "tx_hash_0x123...", riskScore: 45 },
  { id: "claim-2", policyId: "pol-2", poolName: "USDC Depeg Guard", amount: 15000, description: "USDC depegged to $0.92 for 36 hours causing portfolio loss.", status: "approved", filedAt: "2025-12-20", updatedAt: "2026-01-02", riskScore: 12 },
  { id: "claim-3", policyId: "pol-3", poolName: "Uniswap V4 Guard", amount: 8000, description: "Hook exploit in custom pool caused unexpected token drain.", status: "rejected", filedAt: "2025-11-10", updatedAt: "2025-11-25", riskScore: 88 },
  { id: "claim-4", policyId: "pol-1", poolName: "Aave V3 Shield", amount: 45000, description: "Governance attack led to parameter manipulation.", status: "pending", filedAt: "2026-02-10", updatedAt: "2026-02-10" },
];

export const mockStaking: StakingPosition = {
  stakedAmount: 15000,
  rewardsEarned: 1284.5,
  apr: 14.2,
  lockPeriod: "90 days",
  stakedAt: "2025-11-20",
};

export const mockStakingHistory: StakingHistoryEntry[] = [
  { id: "sh-1", type: "stake", amount: 10000, date: "2025-11-20", txHash: "0xabc...123" },
  { id: "sh-2", type: "stake", amount: 5000, date: "2025-12-15", txHash: "0xdef...456" },
  { id: "sh-3", type: "claim_reward", amount: 450, date: "2026-01-01", txHash: "0xghi...789" },
  { id: "sh-4", type: "claim_reward", amount: 834.5, date: "2026-02-01", txHash: "0xjkl...012" },
];

export const mockProposals: Proposal[] = [
  { id: "prop-1", title: "Increase Minimum Pool Capacity to $5M", description: "Proposal to raise the minimum pool capacity threshold from $1M to $5M to ensure sufficient liquidity for claims payouts.", proposer: "0x7a23...4f8b", status: "active", votesFor: 1250000, votesAgainst: 320000, votesAbstain: 85000, totalVotes: 1655000, quorum: 2000000, startDate: "2026-02-08", endDate: "2026-02-15", category: "parameter" },
  { id: "prop-2", title: "Treasury Diversification into ETH & BTC", description: "Allocate 30% of treasury reserves into ETH and BTC to reduce stablecoin concentration risk.", proposer: "0x3b91...c2d5", status: "active", votesFor: 890000, votesAgainst: 1100000, votesAbstain: 200000, totalVotes: 2190000, quorum: 2000000, startDate: "2026-02-05", endDate: "2026-02-12", category: "treasury" },
  { id: "prop-3", title: "Upgrade Claims Processing to V2", description: "Implement automated claims verification using on-chain proof validation to reduce processing time from 7 days to 48 hours.", proposer: "0x9e45...a1b3", status: "passed", votesFor: 2800000, votesAgainst: 150000, votesAbstain: 50000, totalVotes: 3000000, quorum: 2000000, startDate: "2026-01-15", endDate: "2026-01-22", category: "upgrade" },
  { id: "prop-4", title: "Add Solana DEX Risk Category", description: "Create a new risk category specifically for Solana-based DEX protocols.", proposer: "0x5c72...d9e8", status: "rejected", votesFor: 500000, votesAgainst: 1800000, votesAbstain: 300000, totalVotes: 2600000, quorum: 2000000, startDate: "2026-01-01", endDate: "2026-01-08", category: "general" },
];

export const mockActivity: ActivityItem[] = [
  { id: "act-1", type: "coverage_bought", description: "Purchased Aave V3 Shield coverage", amount: 50000, timestamp: "2026-02-12T14:30:00" },
  { id: "act-2", type: "stake", description: "Staked 5,000 DINS tokens", amount: 5000, timestamp: "2026-02-11T09:15:00" },
  { id: "act-3", type: "claim_filed", description: "Filed claim on Aave V3 Shield", amount: 45000, timestamp: "2026-02-10T16:45:00" },
  { id: "act-4", type: "vote", description: "Voted FOR: Increase Min Pool Capacity", timestamp: "2026-02-09T11:20:00" },
  { id: "act-5", type: "pool_created", description: "Created Chainlink Oracle Protect pool", timestamp: "2026-02-08T08:00:00" },
];

export const mockTVLData: TVLDataPoint[] = [
  { date: "Aug", tvl: 28000000 },
  { date: "Sep", tvl: 35000000 },
  { date: "Oct", tvl: 42000000 },
  { date: "Nov", tvl: 51000000 },
  { date: "Dec", tvl: 58000000 },
  { date: "Jan", tvl: 64000000 },
  { date: "Feb", tvl: 69400000 },
];

export const mockWalletDefaults = {
  address: "0x7a23...4f8b",
  balance: 4.28,
  network: "Ethereum",
  tokenBalance: 15000,
};
