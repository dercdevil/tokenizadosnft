// lib/pinata.ts
import axios from 'axios';
import type { PinataResponse, NFTMetadata } from '@/types';

const PINATA_JWT = process.env.NEXT_PUBLIC_PINATA_JWT!;

export const uploadToPinata = async (file: File): Promise<PinataResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const metadata = JSON.stringify({
    name: file.name,
  });
  formData.append('pinataMetadata', metadata);

  const options = JSON.stringify({
    cidVersion: 0,
  });
  formData.append('pinataOptions', options);

  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          'Content-Type': `multipart/form-data`,
          'Authorization': `Bearer ${PINATA_JWT}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error subiendo archivo a Pinata:', error);
    throw error;
  }
};

export const uploadMetadataToPinata = async (metadata: NFTMetadata): Promise<PinataResponse> => {
  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      metadata,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PINATA_JWT}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error subiendo metadatos a Pinata:', error);
    throw error;
  }
};