// components/WalletConnection.tsx
"use client";

import { useState, useEffect } from "react";
import { connectWallet } from "@/lib/contract";
import type { WalletData } from "@/types";

interface WalletConnectionProps {
  onWalletConnected: (wallet: WalletData) => void;
}

export default function WalletConnection({
  onWalletConnected,
}: WalletConnectionProps) {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkIfWalletIsConnected();
  }, []);

  const checkIfWalletIsConnected = async () => {
    if (typeof window.ethereum !== "undefined") {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });
        if (accounts.length > 0) {
          const walletData = await connectWallet();
          setWallet(walletData);
          onWalletConnected(walletData);
        }
      } catch (error) {
        console.error("Error checking wallet connection:", error);
      }
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    try {
      const walletData = await connectWallet();
      setWallet(walletData);
      onWalletConnected(walletData);
    } catch (error: any) {
      console.error("Error conectando wallet:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (wallet) {
    return (
      <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg">
        <p className="font-bold">Wallet Conectada</p>
        <p className="text-sm font-mono">
          {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
        </p>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={loading}
      className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {loading ? "Conectando..." : "Conectar Wallet"}
    </button>
  );
}
