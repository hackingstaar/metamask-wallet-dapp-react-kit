# 🦊 MetaMask Multichain Boilerplate

A complete, production-ready **React + Vite + TypeScript** starter project integrating the official **`@metamask/connect-multichain`** SDK. Every MetaMask Multichain feature is exposed through clean, independent, beginner-friendly React hooks.

---

## ✨ Features

- 🔗 **Multichain Connection** – CAIP-25 based session management
- 🔄 **Auto-reconnect** – restores existing sessions on page load
- 🌐 **Multi-network** – Ethereum, Polygon, Optimism, Arbitrum, Base, BNB Chain and more
- 💰 **Native + ERC-20 Balances** – formatted and raw
- 📤 **Send Transactions** – with gas estimation and receipt polling
- ✍️ **personal_sign** – EIP-191 message signing
- 🔐 **EIP-712 Typed Signatures** – structured data signing
- 🪙 **Full ERC-20 Support** – transfer, approve, allowance, increase/decrease allowance
- 🖼️ **NFT (ERC-721)** – owner, metadata, transfer, approve
- 🔑 **Wallet Permissions** – request, view, revoke
- 📡 **Event Subscriptions** – real-time wallet events with auto cleanup
- 🛡️ **Centralized Error Handling** – typed error codes for every failure case

---

## 🚀 Installation

```bash
# 1. Clone or create the project directory
git clone <your-repo> my-multichain-dapp
cd my-multichain-dapp

# 2. Install dependencies
npm install

# 3. Install the MetaMask Multichain SDK
npm install @metamask/connect-multichain

# 4. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in a browser that has MetaMask installed.

---

## 📁 Project Structure

```
src/
├── wallet/
│   ├── context/
│   │   ├── WalletContext.tsx      # Context type definition
│   │   └── WalletProvider.tsx     # Session management, event wiring
│   │
│   ├── hooks/
│   │   ├── useWallet.ts           # Primary wallet hook (connect/disconnect)
│   │   ├── useAccount.ts          # Account address and metadata
│   │   ├── useBalance.ts          # Native + ERC-20 balance
│   │   ├── useChain.ts            # Current network info
│   │   ├── useSendTransaction.ts  # Send ETH, gas estimation, receipt
│   │   ├── useSwitchChain.ts      # Switch / add chains
│   │   ├── useSignMessage.ts      # personal_sign
│   │   ├── useTypedSignature.ts   # EIP-712 signTypedData_v4
│   │   ├── useToken.ts            # ERC-20 full interface
│   │   ├── useNFT.ts              # ERC-721 operations
│   │   ├── usePermissions.ts      # wallet permissions
│   │   ├── useEvents.ts           # Live wallet events
│   │   └── useWalletInfo.ts       # MetaMask environment info
│   │
│   ├── services/
│   │   ├── metamask.ts            # Client singleton
│   │   └── provider.ts            # Typed RPC helpers
│   │
│   ├── utils/
│   │   ├── chain.ts               # CAIP-2 conversion, explorer URLs
│   │   ├── format.ts              # Balance formatting, hex utils
│   │   ├── validation.ts          # Address / amount validators
│   │   └── errors.ts              # Centralized error parsing
│   │
│   ├── types/
│   │   └── wallet.ts              # All TypeScript types
│   │
│   └── constants/
│       └── chains.ts              # Supported chain registry
│
├── components/
│   ├── ConnectCard.tsx
│   ├── WalletInfoCard.tsx
│   ├── NetworkCard.tsx
│   ├── BalanceCard.tsx
│   ├── SendCard.tsx
│   ├── SignCard.tsx
│   ├── TokenCard.tsx
│   ├── NFTCard.tsx
│   ├── PermissionsCard.tsx
│   └── EventLogCard.tsx
│
├── App.tsx
├── main.tsx
└── index.css
```

---

## ⚙️ How MetaMask Multichain Works

The `@metamask/connect-multichain` SDK implements **CAIP-25**, a chain-agnostic protocol for multi-network session management.

### Key Concepts

| Concept | Description |
|---------|-------------|
| **CAIP-2 Scope** | Chain identifier: `eip155:1` = Ethereum Mainnet, `eip155:137` = Polygon |
| **CAIP-10 Account** | Address + chain: `eip155:1:0xabc...` |
| **Session** | A `wallet_createSession` handshake granting access to multiple chains at once |
| **`invokeMethod`** | The universal RPC method – replaces `window.ethereum.request()` |

### Initialise the client

```ts
import { createMultichainClient } from '@metamask/connect-multichain';

const client = await createMultichainClient({
  dapp: { name: 'My DApp', url: window.location.origin },
  api: { supportedNetworks: { 'eip155:1': undefined } },
});
```

### Connect (create a session)

```ts
await client.connect(['eip155:1', 'eip155:137'], []);
```

### Call any RPC method

```ts
const balance = await client.invokeMethod({
  scope: 'eip155:1',
  request: { method: 'eth_getBalance', params: ['0x...', 'latest'] },
});
```

---

## 🪝 Hook Reference

### `useWallet()`

Primary hook – access from anywhere inside `<WalletProvider>`.

```tsx
const {
  isConnected, isConnecting, isMetaMask,
  account, accounts, chain, activeScope, session,
  error, client,
  connect, disconnect, switchChain, clearError,
} = useWallet();
```

---

### `useAccount()`

```tsx
const { address, truncatedAddress, allAccounts, isConnected, ens, avatar } = useAccount();
```

---

### `useBalance(address?)`

```tsx
// Native balance
const { data, loading, error, refresh } = useBalance();
// data.formatted = "1.2345", data.symbol = "ETH"

// ERC-20 balance
const { data, loading, error, refresh } = useTokenBalance('0xTokenAddress');
```

---

### `useChain()`

```tsx
const { chain, activeScope, chainId, networkName, isSupported, supportedChains } = useChain();
```

---

### `useSendTransaction()`

```tsx
const { sendTransaction, txHash, status, loading, error, explorerUrl, reset } = useSendTransaction();

await sendTransaction({ to: '0x...', value: '0.01' }); // value in ETH
// status: 'idle' | 'pending' | 'confirmed' | 'failed'
```

---

### `useSwitchChain()`

```tsx
const { switchChain, addChain, loading, error } = useSwitchChain();

await switchChain('eip155:137'); // Polygon
await addChain(myCustomChainInfo);
```

---

### `useSignMessage()`

```tsx
const { signMessage, signature, loading, error, reset } = useSignMessage();

const sig = await signMessage('Hello, World!');
```

---

### `useTypedSignature()`

```tsx
const { signTypedData, signature, loading, error } = useTypedSignature();

await signTypedData(domain, types, 'MyType', message);
```

---

### `useToken(tokenAddress)`

```tsx
const { tokenInfo, loadTokenInfo, transfer, approve, allowance, loading, error } = useToken('0xDAI...');

await loadTokenInfo();         // fetch name, symbol, decimals
await transfer('0x...', '100'); // send 100 tokens
await approve('0xSpender', '1000000');
const a = await allowance(owner, spender);
```

---

### `useNFT(contractAddress)`

```tsx
const { getOwner, getMetadata, transfer, approve, loading, error } = useNFT('0xNFT...');

const owner = await getOwner('42');
const meta  = await getMetadata('42');
await transfer('0xTo', '42');
```

---

### `usePermissions()`

```tsx
const { permissions, requestPermissions, revokePermissions, loading } = usePermissions();

await requestPermissions({ eth_accounts: {} });
```

---

### `useEvents()`

```tsx
const { events, clearEvents, listening } = useEvents();
// events[0] = { type: 'accountsChanged', payload: [...], timestamp: 1234567890 }
```

---

### `useWalletInfo()`

```tsx
const { isMetaMask, isConnected, isUnlocked, provider, selectedAddress, legacyChainId } = useWalletInfo();
```

---

## 🌐 Supported Chains

| Chain | CAIP-2 Scope | Chain ID |
|-------|-------------|----------|
| Ethereum Mainnet | `eip155:1` | 1 |
| Sepolia Testnet | `eip155:11155111` | 11155111 |
| Polygon | `eip155:137` | 137 |
| Polygon Amoy | `eip155:80002` | 80002 |
| Optimism | `eip155:10` | 10 |
| Arbitrum One | `eip155:42161` | 42161 |
| Base | `eip155:8453` | 8453 |
| BNB Smart Chain | `eip155:56` | 56 |

---

## ➕ Adding Custom Chains

1. Add an entry to `src/wallet/constants/chains.ts`:

```ts
'eip155:1234': {
  caipId: 'eip155:1234',
  chainId: 1234,
  name: 'My Custom Chain',
  nativeCurrency: { name: 'MYT', symbol: 'MYT', decimals: 18 },
  blockExplorerUrl: 'https://explorer.mychain.io',
  rpcUrl: 'https://rpc.mychain.io',
},
```

2. Add `'eip155:1234'` to `DEFAULT_SCOPES` in the same file.

3. Call `useSwitchChain().addChain(chainInfo)` to add it to MetaMask, or use `switchChain('eip155:1234')` if the user already has it.

---

## ❌ Common Errors & Troubleshooting

| Error Code | Cause | Fix |
|-----------|-------|-----|
| `WALLET_NOT_INSTALLED` | MetaMask not in browser | Install MetaMask extension |
| `USER_REJECTED` | User clicked "Cancel" | Re-prompt the user |
| `WALLET_LOCKED` | MetaMask is locked | Ask user to unlock MetaMask |
| `UNSUPPORTED_CHAIN` | Chain not in session | Add/switch to that chain first |
| `INSUFFICIENT_FUNDS` | Not enough gas/token balance | Check balance before sending |
| `NOT_CONNECTED` | Hook called before connecting | Call `connect()` first |
| `RPC_ERROR` | Generic RPC failure | Check params and network |
| `NETWORK_UNAVAILABLE` | RPC endpoint unreachable | Check network / VPN |

### MetaMask not detected

Make sure you're on HTTPS or `localhost`. MetaMask injects `window.ethereum` only on secure origins.

### Session not persisting

The SDK saves session state internally. If you clear `localStorage`, you'll need to reconnect. The `WalletProvider` automatically calls `getSession()` on mount to restore existing sessions.

### Buffer errors in console

The MetaMask SDK uses Node.js `Buffer`. This is polyfilled via `vite.config.ts`. If you see `Buffer is not defined`, ensure `define: { global: 'globalThis' }` is present in your Vite config.

---

## 🏗️ Tech Stack

- **React 19** + **Vite 8** + **TypeScript 5**
- **@metamask/connect-multichain** (official SDK)
- **CAIP-25** multichain session protocol
- **Context API** for state management (no Redux/Zustand)
- **Vanilla CSS** with CSS custom properties

---

## 📜 License

MIT – use freely for any project.
