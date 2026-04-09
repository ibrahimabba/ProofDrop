# Deploying ProofDrop Smart Contract

## Prerequisites
- Install Aptos CLI: https://aptos.dev/tools/install-cli/
- Get testnet APT tokens from: https://aptoslabs.com/testnet-faucet

## Steps

### 1. Initialize Aptos Account
```bash
cd contract
aptos init --network testnet
```
This creates `.aptos/config.yaml` with your account details.

### 2. Fund Your Account
Visit https://aptoslabs.com/testnet-faucet and paste your address to get test tokens.

### 3. Compile the Contract
```bash
aptos move compile
```
Check for any errors. Should output "Success".

### 4. Publish the Contract
```bash
aptos move publish --named-addresses proofdrop=$(aptos config show-profiles --profile default | grep 'account' | awk '{print $2}')
```

Or manually:
```bash
aptos move publish --named-addresses proofdrop=0xYOUR_ADDRESS_HERE
```

### 5. Copy the Module Address
After successful deployment, copy your account address.

### 6. Update Next.js Environment
Create `.env.local` in the project root:
```
NEXT_PUBLIC_MODULE_ADDRESS=0xYOUR_ADDRESS_HERE
```

### 7. Restart the Dev Server
```bash
npm run dev
```

## Verify Deployment
1. Visit https://explorer.aptoslabs.com/?network=testnet
2. Search for your address
3. Go to "Modules" tab
4. You should see `proofdrop::proof_store`

## Test On-Chain Storage
1. Connect your Petra wallet in the app
2. Toggle "Store proof on-chain"
3. Upload a file
4. Click the transaction hash to see it on Aptos Explorer

## Mainnet Deployment
```bash
aptos init --network mainnet
aptos move publish --named-addresses proofdrop=$(aptos config show-profiles --profile mainnet | grep 'account' | awk '{print $2}')
```

Update `.env.local`:
```
NEXT_PUBLIC_MODULE_ADDRESS=0xYOUR_MAINNET_ADDRESS
```

And update `src/lib/aptos.ts`:
```typescript
export const APTOS_NETWORK = Network.MAINNET;
```
