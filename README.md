# Base Counter Mini

A compact Base Sepolia counter starter with Foundry and React.

Includes:

- a Solidity `Counter` smart contract
- Foundry tests and deploy script
- a small React/Vite frontend using `viem`

It follows the Base docs flow for deploying contracts and connecting a frontend:
https://docs.base.org/get-started/base

## Prerequisites

- Node.js
- Foundry
- A wallet with Base Sepolia ETH

## Setup

```bash
npm install
npm --prefix web install
git submodule update --init --recursive
cp .env.example .env
```

## Test and Build

```bash
npm test
npm run build
```

## Deploy to Base Sepolia

Import a deployer wallet into Foundry:

```bash
cast wallet import deployer --interactive
```

Deploy:

```bash
npm run deploy:base-sepolia
```

After deployment, copy the contract address into `web/src/config.ts`.

## Run the App

```bash
npm run dev
```

Open the local URL, connect your wallet, switch to Base Sepolia, and use the counter.
