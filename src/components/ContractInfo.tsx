// components/ContractInfo.tsx
"use client";

import { useState, useEffect } from "react";
import { getContract, CONTRACT_ADDRESS } from "@/lib/contract";
import type { WalletData, ContractInfo as ContractInfoType } from "@/types";

interface ContractInfoProps {
  wallet: WalletData | null;
}

export default function ContractInfo({ wallet }: ContractInfoProps) {
  const [contractInfo, setContractInfo] = useState<ContractInfoType>({
    owner: "",
    isOwner: false,
  });
  const [newBaseURI, setNewBaseURI] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (wallet) {
      loadContractInfo();
    }
  }, [wallet]);

  const loadContractInfo = async () => {
    if (!wallet) return;

    try {
      const contract = getContract(wallet.provider);
      const owner = await contract.owner();
      const isOwner = owner.toLowerCase() === wallet.address.toLowerCase();

      setContractInfo({
        owner,
        isOwner,
      });
    } catch (error) {
      console.error("Error cargando info del contrato:", error);
    }
  };

  const handleSetBaseURI = async () => {
    if (!newBaseURI.trim() || !wallet) return;

    setLoading(true);
    try {
      const contract = getContract(wallet.signer);
      const tx = await contract.setBaseURI(newBaseURI);
      await tx.wait();
      alert("Base URI actualizada exitosamente");
      setNewBaseURI("");
    } catch (error: any) {
      console.error("Error actualizando Base URI:", error);
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-lg p-6 shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-gray-800">
        Información del Contrato
      </h2>

      <div className="space-y-4">
        <div>
          <span className="font-semibold text-gray-700">
            Dirección del contrato:
          </span>
          <div className="text-sm font-mono bg-gray-100 p-3 rounded-lg mt-1 break-all">
            {CONTRACT_ADDRESS}
          </div>
        </div>

        <div>
          <span className="font-semibold text-gray-700">
            Owner del contrato:
          </span>
          <div className="text-sm font-mono bg-gray-100 p-3 rounded-lg mt-1 break-all">
            {contractInfo.owner || "Cargando..."}
          </div>
        </div>

        {wallet && (
          <div>
            <span className="font-semibold text-gray-700">Tu dirección:</span>
            <div className="text-sm font-mono bg-gray-100 p-3 rounded-lg mt-1 break-all">
              {wallet.address}
            </div>
          </div>
        )}

        {contractInfo.isOwner && (
          <div className="border-t pt-4 mt-6">
            <h3 className="font-semibold text-green-600 mb-3 flex items-center">
              <span className="mr-2">👑</span>
              Panel de Administrador
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Actualizar Base URI
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newBaseURI}
                    onChange={(e) => setNewBaseURI(e.target.value)}
                    placeholder="https://copper-tiny-flamingo-803.mypinata.cloud/ipfs/"
                    className="flex-1 p-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <button
                    onClick={handleSetBaseURI}
                    disabled={loading || !newBaseURI.trim()}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? "Actualizando..." : "Actualizar"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {!contractInfo.isOwner && wallet && contractInfo.owner && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-700">
              <span className="font-semibold">Nota:</span> No eres el owner del
              contrato. Solo el owner puede mintear NFTs y modificar
              configuraciones.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
