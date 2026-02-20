import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, Contract, formatEther, JsonRpcProvider } from 'ethers';
import { useAppKitProvider } from "@reown/appkit/react";
import PoolFactoryABI from '@/lib/abis/PoolFactory.json';
import InsurancePoolABI from '@/lib/abis/InsurancePool.json';
import { POOL_FACTORY_ADDRESS } from '@/config/contracts';

export interface PoolData {
    id: string;
    name: string;
    address: string;
    tvl: string;
    premiumRate: string;
    capacity: string; // Derived from TVL for now
    activePolicies: number; // Placeholder or fetched if possible
}

export function usePools() {
    const { walletProvider } = useAppKitProvider('eip155');
    const [pools, setPools] = useState<PoolData[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPools = useCallback(async () => {
        try {
            // Use a read-only provider if wallet not connected, or wallet provider if available
            // For simplicity/reliability, we can try to use a public RPC for reading if wallet isn't ready,
            // but wrapping the wallet provider is standard for dApps. 
            // If walletProvider is null (not connected), we can't easily read without a fallback RPC URL.
            // For this demo, we'll rely on the user being connected or just return empty if not, 
            // OR better: use a hardcoded RPC for read-only data.

            let provider;
            if (walletProvider) {
                provider = new BrowserProvider(walletProvider as any);
            } else {
                // Fallback to Sepolia RPC for read-only experience even when disconnected
                provider = new JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/S0wKU0E5dKZcL32DFbhXG");
            }

            const factoryContract = new Contract(POOL_FACTORY_ADDRESS, PoolFactoryABI.abi, provider);

            const addresses: string[] = await factoryContract.getDeployedPools();
            console.log("Fetched pool addresses:", addresses);

            if (addresses.length === 0) {
                setPools([]);
                setLoading(false);
                return;
            }

            const poolDataPromises = addresses.map(async (addr) => {
                const poolContract = new Contract(addr, InsurancePoolABI.abi, provider);
                const name = await poolContract.poolName();
                const liquidity = await poolContract.totalLiquidity();
                const rate = await poolContract.premiumRate(); // Basis points

                // Convert rate to percentage: 500 bps = 5%
                const premiumPercent = (Number(rate) / 100).toString();

                return {
                    id: addr, // Use address as ID
                    address: addr,
                    name: name,
                    tvl: formatEther(liquidity),
                    premiumRate: premiumPercent,
                    capacity: formatEther(liquidity), // Capacity is essentially the TVL
                    activePolicies: 0 // We can't easily get this without an event indexer or counting policyHolders array if public
                };
            });

            const results = await Promise.all(poolDataPromises);
            setPools(results);
        } catch (error) {
            console.error("Error fetching pools:", error);
        } finally {
            setLoading(false);
        }
    }, [walletProvider]);

    useEffect(() => {
        fetchPools();
    }, [fetchPools]);

    return { pools, loading, refetch: fetchPools };
}
