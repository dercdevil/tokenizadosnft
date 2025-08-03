// components/NFTGallery.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { getContract } from "@/lib/contract";
import toast from "react-hot-toast";
import type { WalletData, NFT } from "@/types";

interface NFTGalleryProps {
  wallet: WalletData | null;
}

export default function NFTGallery({ wallet }: NFTGalleryProps) {
  const [nfts, setNfts] = useState<NFT[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState("");

  useEffect(() => {
    if (wallet) {
      loadUserNFTs();
    }
  }, [wallet]);

  const loadUserNFTs = async () => {
    if (!wallet) return;

    setLoading(true);
    setLoadingProgress("Verificando balance de NFTs...");

    try {
      const contract = getContract(wallet.provider);

      // Primero verificar el balance del usuario
      const balance = await contract.balanceOf(wallet.address);
      const balanceNumber = parseInt(balance.toString());

      setLoadingProgress(`Balance encontrado: ${balanceNumber} NFTs`);

      if (balanceNumber === 0) {
        setNfts([]);
        setLoadingProgress("");
        toast("No tienes NFTs en esta colección", { icon: "ℹ️" });
        return;
      }

      const userNFTs: NFT[] = [];
      let foundNFTs = 0;
      const maxTokenId = 10000; // Límite razonable para evitar loops infinitos

      setLoadingProgress("Buscando tus NFTs...");

      // Iterar secuencialmente por token IDs hasta encontrar todos los NFTs del usuario
      for (
        let tokenId = 0;
        tokenId <= maxTokenId && foundNFTs < balanceNumber;
        tokenId++
      ) {
        try {
          setLoadingProgress(
            `Verificando token ${tokenId}... (${foundNFTs}/${balanceNumber} encontrados)`
          );

          // Verificar si el usuario es owner de este token
          const owner = await contract.ownerOf(tokenId);

          if (owner.toLowerCase() === wallet.address.toLowerCase()) {
            foundNFTs++;

            setLoadingProgress(
              `Cargando metadatos del token ${tokenId}... (${foundNFTs}/${balanceNumber})`
            );

            // Obtener URI del token
            const tokenURI = await contract.tokenURI(tokenId);

            // Cargar metadatos
            const metadata = await loadTokenMetadata(tokenURI, tokenId);

            userNFTs.push({
              tokenId: tokenId.toString(),
              tokenURI,
              metadata,
            });

            // Pequeña pausa para no sobrecargar el RPC
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
        } catch (error: any) {
          // Token no existe, fue quemado, o error de red - continuar
          if (
            error.reason === "ERC721: invalid token ID" ||
            error.code === "CALL_EXCEPTION"
          ) {
            // Token no existe, continuar
            continue;
          } else {
            // Otros errores, hacer una pausa más larga
            await new Promise((resolve) => setTimeout(resolve, 200));
          }
        }
      }

      // Ordenar por tokenId descendente (más nuevos primero)
      userNFTs.sort((a, b) => parseInt(b.tokenId) - parseInt(a.tokenId));

      setNfts(userNFTs);
      setLoadingProgress("");

      if (userNFTs.length > 0) {
        toast.success(
          `${userNFTs.length} NFT${userNFTs.length > 1 ? "s" : ""} cargado${
            userNFTs.length > 1 ? "s" : ""
          } correctamente`
        );
      } else {
        toast(
          "No se encontraron NFTs (puede que estén en token IDs más altos)",
          { icon: "⚠️" }
        );
      }
    } catch (error: any) {
      console.error("Error cargando NFTs:", error);
      toast.error(
        "Error cargando NFTs: " + (error.message || "Error desconocido")
      );
      setLoadingProgress("");
    } finally {
      setLoading(false);
    }
  };

  const loadTokenMetadata = async (tokenURI: string, tokenId: number) => {
    let metadata = {
      name: `Token #${tokenId}`,
      description: "Metadatos no disponibles",
      image: "",
      attributes: [],
    };

    try {
      // Limpiar la URI removiendo comillas extra y espacios
      let cleanURI = tokenURI.trim();
      if (cleanURI.startsWith('""')) {
        cleanURI = cleanURI.substring(2);
      }
      if (cleanURI.startsWith('"') && cleanURI.endsWith('"')) {
        cleanURI = cleanURI.slice(1, -1);
      }

      console.log(`Token ${tokenId} URI original:`, tokenURI);
      console.log(`Token ${tokenId} URI limpia:`, cleanURI);

      // Verificar si la URI es válida
      if (
        !cleanURI ||
        cleanURI.includes("ejemplo.com") ||
        !cleanURI.startsWith("http")
      ) {
        console.warn(`Token ${tokenId} tiene URI inválida: ${cleanURI}`);
        return {
          ...metadata,
          description:
            "URI de metadatos inválida - Actualiza la baseURI del contrato",
        };
      }

      const response = await fetch(cleanURI, {
        headers: {
          Accept: "application/json",
        },
        // Removido Cache-Control para evitar CORS
      });

      if (response.ok) {
        const jsonData = await response.json();
        metadata = {
          name: jsonData.name || `Token #${tokenId}`,
          description: jsonData.description || "Sin descripción",
          image: jsonData.image || "",
          attributes: jsonData.attributes || [],
        };
      } else {
        console.warn(`Error HTTP ${response.status} para token ${tokenId}`);
        metadata.description = `Error HTTP ${response.status}`;
      }
    } catch (error: any) {
      console.error(`Error cargando metadatos para token ${tokenId}:`, error);
      metadata.description = "Error cargando metadatos";
    }

    return metadata;
  };

  if (!wallet) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p className="text-lg">Conecta tu wallet para ver tus NFTs</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        <p className="mt-2 text-white">Cargando NFTs...</p>
        {loadingProgress && (
          <p className="mt-1 text-sm text-white/70">{loadingProgress}</p>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Mis NFTs</h2>
        <button
          onClick={loadUserNFTs}
          className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
        >
          🔄 Actualizar
        </button>
      </div>

      {nfts.length === 0 ? (
        <div className="text-center text-white/80 py-8">
          <p className="text-lg mb-4">No tienes NFTs aún</p>
          <p className="text-sm">
            Mintea tu primer NFT usando la pestaña de Minteo
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {nfts.map((nft) => (
            <div
              key={nft.tokenId}
              className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            >
              {nft.metadata.image && (
                <div className="relative h-48 w-full">
                  <Image
                    src={nft.metadata.image}
                    alt={nft.metadata.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    onError={(e) => {
                      // Fallback si la imagen no carga
                      const target = e.target as HTMLImageElement;
                      target.style.display = "none";
                    }}
                  />
                </div>
              )}
              {!nft.metadata.image && (
                <div className="h-48 w-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400 text-4xl">🖼️</span>
                </div>
              )}
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2 text-gray-800">
                  {nft.metadata.name}
                </h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                  {nft.metadata.description}
                </p>
                <p className="text-xs text-gray-500 font-mono">
                  Token ID: {nft.tokenId}
                </p>

                {nft.metadata.attributes &&
                  nft.metadata.attributes.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-semibold text-gray-700 mb-2">
                        Atributos:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {nft.metadata.attributes.map((attr, index) => (
                          <span
                            key={index}
                            className="bg-gray-100 text-xs px-2 py-1 rounded-full"
                          >
                            {attr.trait_type}: {attr.value}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
