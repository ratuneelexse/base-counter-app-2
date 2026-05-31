import type { Address } from 'viem';

export const baseSepolia = {
  id: 84532,
  name: 'Base Sepolia',
  rpcUrl: 'https://sepolia.base.org',
  blockExplorer: 'https://sepolia.basescan.org',
} as const;

// Replace this with the address printed by `npm run deploy:base-sepolia`.
export const tipJarAddress = '0x0000000000000000000000000000000000000000' as Address;

export const tipJarAbi = [
  {
    type: 'function',
    name: 'totalTips',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'tip',
    inputs: [{ name: 'message', type: 'string' }],
    outputs: [],
    stateMutability: 'payable',
  },
] as const;
