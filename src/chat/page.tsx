import { useEffect, useMemo, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ExtUserProvider } from "@aomi-labs/react";
import { AomiFrame } from "@/frame/aomi-frame";
import { WidgetShell } from "@/frame/widget-shell";
import { ShellTransportProvider } from "@/account/transport";
import { AomiWalletKitContextProvider } from "@/wallet/context";
import type { WalletAccountMenuOptions } from "@/account/account-menu-types";
import { ORIGIN, SyntheticBackend, type Outcome } from "../mock/backend";
import { routes } from "../mock/routes";
import { script, seed } from "../mock/story";
import { useSyntheticWallet } from "../mock/wallet";
import { MockBar, WalletPrompt } from "./mock-bar";

const params = new URLSearchParams(location.search);
export const backend = new SyntheticBackend(script);
backend.routes.push(routes);
if (params.has("fast")) backend.pace = 0.02;
Object.assign(window, { atlas: { backend } });
// Settings and the Library use the page's own fetch; route Aomi's origin here too.
const network = window.fetch.bind(window);
window.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input), ORIGIN);
  return url.origin === ORIGIN || url.origin === location.origin ? backend.fetch(input, init) : network(input, init);
};
const seeded = seed(backend);
const queries = new QueryClient();

export function ChatPage() {
  const [thread, setThread] = useState<string>();
  const [outcome, setOutcome] = useState<Outcome>("confirm");
  const [connected, setConnected] = useState(true);
  const [signedIn, setSignedIn] = useState(true);
  const { kit, request } = useSyntheticWallet({ connected, signedIn });
  useEffect(() => { void seeded.then((session) => setThread(params.get("chat") === "new" ? "" : (params.get("chat") ?? session.id))); }, []);
  backend.outcome = outcome;
  return (
    <div className="bg-aomi-surface-2 flex h-dvh flex-col">
      <MockBar {...{ outcome, setOutcome, connected, setConnected, signedIn, setSignedIn }} />
      <div className="relative min-h-0 flex-1">
        {thread !== undefined && (
          <QueryClientProvider client={queries}>
            <ExtUserProvider><AomiWalletKitContextProvider value={kit}>
              <Product initialThreadId={thread || undefined} signedIn={signedIn} />
            </AomiWalletKitContextProvider></ExtUserProvider>
          </QueryClientProvider>
        )}
      </div>
      <WalletPrompt request={request} />
    </div>
  );
}

function Product({ initialThreadId, signedIn }: { initialThreadId?: string; signedIn: boolean }) {
  const [menu, setMenu] = useState<WalletAccountMenuOptions>();
  const clientOptions = useMemo(() => ({ fetch: backend.fetch as typeof fetch, guest: false as const, logger: { debug: () => undefined } }), []);
  return (
    <ShellTransportProvider baseUrl={ORIGIN}>
      <AomiFrame.Root
        backendUrl={ORIGIN} accountSessionAvailable clientOptions={clientOptions} initialThreadId={initialThreadId}
        persistThread={false} width="100%" height="100%" walletPosition="footer" walletFamilies={["evm"]} walletConnectLabel="Sign in" walletAccountMenu={menu}
        className="rounded-none shadow-none" key={String(signedIn)}
        products={null}
      >
        <WidgetShell onAccountMenuChange={setMenu} features={{ library: false }} showHeader showSidebar showNetwork={false} />
        <AomiFrame.Composer withControl controlBarProps={{ hideApiKey: true }} />
      </AomiFrame.Root>
    </ShellTransportProvider>
  );
}
