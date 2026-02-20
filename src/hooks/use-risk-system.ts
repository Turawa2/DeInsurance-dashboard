import { useState, useCallback } from 'react';
import { ElementType } from 'react';
import { Contract, BrowserProvider, Eip1193Provider, ethers } from 'ethers';
import { useAppKitProvider, useAppKitAccount } from "@reown/appkit/react";
import RiskOracleManagerABI from '../lib/abis/RiskOracleManager.json';
import InsurancePoolABI from '../lib/abis/InsurancePool.json';

import { RISK_ORACLE_MANAGER_ADDRESS, INSURANCE_POOL_ADDRESS } from '../config/contracts';

export function useRiskSystem() {
    const { walletProvider } = useAppKitProvider('eip155');
    const { address, isConnected } = useAppKitAccount();
    const [loading, setLoading] = useState(false);

    const requestRiskAnalysis = useCallback(async (policyId: string) => {
        if (!isConnected || !walletProvider) {
            console.error("Wallet not connected");
            return;
        }

        setLoading(true);
        try {
            const ethersProvider = new BrowserProvider(walletProvider as Eip1193Provider);
            const signer = await ethersProvider.getSigner();

            // Using InsurancePool to trigger risk check which calls OracleManager
            const insurancePool = new Contract(INSURANCE_POOL_ADDRESS, InsurancePoolABI.abi, signer);

            // Assuming policyId implies getting the policy holder or specific policy data
            // For now, we might need a mapping or just pass the address if policyId is not directly used
            // checking the ABI, requestPolicyRiskCheck takes _policyHolder address

            // This is a placeholder logic, adjusting to actual contract function signature
            const tx = await insurancePool.requestPolicyRiskCheck(address);
            await tx.wait();

            console.log("Risk analysis requested", tx);
            return tx;
        } catch (error) {
            console.error("Error requesting risk analysis:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    }, [isConnected, walletProvider, address]);

    const getRiskScore = useCallback(async (requestId: string) => {
        if (!walletProvider) return null;
        // Implementation to fetch event or state if needed
        return null;
    }, [walletProvider]);

    return {
        requestRiskAnalysis,
        getRiskScore,
        loading
    };
}
