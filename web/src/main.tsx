import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createPublicClient,
  createWalletClient,
  custom,
  formatEther,
  http,
  type Address,
} from 'viem';
import { baseSepolia as viemBaseSepolia } from 'viem/chains';
import { baseSepolia, counterAbi, counterAddress } from './config';
import './styles.css';

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
    };
  }
}

function App() {
  const [account, setAccount] = useState<Address | null>(null);
  const [count, setCount] = useState<bigint | null>(null);
  const [balance, setBalance] = useState<bigint | null>(null);
  const [status, setStatus] = useState('Connect a wallet to start.');
  const [txHash, setTxHash] = useState<string | null>(null);

  const publicClient = useMemo(
    () =>
      createPublicClient({
        chain: viemBaseSepolia,
        transport: http(baseSepolia.rpcUrl),
      }),
    [],
  );

  const hasContractAddress = counterAddress !== '0x0000000000000000000000000000000000000000';

  const refresh = useCallback(
    async (walletAddress = account) => {
      if (walletAddress) {
        const nextBalance = await publicClient.getBalance({ address: walletAddress });
        setBalance(nextBalance);
      }

      if (hasContractAddress) {
        const nextCount = await publicClient.readContract({
          address: counterAddress,
          abi: counterAbi,
          functionName: 'number',
        });
        setCount(nextCount);
      }
    },
    [account, hasContractAddress, publicClient],
  );

  async function connect() {
    if (!window.ethereum) {
      setStatus('No injected wallet found. Install a wallet that supports Base Sepolia.');
      return;
    }

    const [nextAccount] = (await window.ethereum.request({
      method: 'eth_requestAccounts',
    })) as Address[];

    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${baseSepolia.id.toString(16)}` }],
    });

    setAccount(nextAccount);
    setStatus('Wallet connected.');
    await refresh(nextAccount);
  }

  async function increment() {
    if (!window.ethereum || !account || !hasContractAddress) return;

    setStatus('Submitting transaction...');
    const walletClient = createWalletClient({
      account,
      chain: viemBaseSepolia,
      transport: custom(window.ethereum),
    });

    const hash = await walletClient.writeContract({
      address: counterAddress,
      abi: counterAbi,
      functionName: 'increment',
    });

    setTxHash(hash);
    setStatus('Waiting for confirmation...');
    await publicClient.waitForTransactionReceipt({ hash });
    setStatus('Counter incremented.');
    await refresh();
  }

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">Base Counter Mini</p>
        <h1>Counter dapp on Base Sepolia</h1>
        <p className="lede">
          Deploy the contract with Foundry, paste its address into config, then read and write
          counter state from this frontend.
        </p>
      </section>

      <section className="panel">
        <div>
          <span className="label">Wallet</span>
          <strong>{account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}</strong>
        </div>
        <div>
          <span className="label">Balance</span>
          <strong>{balance === null ? '-' : `${Number(formatEther(balance)).toFixed(4)} ETH`}</strong>
        </div>
        <div>
          <span className="label">Counter</span>
          <strong>{hasContractAddress ? (count ?? '-').toString() : 'Set contract address'}</strong>
        </div>
      </section>

      <div className="actions">
        <button type="button" onClick={connect}>
          {account ? 'Reconnect wallet' : 'Connect wallet'}
        </button>
        <button type="button" onClick={increment} disabled={!account || !hasContractAddress}>
          Increment counter
        </button>
      </div>

      <p className="status">{status}</p>
      {txHash ? (
        <a className="tx" href={`${baseSepolia.blockExplorer}/tx/${txHash}`} target="_blank" rel="noreferrer">
          View latest transaction
        </a>
      ) : null}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

