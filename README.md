# Homeward

Stablecoin remittances for Korea → Vietnam, gated by Upbit's on-chain KYC attestation (Dojang) on GIWA.

GASOK application (DeFi/RWA + GIWA-Native tracks). See the project's scope doc, pitch deck, and security model for full context.

## What's here

- `src/VerifiedTransferRouter.sol` — the core contract. Routes an ERC-20 transfer from a Dojang-verified sender to a recipient. Never holds a balance — pure pass-through, gated on `IDojangScroll.isVerified()`, fails closed on any revert or ambiguity.
- `src/interfaces/IDojangScroll.sol` — verbatim interface from [GIWA's Dojang docs](https://docs.giwa.io/giwa-ecosystem/dojang/verified-address).
- `src/mocks/DemoUSD.sol` — freely mintable mock stablecoin, **testnet demo only**. The real stablecoin decision (bridge an existing token vs. issue our own) is still open.
- `test/VerifiedTransferRouter.t.sol` — unit tests, including a mock `DojangScroll` for testing both the verified and unverified paths without a testnet fork.
- `script/Deploy.s.sol` — deploys `DemoUSD` + `VerifiedTransferRouter` to GIWA Sepolia.

## Network

GIWA Sepolia testnet, confirmed from [docs.giwa.io](https://docs.giwa.io/get-started/connect-to-giwa):

| Parameter | Value |
|---|---|
| Chain ID | `91342` |
| RPC | `https://sepolia-rpc.giwa.io/` |
| Faucet | `https://faucet.giwa.io/` (0.005 ETH/24h) or `https://faucet.lambda256.io/giwa-sepolia` (0.01 ETH/24h) |
| Explorer | `https://sepolia-explorer.giwa.io` |
| DojangScroll / OnchainVerifier | `0xd5077b67dcb56caC8b270C7788FC3E6ee03F17B9` |

Both RPC endpoints are rate-limited and explicitly "not suitable for production use" per GIWA's own docs.

## Usage

```shell
forge build
forge test -vv
```

### Deploy to GIWA Sepolia

```shell
cp .env.example .env   # fill in PRIVATE_KEY
forge script script/Deploy.s.sol --rpc-url giwa_sepolia --broadcast
```

## Security model

Governing rule: minimize custody, minimize privileged control, maximize what's provable on-chain.

- **No custody, ever** — `VerifiedTransferRouter` never holds a balance beyond the same transaction.
- **Fail closed** — any revert, false, or ambiguous result from the Dojang verifier call blocks the send.
- **No admin, no pause, no upgrade path** — the router is immutable by design. If a future contract genuinely needs privileged functions, they go behind the team's multisig (GIWA has a Safe contract pre-deployed at a known address), not a single key.

Full threat model lives in the project's security model doc (not in this repo — see the team's working docs).

## Open dependencies

- Which stablecoin actually settles Homeward transfers (bridge USDC/USDT vs. issue a KRW-pegged token) — unresolved, tracked with the GASOK/GIWA team.
- Whether a public ERC-4337 bundler already services chain `91342`, or whether Homeward needs to run its own paymaster against the pre-deployed EntryPoint contracts.
