import type { Address } from 'viem';

export const baseSepolia = {
  id: 84532,
  name: 'Base Sepolia',
  rpcUrl: 'https://sepolia.base.org',
  blockExplorer: 'https://sepolia.basescan.org',
} as const;

// Replace this with the address printed by `npm run deploy:base-sepolia`.
export const counterAddress = '0x0000000000000000000000000000000000000000' as Address;

export const counterAbi = [
  {
    type: 'function',
    name: 'number',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    type: 'function',
    name: 'increment',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    name: 'setNumber',
    inputs: [{ name: 'newNumber', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
] as const;

