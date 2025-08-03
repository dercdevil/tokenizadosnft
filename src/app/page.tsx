// app/page.tsx
"use client";

import { useState } from "react";
import WalletConnection from "@/components/WalletConnection";
import MintNFT from "@/components/MintNFT";
import NFTGallery from "@/components/NFTGallery";
import ContractInfo from "@/components/ContractInfo";
import TabNavigation from "@/components/TabNavigation";
import type { WalletData } from "@/types";

export default function Home() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [activeTab, setActiveTab] = useState("mint");

  const handleWalletConnected = (walletData: WalletData) => {
    setWallet(walletData);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "mint":
        return <MintNFT wallet={wallet} />;
      case "gallery":
        return <NFTGallery wallet={wallet} />;
      case "contract":
        return <ContractInfo wallet={wallet} />;
      default:
        return <MintNFT wallet={wallet} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4">
            🚀 Tokenizados NFT
          </h1>
          <p className="text-white/90 text-xl">
            Mintea y gestiona tus NFTs en la blockchain
          </p>
        </header>

        {/* Wallet Connection */}
        <div className="flex justify-center mb-8">
          <WalletConnection onWalletConnected={handleWalletConnected} />
        </div>

        {/* Navigation Tabs */}
        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Content */}
        <div className="max-w-4xl mx-auto">{renderTabContent()}</div>

        {/* Footer */}
        <footer className="text-center mt-16 text-white/60">
          <p>
            Construido con Next.js 15, TypeScript, Tailwind CSS, Ethers.js y
            Pinata
          </p>
        </footer>
      </div>
    </div>
  );
}
