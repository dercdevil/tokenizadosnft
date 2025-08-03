// components/MintNFT.tsx
"use client";

import { useState } from "react";
import { uploadToPinata, uploadMetadataToPinata } from "@/lib/pinata";
import { getContract } from "@/lib/contract";
import toast from "react-hot-toast";
import type { WalletData } from "@/types";

interface MintNFTProps {
  wallet: WalletData | null;
}

interface FormData {
  name: string;
  description: string;
  recipient: string;
}

export default function MintNFT({ wallet }: MintNFTProps) {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    description: "",
    recipient: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!wallet) {
      toast.error("Conecta tu wallet primero");
      return;
    }

    if (
      !file ||
      !formData.name ||
      !formData.description ||
      !formData.recipient
    ) {
      toast.error("Completa todos los campos");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Mintando NFT...");

    try {
      // 1. Subir archivo a Pinata
      toast.loading("Subiendo imagen a IPFS...", { id: toastId });
      const fileUpload = await uploadToPinata(file);
      const imageUrl = `https://gateway.pinata.cloud/ipfs/${fileUpload.IpfsHash}`;

      // 2. Crear metadatos
      const metadata = {
        name: formData.name,
        description: formData.description,
        image: imageUrl,
        attributes: [
          {
            trait_type: "Creator",
            value: wallet.address,
          },
          {
            trait_type: "Created",
            value: new Date().toISOString(),
          },
        ],
      };

      // 3. Subir metadatos a Pinata
      toast.loading("Subiendo metadatos a IPFS...", { id: toastId });
      const metadataUpload = await uploadMetadataToPinata(metadata);
      const metadataUrl = `https://gateway.pinata.cloud/ipfs/${metadataUpload.IpfsHash}`;

      // 4. Mintear NFT
      toast.loading("Mintando NFT en blockchain...", { id: toastId });
      const contract = getContract(wallet.signer);
      const tx = await contract.safeMint(formData.recipient, metadataUrl);

      toast.loading("Esperando confirmación...", { id: toastId });
      const receipt = await tx.wait();

      toast.success(`NFT mintado exitosamente!`, { id: toastId });

      // Limpiar formulario
      setFormData({ name: "", description: "", recipient: "" });
      setFile(null);
      (e.target as HTMLFormElement).reset();
    } catch (error: any) {
      console.error("Error mintando NFT:", error);
      toast.error("Error mintando NFT: " + error.message, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white shadow-lg rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Mintear NFT
      </h2>

      <form onSubmit={handleMint} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre del NFT
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="Mi Increíble NFT"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            placeholder="Descripción de tu NFT..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dirección del destinatario
          </label>
          <input
            type="text"
            name="recipient"
            value={formData.recipient}
            onChange={handleInputChange}
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-mono text-sm"
            placeholder="0x..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Imagen del NFT
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            accept="image/*"
            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            required
          />
          {file && (
            <p className="text-sm text-gray-500 mt-1">
              Archivo seleccionado: {file.name}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !wallet}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Mintando..." : "Mintear NFT"}
        </button>
      </form>
    </div>
  );
}
