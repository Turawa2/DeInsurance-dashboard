import { useAppKit, useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { BrowserProvider, Eip1193Provider, ethers } from "ethers";
import { useState, useEffect } from "react";
import type { WalletState } from "@/types/deinsure";

export function useWallet() {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider('eip155');

  const [wallet, setWallet] = useState<WalletState>({
    connected: false,
    address: "",
    balance: 0,
    network: "",
    tokenBalance: 0,
  });

  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const fetchBalance = async () => {
      if (isConnected && walletProvider && address) {
        try {
          const ethersProvider = new BrowserProvider(walletProvider as Eip1193Provider);
          const balance = await ethersProvider.getBalance(address);
          const network = await ethersProvider.getNetwork();

          setWallet({
            connected: true,
            address: address,
            balance: parseFloat(ethers.formatEther(balance)),
            network: network.name,
            tokenBalance: 0, // TODO: Fetch DEINSURE token balance
          });
        } catch (error) {
          console.error("Error fetching balance:", error);
        }
      } else {
        setWallet(prev => ({ ...prev, connected: false, address: "" }));
      }
    };

    fetchBalance();
  }, [isConnected, walletProvider, address]);

  const connect = async () => {
    setIsConnecting(true);
    try {
      await open();
    } catch (err) {
      console.error(err);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = async () => {
    await open({ view: 'Account' });
  };

  return { wallet, isConnecting, connect, disconnect };
}
