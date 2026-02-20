import { useState, useEffect, useCallback } from 'react';
import { Contract, BrowserProvider, Eip1193Provider, formatEther } from 'ethers';
import { useAppKitProvider, useAppKitAccount } from "@reown/appkit/react";
import InsurancePoolABI from '../lib/abis/InsurancePool.json';
import { INSURANCE_POOL_ADDRESS } from '../config/contracts';

export interface DashboardData {
    tvl: string;
    activePoliciesCount: number;
    stakingRewards: string;
    openClaimsCount: number;
    tvlChange: string; // Keep as string/mock for now as we don't have historical data on-chain
    loading: boolean;
}

export function useDashboardData() {
    const { walletProvider } = useAppKitProvider('eip155');
    const { isConnected, address } = useAppKitAccount();
    const [data, setData] = useState<DashboardData>({
        tvl: "0",
        activePoliciesCount: 0,
        stakingRewards: "0",
        openClaimsCount: 0,
        tvlChange: "0%",
        loading: true
    });

    const fetchData = useCallback(async () => {
        if (!isConnected || !walletProvider) {
            setData(prev => ({ ...prev, loading: false }));
            return;
        }

        try {
            const ethersProvider = new BrowserProvider(walletProvider as Eip1193Provider);
            const signer = await ethersProvider.getSigner(); // Or provider for read-only

            // Use provider for read-only calls to avoid signature prompts if not needed, 
            // but signer is fine. Actually provider is better for reading.
            const insurancePool = new Contract(INSURANCE_POOL_ADDRESS, InsurancePoolABI.abi, ethersProvider);

            // 1. Fetch TVL
            // Assuming the contract has a `totalLiquidity` function as seen in ABI
            let tvlStr = "0";
            try {
                const liquidity = await insurancePool.totalLiquidity();
                tvlStr = formatEther(liquidity);
            } catch (e) {
                console.warn("Failed to fetch TVL", e);
            }

            // 2. Fetch Active Policies for User
            // activePoliciesCount: In this simple version, we might only check the current user's policy
            // because `policies(address)` is a mapping. To get *all* active policies we'd need an event indexer.
            // valid assumption: "Active Policies" on dashboard usually means *User's* active policies.
            let userActivePolicies = 0;
            if (address) {
                try {
                    console.log("Fetching policy for address:", address);
                    const policy = await insurancePool.policies(address);
                    console.log("Raw policy data:", policy);
                    // policy struct: [insured, coverage, premium, start, end, isActive, claimPaid]
                    // isActive is index 5
                    if (policy[5] === true) {
                        userActivePolicies = 1;
                        console.log("Policy found active!");
                    } else {
                        console.log("Policy found but not active (isActive is false)");
                    }
                } catch (e) {
                    console.warn("Failed to fetch user policy", e);
                }
            } else {
                console.log("No address found, skipping policy fetch");
            }

            // 3. Staking Rewards & 4. Open Claims
            // These would require Staking contract and more complex logic. 
            // Setting to 0 for now as per "fresh state" requirement.

            setData({
                tvl: tvlStr,
                activePoliciesCount: userActivePolicies,
                stakingRewards: "0", // Placeholder until Staking contract is integrated
                openClaimsCount: 0, // Placeholder
                tvlChange: "+0.0%", // Placeholder
                loading: false
            });

        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            setData(prev => ({ ...prev, loading: false }));
        }
    }, [isConnected, walletProvider, address]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return data;
}
