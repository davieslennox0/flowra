# Flowra — Claude Code Build Prompt
**Cross-border stablecoin payments on Arc | Ignyte x Arc Hackathon | Deadline: July 12, 2026**

---

## What You're Building

Flowra is a privacy-optional stablecoin payments + savings app on Arc (Circle's EVM L1, USDC as native gas). Users send money to handles like `@ada` instead of wallet addresses. Encryption and private notes are a user-controlled toggle — off by default for speed, on for privacy via Seal SDK + Walrus storage. Users can also deposit USDC into a lending protocol to earn yield, presented as a simple savings experience.

Three personas share one app:
- **Sender** — send USDC to any @handle instantly
- **Receiver** — personal wallet, receive screen, QR code
- **Merchant** — dashboard, dynamic QR generator, settlement

Deliverables: PWA (primary), Android APK via Expo/EAS, iOS via TestFlight via Expo/EAS.

---

## Navigation Structure

**Bottom tab bar — 3 tabs only:**
```
[  Home  ]  [  Invest  ]  [  Settings  ]
```

**Home is the action hub.** Send, Receive, and Merchant are cards/buttons on the Home screen that navigate to their own full screens. They are NOT tabs.

**Full screen map:**
```
(auth)
├── Splash
├── Login (Google via Circle)
└── Claim Handle

(tabs)
├── Home
│   ├── Balance display
│   ├── Action cards: Send · Receive · Merchant
│   └── Recent transactions
│       ├── → Send screen (full screen push)
│       ├── → Receive screen (full screen push)
│       └── → Merchant screen (full screen push)
│               └── → QR Generator screen
├── Invest
│   ├── Savings balance + live APY
│   ├── Earned so far
│   ├── Add / Withdraw
│   └── Balance over time chart
└── Settings
    ├── Privacy toggle (encrypt notes)
    ├── Profile (@handle, wallet address)
    ├── Mode: Personal / Merchant
    └── CCTP Bridge (bring USDC from other chains)
```

---

## Tech Stack

### Frontend
- **Expo (React Native)** with web support enabled — single codebase targets PWA, Android APK, iOS TestFlight
- **NativeWind** (Tailwind for React Native) for styling
- **expo-router** for file-based navigation
- **viem** for Arc EVM contract calls
- **@circle-fin/w3s-pw-web-sdk** for Circle Programmable Wallets
- **react-native-qrcode-svg** for QR generation
- **expo-camera** + **expo-barcode-scanner** for QR scanning
- **victory-native** for the Invest tab earnings chart
- **zustand** for global state

### Backend
- **FastAPI** (Python) on Vultr VPS (45.77.157.120)
- **pm2** for process management
- **Caddy** reverse proxy with HTTPS
- Endpoints: handle registration, handle resolution, transaction indexing, Walrus relay, savings APY

### Blockchain
- **Arc mainnet** (EVM-compatible, USDC native gas)
  - Chain ID: fetch from https://docs.arc.io before starting
  - RPC URL: fetch from https://docs.arc.io before starting
- **Flowra Handle Registry** — Solidity contract mapping `keccak256(@handle)` → address
- **Flowra Payment Router** — Solidity contract: `send(bytes32 handleHash, uint256 amount, bytes32 blobId)`
- **Flowra Savings Vault** — Solidity contract: deposits user USDC into lending protocol, tracks principal per user
- **Circle CCTP** for bridging USDC in from other chains
- **Lending protocol on Arc**: check Arc ecosystem for Aave V3 or Compound V3 deployment. If unavailable, use Circle USYC (request access via hackathon gated tooling). Fallback: mock yield with fixed 4.2% APY from contract storage.

### Privacy Layer (optional, user-toggled)
- **Seal SDK** (`@mysten/seal`) — threshold encryption, client-side
- **Walrus mainnet** — encrypted blob storage, returns `blobId`
- When privacy OFF: note stored as plain string in transaction calldata
- When privacy ON: note encrypted via Seal → stored on Walrus → only `blobId` on-chain

---

## Project Structure

```
flowra/
├── app/
│   ├── (auth)/
│   │   ├── index.tsx             # Splash screen
│   │   ├── login.tsx             # Google sign-in via Circle
│   │   └── claim-handle.tsx      # @handle registration
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Bottom tab bar: Home, Invest, Settings
│   │   ├── home.tsx              # Hub: balance + action cards + recent txns
│   │   ├── invest.tsx            # Savings: balance, APY, add/withdraw, chart
│   │   └── settings.tsx          # Privacy toggle, profile, mode, CCTP bridge
│   ├── send.tsx                  # Send flow (pushed from Home)
│   ├── receive.tsx               # QR + handle display (pushed from Home)
│   ├── merchant.tsx              # Merchant dashboard (pushed from Home)
│   ├── merchant-qr.tsx           # Dynamic QR generator (pushed from Merchant)
│   ├── scan.tsx                  # QR scanner
│   ├── confirm-send.tsx          # Pre-send confirmation
│   └── tx-success.tsx            # Post-send success
├── components/
│   ├── ActionCard.tsx            # Home action card (Send/Receive/Merchant)
│   ├── HandleInput.tsx           # @handle search + resolution
│   ├── AmountPad.tsx             # Numeric keypad
│   ├── QRGenerator.tsx           # QR code display
│   ├── QRScanner.tsx             # Camera QR scanner
│   ├── TransactionCard.tsx       # Tx list item
│   ├── PrivacyBadge.tsx          # Lock icon when privacy ON
│   ├── BalanceDisplay.tsx        # Animated balance number
│   ├── SavingsChart.tsx          # Victory line chart for Invest tab
│   └── APYBadge.tsx              # Live APY pill display
├── contracts/
│   ├── HandleRegistry.sol
│   ├── PaymentRouter.sol
│   ├── FlowraSavings.sol         # Deposit/withdraw to lending protocol
│   └── deploy/
│       └── deploy.ts             # Deploys all three contracts
├── lib/
│   ├── arc.ts                    # viem Arc client config
│   ├── circle.ts                 # Circle Programmable Wallets init
│   ├── seal.ts                   # Seal encrypt/decrypt helpers
│   ├── walrus.ts                 # Walrus upload/fetch helpers
│   ├── cctp.ts                   # CCTP bridge helpers
│   ├── privacy.ts                # Privacy mode logic (toggle-aware)
│   └── savings.ts                # Deposit/withdraw/APY helpers
├── store/
│   ├── auth.ts                   # Zustand: user, handle, wallet
│   ├── privacy.ts                # Zustand: privacy toggle (persisted)
│   ├── transactions.ts           # Zustand: tx history
│   └── savings.ts                # Zustand: savings balance, principal, APY
├── backend/
│   ├── main.py
│   ├── routes/
│   │   ├── handles.py            # POST /register, GET /resolve/:handle
│   │   ├── transactions.py       # GET /txns/:address
│   │   ├── walrus_relay.py       # POST /store, GET /fetch/:blobId
│   │   └── savings.py            # GET /apy, GET /savings/:address
│   └── ecosystem.config.js
├── app.json
├── eas.json
└── hardhat.config.ts
```

---

## Smart Contracts

### HandleRegistry.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HandleRegistry {
    mapping(bytes32 => address) public handles;
    mapping(address => string) public addressToHandle;

    event HandleRegistered(string handle, address owner);

    function register(string calldata handle) external {
        bytes32 key = keccak256(abi.encodePacked(handle));
        require(handles[key] == address(0), "Handle taken");
        handles[key] = msg.sender;
        addressToHandle[msg.sender] = handle;
        emit HandleRegistered(handle, msg.sender);
    }

    function resolve(string calldata handle) external view returns (address) {
        return handles[keccak256(abi.encodePacked(handle))];
    }
}
```

### PaymentRouter.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IHandleRegistry {
    function resolve(string calldata handle) external view returns (address);
}

contract PaymentRouter {
    IERC20 public immutable usdc;
    IHandleRegistry public immutable registry;

    event Payment(
        address indexed sender,
        address indexed recipient,
        uint256 amount,
        bytes32 blobId,
        string note,
        bool encrypted
    );

    constructor(address _usdc, address _registry) {
        usdc = IERC20(_usdc);
        registry = IHandleRegistry(_registry);
    }

    function send(
        string calldata toHandle,
        uint256 amount,
        bytes32 blobId,
        string calldata note,
        bool encrypted
    ) external {
        address recipient = registry.resolve(toHandle);
        require(recipient != address(0), "Handle not found");
        usdc.transferFrom(msg.sender, recipient, amount);
        emit Payment(msg.sender, recipient, amount, blobId, note, encrypted);
    }
}
```

### FlowraSavings.sol
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

// Interface for lending protocol (Aave V3 or Compound V3)
// If no lending protocol on Arc yet, use mock yield logic below
interface ILendingPool {
    function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode) external;
    function withdraw(address asset, uint256 amount, address to) external returns (uint256);
    function getReserveData(address asset) external view returns (uint256 liquidityRate);
}

contract FlowraSavings {
    IERC20 public immutable usdc;
    ILendingPool public immutable lendingPool;

    mapping(address => uint256) public principal;   // user → amount deposited
    mapping(address => uint256) public depositTime; // user → timestamp of deposit

    // Fallback: mock APY in basis points (420 = 4.20%) if no live lending pool
    uint256 public mockAPY = 420;
    bool public useMockYield;

    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);

    constructor(address _usdc, address _lendingPool, bool _useMockYield) {
        usdc = IERC20(_usdc);
        lendingPool = ILendingPool(_lendingPool);
        useMockYield = _useMockYield;
    }

    function deposit(uint256 amount) external {
        usdc.transferFrom(msg.sender, address(this), amount);
        principal[msg.sender] += amount;
        depositTime[msg.sender] = block.timestamp;

        if (!useMockYield) {
            usdc.approve(address(lendingPool), amount);
            lendingPool.supply(address(usdc), amount, address(this), 0);
        }

        emit Deposited(msg.sender, amount);
    }

    function withdraw(uint256 amount) external {
        require(principal[msg.sender] >= amount, "Insufficient balance");
        principal[msg.sender] -= amount;

        if (!useMockYield) {
            lendingPool.withdraw(address(usdc), amount, msg.sender);
        } else {
            usdc.transfer(msg.sender, amount);
        }

        emit Withdrawn(msg.sender, amount);
    }

    // Returns estimated earned yield for mock mode
    function earnedYield(address user) external view returns (uint256) {
        if (!useMockYield) return 0; // real yield tracked by lending protocol
        uint256 elapsed = block.timestamp - depositTime[user];
        uint256 yearly = (principal[user] * mockAPY) / 10000;
        return (yearly * elapsed) / 365 days;
    }
}
```

---

## Screen Designs

### Design Language
- **Palette**: Deep navy `#0A0F1E` background, electric indigo `#6366F1` primary, USDC blue `#2775CA` accent, mint `#10B981` for success/earnings, amber `#F59E0B` for Invest tab, soft white `#F8FAFC` text
- **Typography**: Inter for UI, monospace (JetBrains Mono or system mono) for amounts and addresses
- **Radius**: 16px cards, 12px buttons, 24px bottom sheets
- **Motion**: Spring animation on balance, counter animation on earnings, pulse on incoming payment
- **Privacy indicator**: Small `🔒` lock icon next to note field when privacy ON

### Key Screens

**Splash / Login**
```
┌─────────────────────┐
│                     │
│                     │
│      ◎ flowra       │
│   money that flows  │
│                     │
│                     │
│  [Continue with G]  │
│                     │
└─────────────────────┘
```

**Claim Handle**
```
┌─────────────────────┐
│                     │
│  Your handle        │
│                     │
│  @________________  │
│                     │
│  People send to     │
│  @you, not a long   │
│  wallet address.    │
│                     │
│  [  Claim Handle  ] │
│                     │
└─────────────────────┘
```

**Home (hub)**
```
┌─────────────────────┐
│ @syke          🔔   │
│                     │
│    $1,240.00        │
│    available        │
│                     │
│ ┌───────┐ ┌───────┐ │
│ │  ↑    │ │  ↓    │ │
│ │ Send  │ │Receive│ │
│ └───────┘ └───────┘ │
│ ┌─────────────────┐ │
│ │  🏪  Merchant   │ │
│ └─────────────────┘ │
│                     │
│ Recent              │
│ +$50  @ada          │
│ -$12  Corner Cafe   │
│ +$200 @kofi         │
│                     │
│ [Home][Invest][⚙️]  │
└─────────────────────┘
```

**Send Screen**
```
┌─────────────────────┐
│ ←  Send             │
│                     │
│  To                 │
│  @________________  │
│  ✓ ada · $420.00    │
│                     │
│       $0.00         │
│                     │
│  [1]  [2]  [3]      │
│  [4]  [5]  [6]      │
│  [7]  [8]  [9]      │
│  [.]  [0]  [⌫]      │
│                     │
│  Note 🔒            │
│  _______________    │
│                     │
│  [    Send Now    ] │
└─────────────────────┘
```

**Receive Screen**
```
┌─────────────────────┐
│ ←  Receive          │
│                     │
│  ┌───────────────┐  │
│  │               │  │
│  │   [QR CODE]   │  │
│  │               │  │
│  └───────────────┘  │
│                     │
│       @syke         │
│  [  Copy Handle  ]  │
│                     │
│  Share your handle  │
│  or QR to receive   │
│  USDC instantly.    │
│                     │
└─────────────────────┘
```

**Merchant Dashboard**
```
┌─────────────────────┐
│ ←  Corner Cafe      │
│                     │
│  Today              │
│  $284.50            │
│  14 payments        │
│                     │
│  [+ New Payment QR] │
│                     │
│  Recent             │
│  $12.00  @syke      │
│  $8.50   @ada       │
│  $45.00  @kofi      │
│                     │
│  [  Settle to Bank ]│
└─────────────────────┘
```

**Merchant QR Generator**
```
┌─────────────────────┐
│ ←  Payment Request  │
│                     │
│  Amount             │
│  $ 12.50            │
│                     │
│  ┌───────────────┐  │
│  │               │  │
│  │   [QR CODE]   │  │
│  │               │  │
│  └───────────────┘  │
│                     │
│  Corner Cafe        │
│  ⏳ Waiting...      │
│                     │
│  ✅ $12.50 received │
│     from @syke      │
└─────────────────────┘
```

**Invest Tab**
```
┌─────────────────────┐
│  Savings            │
│                     │
│    $420.00          │
│    earning          │
│                     │
│    4.2% APY         │
│                     │
│  Earned so far      │
│    $3.18 💚         │
│                     │
│  ┌───────────────┐  │
│  │  [LINE CHART] │  │
│  │  balance over │  │
│  │  time         │  │
│  └───────────────┘  │
│                     │
│  [  Add  ][Withdraw]│
│                     │
│ [Home][Invest][⚙️]  │
└─────────────────────┘
```

**Settings**
```
┌─────────────────────┐
│  Settings           │
│                     │
│  Privacy            │
│  ───────────────    │
│  Encrypt notes [🔘] │
│  Notes stored on    │
│  Walrus, readable   │
│  only by recipient. │
│                     │
│  Profile            │
│  ───────────────    │
│  Handle  @syke      │
│  Wallet  0x1a2b...  │
│                     │
│  Mode               │
│  ───────────────    │
│  Personal ●  Merch  │
│                     │
│  Bridge             │
│  ───────────────    │
│  [Bring USDC in →]  │
│                     │
│ [Home][Invest][⚙️]  │
└─────────────────────┘
```

---

## Privacy Flow Implementation

### Privacy OFF (default)
```typescript
// lib/privacy.ts
export async function preparePayment(note: string, privacyOn: boolean) {
  if (!privacyOn) {
    return { blobId: '0x' + '0'.repeat(64), note, encrypted: false }
  }
  // privacy ON path below
}
```

### Privacy ON
```typescript
import { SealClient } from '@mysten/seal'

const sealClient = new SealClient({ network: 'mainnet' })

// 1. Encrypt note client-side via Seal
const encrypted = await sealClient.encrypt({
  data: Buffer.from(note),
  threshold: 2,
  packageId: process.env.SEAL_PACKAGE_ID,
})

// 2. Upload encrypted blob to Walrus via backend relay
const res = await fetch('/api/walrus/store', {
  method: 'POST',
  body: encrypted,
})
const { blobId } = await res.json()

// 3. Pass blobId to contract, empty note string
return { blobId, note: '', encrypted: true }
```

### Recipient Decryption
```typescript
// Triggered when recipient views a transaction with encrypted: true
if (tx.encrypted && tx.blobId !== '0x' + '0'.repeat(64)) {
  const res = await fetch(`/api/walrus/fetch/${tx.blobId}`)
  const blob = await res.arrayBuffer()
  const decrypted = await sealClient.decrypt({ data: new Uint8Array(blob) })
  return Buffer.from(decrypted).toString('utf8')
}
```

---

## Savings Flow Implementation

```typescript
// lib/savings.ts
import { getContract } from 'viem'
import { arcClient } from './arc'
import { SAVINGS_ABI, SAVINGS_ADDRESS } from './contracts'

export async function depositSavings(amount: bigint, walletClient: any) {
  // 1. Approve USDC spend
  await approveUSDC(SAVINGS_ADDRESS, amount, walletClient)

  // 2. Deposit into FlowraSavings contract
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: walletClient })
  await savings.write.deposit([amount])
}

export async function withdrawSavings(amount: bigint, walletClient: any) {
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: walletClient })
  await savings.write.withdraw([amount])
}

export async function getSavingsBalance(address: string): Promise<bigint> {
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: arcClient })
  return await savings.read.principal([address])
}

export async function getEarnedYield(address: string): Promise<bigint> {
  const savings = getContract({ address: SAVINGS_ADDRESS, abi: SAVINGS_ABI, client: arcClient })
  return await savings.read.earnedYield([address])
}
```

---

## Backend (FastAPI)

```python
# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import handles, transactions, walrus_relay, savings

app = FastAPI(title="Flowra API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

app.include_router(handles.router, prefix="/handles")
app.include_router(transactions.router, prefix="/txns")
app.include_router(walrus_relay.router, prefix="/walrus")
app.include_router(savings.router, prefix="/savings")
```

### Key Endpoints
```
POST /handles/register          { handle, address } → cache handle off-chain
GET  /handles/resolve/:handle   → { address }
GET  /txns/:address             → [ ...transactions ]
POST /walrus/store              → { blobId }
GET  /walrus/fetch/:blobId      → encrypted bytes
GET  /savings/apy               → { apy: 4.2 }
GET  /savings/:address          → { principal, earned, depositTime }
```

---

## Circle Integration

### Programmable Wallets
```typescript
// lib/circle.ts
import { W3SSdk } from '@circle-fin/w3s-pw-web-sdk'

const sdk = new W3SSdk()

export async function initCircleWallet(userToken: string, encryptionKey: string, challengeId: string) {
  sdk.setAuthentication({ userToken, encryptionKey })
  await sdk.execute(challengeId, (err, result) => {
    if (err) throw err
    // wallet created — no seed phrase ever shown
  })
}
```

### CCTP Bridge
```typescript
// lib/cctp.ts
// Same pattern as ManagerX — burn on source, mint on Arc
export async function bridgeToArc(amount: bigint, sourceChainId: number, walletClient: any) {
  // 1. Approve TokenMessenger on source chain
  // 2. Call depositForBurn(amount, ARC_DOMAIN, recipientBytes32, usdcAddress)
  // 3. Fetch attestation from Circle API
  // 4. Call MessageTransmitter.receiveMessage on Arc
}
```

---

## EAS Build Config

```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" },
      "ios": { "simulator": false, "distribution": "internal" }
    },
    "production": {
      "android": { "buildType": "app-bundle" },
      "ios": { "distribution": "store" }
    }
  }
}
```

### Build Commands
```bash
# PWA
npx expo export --platform web
rsync -av web/ root@45.77.157.120:/home/flowra/web/

# Android APK
eas build --platform android --profile preview

# iOS TestFlight
eas build --platform ios --profile preview
eas submit --platform ios
```

---

## Caddy Config

```caddyfile
flowra.xyz {
    root * /home/flowra/web
    file_server
    try_files {path} /index.html

    handle /api/* {
        uri strip_prefix /api
        reverse_proxy localhost:8001
    }
}
```

---

## pm2 Config

```javascript
module.exports = {
  apps: [{
    name: 'flowra-api',
    script: 'uvicorn',
    args: 'main:app --host 0.0.0.0 --port 8001',
    cwd: '/home/flowra/backend',
    interpreter: 'python3'
  }]
}
```

---

## Hardhat Config

```typescript
const config: HardhatUserConfig = {
  solidity: "0.8.20",
  networks: {
    arc: {
      url: process.env.ARC_RPC_URL,
      accounts: [process.env.DEPLOYER_PRIVATE_KEY!],
      chainId: /* fetch from Arc docs */,
    }
  }
}
```

---

## Deployment Order

```bash
# 1. Deploy all contracts
npx hardhat run contracts/deploy/deploy.ts --network arc
# Note deployed addresses: HandleRegistry, PaymentRouter, FlowraSavings

# 2. Paste addresses into lib/arc.ts contract constants

# 3. Start backend
cd backend && pm2 start ecosystem.config.js

# 4. Deploy PWA
npx expo export --platform web
rsync -av web/ root@45.77.157.120:/home/flowra/web/
pm2 restart caddy

# 5. Android APK
eas build --platform android --profile preview

# 6. iOS TestFlight
eas build --platform ios --profile preview
eas submit --platform ios
```

---

## Hackathon Submission Checklist

- [ ] HandleRegistry deployed on Arc mainnet
- [ ] PaymentRouter deployed on Arc mainnet
- [ ] FlowraSavings deployed on Arc mainnet
- [ ] Circle Programmable Wallets — Google login working
- [ ] Send to @handle — privacy OFF working
- [ ] Send to @handle — privacy ON (Seal + Walrus) working
- [ ] Merchant dynamic QR generator working
- [ ] QR scanner on send screen working
- [ ] Invest tab — deposit / withdraw / APY display
- [ ] Earnings chart on Invest tab
- [ ] Privacy toggle in Settings
- [ ] Mode toggle (Personal / Merchant) in Settings
- [ ] CCTP bridge UI in Settings
- [ ] PWA deployed at flowra.xyz
- [ ] Android APK downloadable link
- [ ] iOS on TestFlight
- [ ] 3-minute demo video
- [ ] Architecture diagram
- [ ] GitHub repo (public)
- [ ] Circle Product Feedback doc (separate $500 USDC prize)

---

## Demo Script (3-min video)

**0:00–0:30** — Problem: cross-border payments are slow, expensive, and need wallet addresses nobody remembers

**0:30–1:00** — Onboarding: Google login → claim @syke → wallet ready, no seed phrase (Circle Programmable Wallets)

**1:00–1:30** — Send: type @ada → $20 → confirm → instant. Ada's screen shows +$20 received

**1:30–2:00** — Merchant: Corner Cafe sets $12.50 → QR generates → customer scans → pays → dashboard updates live

**2:00–2:20** — Invest: deposit $100 → shows 4.2% APY → earnings ticking up

**2:20–2:45** — Privacy: toggle ON → send again → note encrypted on Walrus via Seal → on-chain shows only blobId

**2:45–3:00** — Stack: Arc settlement · Circle Wallets · CCTP bridge · Walrus + Seal privacy

---

## Notes for Claude Code

- **Arc RPC + chain ID**: fetch from https://docs.arc.io before writing any config
- **USDC on Arc**: fetch contract address from Circle docs
- **Lending protocol**: check Arc ecosystem page for Aave V3 or Compound V3. If none found, deploy FlowraSavings with `useMockYield = true` and note this in Circle feedback doc
- **Seal package ID**: fetch from https://docs.walrus.site
- **Walrus endpoints**: use mainnet publisher/aggregator list from Walrus docs
- **CCTP on Arc**: fetch TokenMessenger and MessageTransmitter addresses from Circle CCTP docs
- Handle registration: on-chain (HandleRegistry) AND cached in FastAPI for instant resolution
- Privacy toggle: Zustand + AsyncStorage, persists across sessions
- Bottom nav has exactly 3 tabs: Home, Invest, Settings
- Send/Receive/Merchant are full-screen pushes from Home, not tabs
- Merchant mode toggled in Settings replaces Home action cards with merchant-first layout
- Test on Expo Go before EAS builds
- Never hardcode private keys — use process.env
