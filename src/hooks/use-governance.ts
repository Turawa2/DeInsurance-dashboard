import { useEffect, useState } from "react";
import { BrowserProvider, Contract } from "ethers";
import { GOVERNOR_ADDRESS } from "@/config/contracts";

// Minimal ABI containing only ProposalCreated event (OpenZeppelin Governor style)
const GovernorABI = [
  "event ProposalCreated(uint256 id, address proposer, address[] targets, uint256[] values, string[] signatures, bytes[] calldatas, uint256 startBlock, uint256 endBlock, string description)",
  "event VoteCast(address indexed voter, uint256 proposalId, uint8 support, uint256 weight, string reason)"
];

export type Proposal = {
  id: string;
  proposer: string;
  description: string;
  startBlock: number;
  endBlock: number;
};

export function useGovernance() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(false);
  const [configured, setConfigured] = useState(Boolean(GOVERNOR_ADDRESS));

  useEffect(() => {
    if (!GOVERNOR_ADDRESS) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const provider = new BrowserProvider((window as any).ethereum || (window as any).web3?.currentProvider || (window as any).provider || undefined as any);
        const contract = new Contract(GOVERNOR_ADDRESS, GovernorABI, provider as any);

        // Query past ProposalCreated events from block 0 to latest (cheap on testnets)
        const latest = await provider.getBlockNumber();
        const filter = contract.filters.ProposalCreated();
        const events = await contract.queryFilter(filter, 0, latest);

        const parsed: Proposal[] = events.map((e: any) => ({
          id: e.args.id.toString(),
          proposer: e.args.proposer,
          description: e.args.description,
          startBlock: e.args.startBlock.toNumber(),
          endBlock: e.args.endBlock.toNumber(),
        }));

        if (!mounted) return;
        setProposals(parsed.reverse());
      } catch (err) {
        console.error("useGovernance error", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => { mounted = false; };
  }, []);

  return { proposals, loading, configured };
}

export default useGovernance;
