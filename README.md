# DeInsure Dashboard

The frontend application for DeInsure - a decentralized insurance protocol powered by Chainlink oracles.

## Overview

DeInsure is a decentralized insurance protocol that replaces traditional insurance companies with smart contracts. Users can create insurance pools for specific risks (flight delays), buy coverage, and file claims - all automated via Chainlink oracles. The protocol features staking, governance, and instant payouts without human intervention.

## Features

- **Dashboard**: Real-time view of TVL, active policies, staking rewards, and claims
- **Pools Management**: Create and manage insurance pools, view available coverage options
- **Coverage Purchase**: Buy insurance coverage with automatic premium calculations
- **Staking**: Stake DINS tokens to earn rewards
- **Governance**: Participate in protocol governance with voting
- **Claims Filing**: Submit and track insurance claims
- **Wallet Integration**: Seamless wallet connection via Reown AppKit

## Getting Started

### Prerequisites

- Node.js 18+
- npm or bun

### Installation

```bash
npm install
# or
bun install
```

### Development

```bash
npm run dev
# or
bun dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

### Testing

```bash
npm test
```

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

You can deploy this project using various hosting providers like Vercel, Netlify, or your preferred cloud platform.
