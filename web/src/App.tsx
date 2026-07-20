import { useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseUnits, formatUnits, isAddress, type Address } from "viem";

import { CONTRACTS, UPBIT_KOREA_ATTESTER_ID } from "./chain";
import { dojangScrollAbi } from "./abis/IDojangScroll";
import { demoUSDAbi } from "./abis/DemoUSD";
import { verifiedTransferRouterAbi } from "./abis/VerifiedTransferRouter";
import { HomewardMark } from "./HomewardMark";
import "./index.css";

function useIsVerified(address: Address) {
  const { data, isLoading } = useReadContract({
    address: CONTRACTS.dojangScroll,
    abi: dojangScrollAbi,
    functionName: "isVerified",
    args: [address, UPBIT_KOREA_ATTESTER_ID],
  });
  return { isVerified: Boolean(data), isLoading };
}

function ConnectBar() {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected && address) {
    return (
      <div className="connect-bar">
        <span className="address">{address.slice(0, 6)}…{address.slice(-4)}</span>
        <button className="ghost" onClick={() => disconnect()}>Disconnect</button>
      </div>
    );
  }

  return (
    <div className="connect-bar">
      <button
        className="primary"
        disabled={isPending}
        onClick={() => connect({ connector: connectors[0] })}
      >
        {isPending ? "Connecting…" : "Connect wallet"}
      </button>
    </div>
  );
}

function VerificationStatus({ isVerified, isLoading }: { isVerified: boolean; isLoading: boolean }) {
  if (isLoading) return <div className="status-card loading">Checking Upbit verification…</div>;

  if (isVerified) {
    return (
      <div className="status-card good">
        <span className="dot" /> Upbit-verified — you can send
      </div>
    );
  }

  return (
    <div className="status-card warn">
      <span className="dot" /> Not Upbit-verified yet
      <p>
        Sending is gated on a live Dojang Verified Address attestation from Upbit Korea.
        Complete Upbit KYC and try again — this app never collects identity info itself.
      </p>
    </div>
  );
}

function Balance({ address }: { address: Address }) {
  const { data: balance } = useReadContract({
    address: CONTRACTS.demoUSD,
    abi: demoUSDAbi,
    functionName: "balanceOf",
    args: [address],
  });

  return (
    <div className="balance">
      <span className="label">hUSD balance</span>
      <span className="value">{balance !== undefined ? formatUnits(balance, 18) : "…"}</span>
    </div>
  );
}

function MintTestTokens({ address }: { address: Address }) {
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  return (
    <button
      className="ghost"
      disabled={isPending || isConfirming}
      onClick={() =>
        writeContract({
          address: CONTRACTS.demoUSD,
          abi: demoUSDAbi,
          functionName: "mint",
          args: [address, parseUnits("100", 18)],
        })
      }
    >
      {isPending || isConfirming ? "Minting…" : "Mint 100 test hUSD"}
    </button>
  );
}

function SendForm({ address, isVerified }: { address: Address; isVerified: boolean }) {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");

  const { data: allowance } = useReadContract({
    address: CONTRACTS.demoUSD,
    abi: demoUSDAbi,
    functionName: "allowance",
    args: [address, CONTRACTS.router],
  });

  const { writeContract: writeApprove, data: approveHash, isPending: approvePending } = useWriteContract();
  const { isLoading: approveConfirming } = useWaitForTransactionReceipt({ hash: approveHash });

  const { writeContract: writeSend, data: sendHash, isPending: sendPending, error: sendError } = useWriteContract();
  const { isLoading: sendConfirming, isSuccess: sendSuccess } = useWaitForTransactionReceipt({ hash: sendHash });

  const parsedAmount = amount ? parseUnits(amount, 18) : 0n;
  const needsApproval = allowance === undefined || (parsedAmount > 0n && allowance < parsedAmount);
  const recipientValid = isAddress(recipient);
  const formValid = isVerified && recipientValid && parsedAmount > 0n;

  return (
    <div className="send-form">
      <p className="eyebrow">Send</p>
      <h2>Send a verified transfer</h2>

      <label>
        Recipient address
        <input
          placeholder="0x…"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          disabled={!isVerified}
        />
      </label>
      <label>
        Amount (hUSD)
        <input
          placeholder="0.00"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={!isVerified}
        />
      </label>

      {needsApproval ? (
        <button
          className="primary"
          disabled={approvePending || approveConfirming || !formValid}
          onClick={() =>
            writeApprove({
              address: CONTRACTS.demoUSD,
              abi: demoUSDAbi,
              functionName: "approve",
              args: [CONTRACTS.router, parsedAmount],
            })
          }
        >
          {approvePending || approveConfirming ? "Approving…" : "Approve router"}
        </button>
      ) : (
        <button
          className="primary"
          disabled={sendPending || sendConfirming || !formValid}
          onClick={() =>
            writeSend({
              address: CONTRACTS.router,
              abi: verifiedTransferRouterAbi,
              functionName: "send",
              args: [
                CONTRACTS.demoUSD,
                recipient as Address,
                parsedAmount,
                "0x0000000000000000000000000000000000000000000000000000000000000000",
              ],
            })
          }
        >
          {sendPending || sendConfirming ? "Sending…" : "Send"}
        </button>
      )}

      {!isVerified && (
        <p className="feedback muted">Complete Upbit verification above before sending.</p>
      )}
      {sendSuccess && <p className="feedback good">Sent — check the explorer for the transaction.</p>}
      {sendError && (
        <p className="feedback bad">
          {sendError.message.includes("NotVerified")
            ? "Blocked: this wallet isn't Upbit-verified."
            : "Transaction failed — see console for details."}
        </p>
      )}
    </div>
  );
}

function App() {
  const { address, isConnected } = useAccount();

  return (
    <div className="page">
      <header>
        <div className="brand">
          <HomewardMark size={36} />
          <span className="wordmark">Home<span className="accent">ward</span></span>
        </div>
        <ConnectBar />
      </header>

      {isConnected && address ? (
        <Connected address={address} />
      ) : (
        <main>
          <p className="intro">Connect a wallet on GIWA Sepolia to send a Dojang-verified transfer.</p>
        </main>
      )}
    </div>
  );
}

function Connected({ address }: { address: Address }) {
  const { isVerified, isLoading } = useIsVerified(address);

  return (
    <main>
      <section>
        <p className="eyebrow">Status</p>
        <VerificationStatus isVerified={isVerified} isLoading={isLoading} />
      </section>

      <section>
        <p className="eyebrow">Wallet</p>
        <Balance address={address} />
        <MintTestTokens address={address} />
      </section>

      <SendForm address={address} isVerified={isVerified} />
    </main>
  );
}

export default App;
