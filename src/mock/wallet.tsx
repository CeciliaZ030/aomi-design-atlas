/** The synthetic wallet kit: production's own interface, with no wallet behind it. */
import { useCallback, useMemo, useState } from "react";
import type { AomiWalletKit } from "@/wallet/types";
import { base, mainnet, arbitrum } from "viem/chains";
import { USER_ID, WALLET } from "./backend";

export type WalletRequest = { title: string; lines: [string, string][]; approve: () => void; reject: () => void };
const NETWORKS = [base, mainnet, arbitrum];
const refused = () => Object.assign(new Error("User rejected the request."), { code: 4001 });
const hash = () => `0x5157${Array.from({ length: 60 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}` as const;

export function useSyntheticWallet({ connected, signedIn }: { connected: boolean; signedIn: boolean }) {
  const [request, setRequest] = useState<WalletRequest | null>(null);
  const [chainId, setChainId] = useState<number>(base.id);
  const [on, setOn] = useState(true);
  const live = connected && on;

  const ask = useCallback((title: string, lines: [string, string][]) => new Promise<void>((resolve, reject) => {
    setRequest({
      title, lines,
      approve: () => { setRequest(null); resolve(); },
      reject: () => { setRequest(null); reject(refused()); },
    });
  }), []);

  const kit = useMemo<AomiWalletKit>(() => ({
    identity: live
      ? { status: "connected", isConnected: true, address: WALLET, walletKind: "eoa", chainId, walletSource: "injected", authMethod: "wallet", primaryLabel: "Main wallet", secondaryLabel: WALLET }
      : { status: "disconnected", isConnected: false },
    isReady: true, isSwitchingChain: false,
    canConnect: true, canOpenAccountUI: false, canDisconnect: live,
    supportedChains: NETWORKS,
    supportedNetworks: { evm: NETWORKS, solana: [] },
    accounts: live ? [{ id: "synthetic", family: "evm", address: WALLET, label: "Main wallet", walletName: "Rabby", active: true, chainId }] : [],
    wallets: signedIn || live ? [{
      key: `evm:${WALLET}`, family: "evm", address: WALLET, kind: "external", chainId, walletName: "Rabby", brand: "Rabby", label: "Main wallet",
      connectionId: "synthetic", linkedWalletId: "synthetic", connected: live, linked: signedIn, operating: live, active: live, chosen: true,
      ...(live ? { state: "ready" as const } : { state: "offline" as const, reason: "disconnected" as const, pendingStep: "connect" as const }),
      actions: live ? [{ kind: "disconnect", connectionId: "synthetic" }] : [{ kind: "connect", walletKey: `evm:${WALLET}` }],
    }] : [],
    accountStatus: signedIn ? "ready" : "disabled",
    accountUser: signedIn ? { id: USER_ID, displayName: "Synthetic user", email: "user@synthetic.invalid" } : undefined,
    accountLinkedAccounts: signedIn ? [{ id: "email", provider: "email", subject: "user@synthetic.invalid", email: "user@synthetic.invalid" }] : [],
    accountWallets: signedIn ? [{ id: "synthetic", family: "evm", address: WALLET, kind: "external", linkedVia: "siwe", label: "Main wallet" } as never] : [],
    evmWallets: [
      { id: "rabby", label: "Rabby", family: "evm", kind: "evm", status: "installed", installed: true, ready: true },
      { id: "metamask", label: "MetaMask", family: "evm", kind: "evm", status: "available" },
      { id: "walletconnect", label: "WalletConnect", family: "multichain", kind: "walletconnect", status: "qr" },
    ],
    solanaWallets: [], socialLoginOptions: [],
    selectAccount: async () => undefined,
    activateWallet: async () => { setOn(true); return "active"; },
    connect: async () => setOn(true),
    connectEvmWallet: async () => { await ask("Connect to Aomi", [["Account", "Main wallet"], ["Allows", "See your address"]]); setOn(true); },
    disconnect: async () => setOn(false),
    switchChain: async (id) => setChainId(id),
    selectNetwork: async (target) => { if (target.family === "evm") setChainId(target.chainId); },
    refreshAccount: async () => undefined,
    preparePreparedEvmTransaction: async () => undefined as never,
    sendPreparedEvmTransaction: (async (payload: { chain_id: number; transaction: { to: string } }, onPhase?: (phase: string) => void) => {
      onPhase?.("awaiting_wallet");
      await ask("Confirm transaction", [["Network", "Base"], ["To", `${payload.transaction.to.slice(0, 6)}…${payload.transaction.to.slice(-4)}`], ["Network fee", "$0.01"]]);
      onPhase?.("submitting");
      return hash();
    }) as never,
    signTypedData: async () => { await ask("Sign message", [["Network", "Base"], ["Costs", "Nothing"]]); return { signature: hash() }; },
    signMessage: async () => { await ask("Sign message", [["Costs", "Nothing"]]); return { signature: hash() }; },
  }), [live, signedIn, chainId, ask]);
  return { kit, request };
}
