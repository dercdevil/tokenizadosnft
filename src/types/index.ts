// types/index.ts
export interface WalletData {
  provider: any;
  signer: any;
  address: string;
}

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string;
  }>;
}

export interface NFT {
  tokenId: string;
  tokenURI: string;
  metadata: NFTMetadata;
}

export interface ContractInfo {
  owner: string;
  isOwner: boolean;
}

export interface PinataResponse {
  IpfsHash: string;
  PinSize: number;
  Timestamp: string;
}
