/**
 * App.tsx – root component, assembles the full demo UI.
 */
import React from 'react';
import { WalletProvider } from './wallet/context/WalletProvider';
import { useWallet } from './wallet/hooks/useWallet';
import { useAccount } from './wallet/hooks/useAccount';

import { ConnectCard }    from './components/ConnectCard';
import { WalletInfoCard } from './components/WalletInfoCard';
import { NetworkCard }    from './components/NetworkCard';
import { BalanceCard }    from './components/BalanceCard';
import { SendCard }       from './components/SendCard';
import { SignCard }       from './components/SignCard';
import { PermissionsCard } from './components/PermissionsCard';
import { EventLogCard }   from './components/EventLogCard';
import { TokenCard }      from './components/TokenCard';
import { NFTCard }        from './components/NFTCard';

import './index.css';

// ── Navbar ────────────────────────────────────────────────────────────────────

function Navbar() {
  const { isConnected, chain } = useWallet();
  const { truncatedAddress } = useAccount();

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      <a href="/" className="navbar__brand" aria-label="Home">
        <div className="navbar__logo" aria-hidden="true">🦊</div>
        <div>
          <div className="navbar__title">MetaMask Multichain</div>
          <div className="navbar__subtitle">Boilerplate · React + Vite + TypeScript</div>
        </div>
      </a>
      <div className="navbar__actions">
        {chain && (
          <span className="badge badge--info" aria-label={`Network: ${chain.name}`}>
            {chain.name.replace(' Mainnet', '')}
          </span>
        )}
        {isConnected && truncatedAddress && (
          <span className="badge badge--connected" aria-label={`Connected account: ${truncatedAddress}`}>
            <span className="badge__dot" aria-hidden="true" />
            {truncatedAddress}
          </span>
        )}
      </div>
    </nav>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────

function Hero() {
  const { isConnected } = useWallet();

  if (isConnected) return null;

  return (
    <header className="hero" role="banner">
      <span className="hero__emoji" aria-hidden="true">🦊</span>
      <h1 className="hero__title">MetaMask Multichain Boilerplate</h1>
      <p className="hero__sub">
        A complete React + Vite + TypeScript starter using the official{' '}
        <strong>@metamask/connect-multichain</strong> SDK.
        Every feature exposed through clean, reusable hooks.
      </p>
    </header>
  );
}

// ── Main content ──────────────────────────────────────────────────────────────

function Dashboard() {
  return (
    <main className="main-grid" id="main-content" role="main">
      <ConnectCard />
      <WalletInfoCard />
      <NetworkCard />
      <BalanceCard />
      <SendCard />
      <SignCard />
      <TokenCard />
      <NFTCard />
      <PermissionsCard />
      <EventLogCard />
    </main>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

function AppContent() {
  return (
    <div className="app">
      {/* <Navbar /> */}
      {/* <Hero /> */}
      <Dashboard />
    </div>
  );
}

export default function App() {
  return (
    <WalletProvider>
      <AppContent />
    </WalletProvider>
  );
}
