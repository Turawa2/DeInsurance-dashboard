import { useState, useEffect, useCallback } from 'react';
import { Contract, BrowserProvider, Eip1193Provider, formatEther } from 'ethers';
import { useAppKitProvider, useAppKitAccount } from "@reown/appkit/react";
import InsurancePoolABI from '../lib/abis/InsurancePool.json';

import { INSURANCE_POOL_ADDRESS } from '../config/contracts';

export interface PolicyData {
    insured: string;
    coverageAmount: string;
    premiumPaid: string;
    startTime: number;
    endTime: number;
    isActive: boolean;
    claimPaid: boolean;
    poolName?: string; // Additional metadata if needed
}

export function usePolicies() {
    const { walletProvider } = useAppKitProvider('eip155');
    const { address, isConnected } = useAppKitAccount();
    const [policy, setPolicy] = useState<PolicyData | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchPolicy = useCallback(async () => {
        if (!isConnected || !walletProvider || !address) return;

        setLoading(true);
        try {
            const ethersProvider = new BrowserProvider(walletProvider as Eip1193Provider);
            const signer = await ethersProvider.getSigner();
            const insurancePool = new Contract(INSURANCE_POOL_ADDRESS, InsurancePoolABI.abi, signer);

            const policyDataRaw = await insurancePool.policies(address);

            // policyDataRaw is an array-like struct from ethers: 
            // [insured, coverageAmount, premiumPaid, startTime, endTime, isActive, claimPaid]
            // We need to check if the address is valid (not 0x0) to determine if policy exists
            if (policyDataRaw[0] === "0x0000000000000000000000000000000000000000") {
                setPolicy(null);
            } else {
                setPolicy({
                    insured: policyDataRaw[0],
                    coverageAmount: formatEther(policyDataRaw[1]), // Assuming ETH 18 decimals
                    premiumPaid: formatEther(policyDataRaw[2]),
                    startTime: Number(policyDataRaw[3]),
                    endTime: Number(policyDataRaw[4]),
                    isActive: policyDataRaw[5],
                    claimPaid: policyDataRaw[6],
                    poolName: "Flight Insurance (Sepolia)" // Hardcoded for now as it's not in the struct but in contract var
                });
            }
        } catch (error) {
            console.error("Error fetching policy:", error);
            setPolicy(null);
        } finally {
            setLoading(false);
        }
    }, [isConnected, walletProvider, address]);

    useEffect(() => {
        fetchPolicy();
    }, [fetchPolicy]);

    return {
        policy,
        loading,
        refetch: fetchPolicy
    };
}
