import { defineChain } from "viem";

// GIWA Sepolia — confirmed from docs.giwa.io/get-started/connect-to-giwa
// Both RPCs are rate-limited and explicitly "not suitable for production use."
export const giwaSepolia = defineChain({
  id: 91342,
  name: "GIWA Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://sepolia-rpc.giwa.io/"] },
  },
  blockExplorers: {
    default: { name: "GIWA Sepolia Explorer", url: "https://sepolia-explorer.giwa.io" },
  },
  testnet: true,
});

// Deployed contract addresses (GIWA Sepolia) — see broadcast/Deploy.s.sol/91342/run-latest.json
export const CONTRACTS = {
  demoUSD: "0x650006C231f62F261360b06090389707471A566c",
  router: "0x34b9d4e2F6bD0058ABE40E988173b47772b1383c",
  dojangScroll: "0xd5077b67dcb56caC8b270C7788FC3E6ee03F17B9",
} as const;

// keccak256("dojang.dojangattesterids.upbitkorea") — confirmed verbatim against
// docs.giwa.io/giwa-ecosystem/dojang/verified-address raw source.
export const UPBIT_KOREA_ATTESTER_ID =
  "0xd99b42e778498aa3c9c1f6a012359130252780511687a35982e8e52735453034" as const;
