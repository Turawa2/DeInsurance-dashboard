import { useState, useEffect, useCallback } from 'react';
import { Contract, BrowserProvider, Eip1193Provider, formatEther, parseEther } from 'ethers';
import { useAppKitProvider, useAppKitAccount } from "@reown/appkit/react";
import StakingPoolABI from '@/lib/abis/StakingPool.json';
import DeInsureTokenABI from '@/lib/abis/DeInsureToken.json';
import { STAKING_POOL_ADDRESS, DEINSURE_TOKEN_ADDRESS } from '@/config/contracts';

export interface StakingData {
    stakedAmount: string;
    rewardDebt: string;
    stakedTimestamp: string;
    totalStaked: string;
    accumulatedRewardsPerShare: string;
    pendingRewards: string;
    userTokenBalance: string;
    loading: boolean;
}

export function useStaking() {
    const { walletProvider } = useAppKitProvider('eip155');
    const { address, isConnected } = useAppKitAccount();

    const [stakingData, setStakingData] = useState<StakingData>({
        stakedAmount: "0",
        rewardDebt: "0",
        stakedTimestamp: "0",
        totalStaked: "0",
        accumulatedRewardsPerShare: "0",
        pendingRewards: "0",
        userTokenBalance: "0",
        loading: true
    });

    const fetchStakingData = useCallback(async () => {
        if (!isConnected || !address || !walletProvider) {
            setStakingData(prev => ({ ...prev, loading: false }));
            return;
        }

        try {
            const ethersProvider = new BrowserProvider(walletProvider as Eip1193Provider);

            // Get staking pool data
            const stakingPool = new Contract(STAKING_POOL_ADDRESS, StakingPoolABI.abi, ethersProvider);
            const tokenContract = new Contract(DEINSURE_TOKEN_ADDRESS, DeInsureTokenABI.abi, ethersProvider);

            // Fetch user stake info
            const userStake = await stakingPool.stakes(address);
            const totalStaked = await stakingPool.totalStaked();
            const accumulatedRewardsPerShare = await stakingPool.accumulatedRewardsPerShare();
            
            // Calculate pending rewards: (userStake.amount * accumulatedRewardsPerShare / 1e12) - userStake.rewardDebt
            const pending = userStake.amount > 0n 
                ? (userStake.amount * accumulatedRewardsPerShare / BigInt(1e12)) - userStake.rewardDebt
                : 0n;

            // Get user token balance
            const tokenBalance = await tokenContract.balanceOf(address);

            setStakingData({
                stakedAmount: formatEther(userStake.amount),
                rewardDebt: formatEther(userStake.rewardDebt),
                stakedTimestamp: userStake.timestamp.toString(),
                totalStaked: formatEther(totalStaked),
                accumulatedRewardsPerShare: formatEther(accumulatedRewardsPerShare),
                pendingRewards: formatEther(pending),
                userTokenBalance: formatEther(tokenBalance),
                loading: false
            });
        } catch (error) {
            console.error("Error fetching staking data:", error);
            setStakingData(prev => ({ ...prev, loading: false }));
        }
    }, [isConnected, address, walletProvider]);

    useEffect(() => {
        fetchStakingData();
    }, [fetchStakingData]);

    const stake = async (amount: string) => {
        if (!walletProvider || !address) {
            throw new Error("Wallet not connected");
        }

        try {
            const ethersProvider = new BrowserProvider(walletProvider as Eip1193Provider);
            const signer = await ethersProvider.getSigner();

            // First approve token transfer
            const tokenContract = new Contract(DEINSURE_TOKEN_ADDRESS, DeInsureTokenABI.abi, signer);
            const approveTx = await tokenContract.approve(STAKING_POOL_ADDRESS, parseEther(amount));
            await approveTx.wait();

            // Then stake
            const stakingPool = new Contract(STAKING_POOL_ADDRESS, StakingPoolABI.abi, signer);
            const stakeTx = await stakingPool.stake(parseEther(amount));
            await stakeTx.wait();

            // Refresh data
            await fetchStakingData();
            return stakeTx.hash;
        } catch (error) {
            throw error;
        }
    };

    const withdraw = async (amount: string) => {
        if (!walletProvider || !address) {
            throw new Error("Wallet not connected");
        }

        try {
            const ethersProvider = new BrowserProvider(walletProvider as Eip1193Provider);
            const signer = await ethersProvider.getSigner();

            const stakingPool = new Contract(STAKING_POOL_ADDRESS, StakingPoolABI.abi, signer);
            const withdrawTx = await stakingPool.withdraw(parseEther(amount));
            await withdrawTx.wait();

            // Refresh data
            await fetchStakingData();
            return withdrawTx.hash;
        } catch (error) {
            throw error;
        }
    };

    return { ...stakingData, stake, withdraw, refetch: fetchStakingData };
}
