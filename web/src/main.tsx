import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createPublicClient,
  createWalletClient,
  custom,
  parseEther,
  formatEther,
  http,
  type Address,
} from 'viem';
import { baseSepolia as viemBaseSepolia } from 'viem/chains';
import { baseSepolia, tipJarAbi, tipJarAddress } from './config';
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
  const [totalTips, setTotalTips] = useState<bigint | null>(null);
  const [message, setMessage] = useState('Great work on Base');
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

  const hasContractAddress = tipJarAddress !== '0x0000000000000000000000000000000000000000';

  const refresh = useCallback(
    async (walletAddress = account) => {
      if (walletAddress) {
        const nextBalance = await publicClient.getBalance({ address: walletAddress });
        setBalance(nextBalance);
      }

      if (hasContractAddress) {
        const nextTotalTips = await publicClient.readContract({
          address: tipJarAddress,
          abi: tipJarAbi,
          functionName: 'totalTips',
        });
        setTotalTips(nextTotalTips);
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

  async function sendTip() {
    if (!window.ethereum || !account || !hasContractAddress) return;

    setStatus('Sending tip...');
    const walletClient = createWalletClient({
      account,
      chain: viemBaseSepolia,
      transport: custom(window.ethereum),
    });

    const hash = await walletClient.writeContract({
      address: tipJarAddress,
      abi: tipJarAbi,
      functionName: 'tip',
      args: [message],
      value: parseEther('0.001'),
    });

    setTxHash(hash);
    setStatus('Waiting for confirmation...');
    await publicClient.waitForTransactionReceipt({ hash });
    setStatus('Tip sent.');
    await refresh();
  }

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">Base Counter Mini</p>
        <h1>Tip jar on Base Sepolia</h1>
        <p className="lede">
          Deploy the TipJar contract with Foundry, paste its address into config, then send a
          small onchain thank-you note from this frontend.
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
          <strong>{hasContractAddress ? `${formatEther(totalTips ?? 0n)} ETH` : 'Set contract address'}</strong>
        </div>
      </section>

      <label className="field">
        <span className="label">Tip message</span>
        <input value={message} onChange={(event) => setMessage(event.target.value)} />
      </label>

      <div className="actions">
        <button type="button" onClick={connect}>
          {account ? 'Reconnect wallet' : 'Connect wallet'}
        </button>
        <button type="button" onClick={sendTip} disabled={!account || !hasContractAddress}>
          Send 0.001 ETH tip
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
