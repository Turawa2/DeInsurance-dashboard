import { useState, useEffect, useCallback } from 'react';
import { BrowserProvider, Contract, JsonRpcProvider } from 'ethers';
import { useAppKitProvider, useAppKitAccount } from "@reown/appkit/react";
import PoolFactoryABI from '@/lib/abis/PoolFactory.json';
import { POOL_FACTORY_ADDRESS } from '@/config/contracts';

export interface OwnershipData {
    isOwner: boolean;
    factoryOwner: string;
    userAddress: string;
    loading: boolean;
}

export function usePoolFactoryOwner() {
    const { walletProvider } = useAppKitProvider('eip155');
    const { address, isConnected } = useAppKitAccount();

    const [ownership, setOwnership] = useState<OwnershipData>({
        isOwner: false,
        factoryOwner: '',
        userAddress: '',
        loading: true
    });

    const checkOwnership = useCallback(async () => {
        if (!isConnected || !address) {
            setOwnership(prev => ({
                ...prev,
                isOwner: false,
                userAddress: '',
                loading: false
            }));
            return;
        }

        try {
            let provider;
            if (walletProvider) {
                provider = new BrowserProvider(walletProvider as any);
            } else {
                provider = new JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/S0wKU0E5dKZcL32DFbhXG");
            }

            const factoryContract = new Contract(POOL_FACTORY_ADDRESS, PoolFactoryABI.abi, provider);
            const factoryOwner = await factoryContract.owner();

            const isOwner = factoryOwner.toLowerCase() === address.toLowerCase();

            setOwnership({
                isOwner,
                factoryOwner,
                userAddress: address,
                loading: false
            });
        } catch (error) {
            console.error("Error checking ownership:", error);
            setOwnership(prev => ({ ...prev, loading: false }));
        }
    }, [isConnected, address, walletProvider]);

    useEffect(() => {
        checkOwnership();
    }, [checkOwnership]);

    return ownership;
}
