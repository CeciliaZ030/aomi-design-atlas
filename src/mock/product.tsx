/** The one synthetic Aomi both pages run: backend, wallet, providers, frame. */
import { useMemo, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AomiRuntimeProvider, ExtUserProvider } from "@aomi-labs/react";
import { AomiFrame } from "@/frame/aomi-frame";
import { useRuntimeAccount } from "@/frame/runtime-account";
import { WidgetStorageProvider } from "@/lib/widget-storage";
import { ScheduledProvider } from "@/scheduled/frame";
import { ActivityPanelProvider } from "@/sidebar/activity/activity-panel-context";
import { WidgetScope } from "@/ui/widget-scope";
import { WalletPicker } from "@/wallet/picker/wallet-picker";
import { WalletPickerProvider } from "@/wallet/picker/wallet-picker-context";
import { useActionCapabilities, useCommitCapabilities } from "@/wallet/use-action-capabilities";
import { ShellTransportProvider } from "@/account/transport";
import { AomiWalletKitContextProvider } from "@/wallet/context";
import type { AomiWalletKit } from "@/wallet/types";
import type { WalletAccountMenuOptions } from "@/account/account-menu-types";
import { ORIGIN, SyntheticBackend } from "./backend";
import { routes } from "./routes";
import { script } from "./story";
import { PageTheme } from "./theme";

export const backend = new SyntheticBackend(script);
backend.routes.push(routes);
// Settings and the Library use the page's own fetch; route Aomi's origin here too.
const network = window.fetch.bind(window);
window.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : String(input), ORIGIN);
  return url.origin === ORIGIN || url.origin === location.origin ? backend.fetch(input, init) : network(input, init);
};
Object.assign(window, { atlas: { backend } });
const queries = new QueryClient();

export function Synthetic({ kit, children }: { kit: AomiWalletKit; children: ReactNode }) {
  return (
    <QueryClientProvider client={queries}><ExtUserProvider><AomiWalletKitContextProvider value={kit}>
      <ShellTransportProvider baseUrl={ORIGIN}><PageTheme />{children}</ShellTransportProvider>
    </AomiWalletKitContextProvider></ExtUserProvider></QueryClientProvider>
  );
}

const quiet = { debug: () => undefined };
/** Production's runtime with no shell, so one chat part can stand on its own. */
export function Runtime({ thread, children }: { thread: string; children: ReactNode }) {
  const clientOptions = useMemo(() => ({ fetch: backend.fetch as typeof fetch, guest: false as const, logger: quiet }), []);
  const account = useRuntimeAccount(), actions = useActionCapabilities(), commits = useCommitCapabilities();
  return (
    <WidgetStorageProvider scope={{ backendUrl: ORIGIN, agentScope: undefined, principal: "registry" }}>
      <AomiRuntimeProvider backendUrl={ORIGIN} accountSessionAvailable initialThreadId={thread} persistThread={false} {...{ account, actions, commits, clientOptions }}>
        <WidgetScope><WalletPickerProvider><ActivityPanelProvider><ScheduledProvider viewer={undefined} restoring={false}>{children}</ScheduledProvider></ActivityPanelProvider><WalletPicker /></WalletPickerProvider></WidgetScope>
      </AomiRuntimeProvider>
    </WidgetStorageProvider>
  );
}

/** Production's own frame and runtime around whatever part of Aomi goes in. */
export function Frame({ children, thread, sidebar = false, menu }: { children: ReactNode; thread?: string; sidebar?: boolean; menu?: WalletAccountMenuOptions }) {
  const clientOptions = useMemo(() => ({ fetch: backend.fetch as typeof fetch, guest: false as const, logger: { debug: () => undefined } }), []);
  return (
    <AomiFrame.Root
      backendUrl={ORIGIN} accountSessionAvailable clientOptions={clientOptions} initialThreadId={thread} persistThread={false}
      width="100%" height="100%" portfolio="api" walletPosition="footer" walletFamilies={["evm"]} walletConnectLabel="Sign in" walletAccountMenu={menu}
      showSidebar={sidebar} className="rounded-none shadow-none" products={null}
    >{children}</AomiFrame.Root>
  );
}
