import { useEffect, useState } from "react";
import { AomiFrame } from "@/frame/aomi-frame";
import { WidgetShell } from "@/frame/widget-shell";
import type { WalletAccountMenuOptions } from "@/account/account-menu-types";
import type { Outcome } from "../mock/backend";
import { backend, Frame, Synthetic } from "../mock/product";
import { seed } from "../mock/story";
import { useSyntheticWallet } from "../mock/wallet";
import { MockBar, WalletPrompt } from "./mock-bar";

const params = new URLSearchParams(location.search);
if (params.has("fast")) backend.pace = 0.02;
const seeded = seed(backend);

export function ChatPage() {
  const [thread, setThread] = useState<string>();
  const [outcome, setOutcome] = useState<Outcome>("confirm");
  const [connected, setConnected] = useState(true);
  const [menu, setMenu] = useState<WalletAccountMenuOptions>();
  const { kit, request } = useSyntheticWallet({ connected, signedIn: true });
  useEffect(() => { void seeded.then((session) => setThread(params.get("chat") === "new" ? "" : (params.get("chat") ?? session.id))); }, []);
  backend.outcome = outcome;
  return (
    <div className="bg-aomi-surface-2 flex h-dvh flex-col">
      <MockBar {...{ outcome, setOutcome, connected, setConnected }} />
      <div className="relative min-h-0 flex-1">
        {thread !== undefined && (
          <Synthetic kit={kit}>
            <Frame thread={thread || undefined} sidebar menu={menu}>
              <WidgetShell onAccountMenuChange={setMenu} features={{ library: false }} showHeader showSidebar showNetwork={false} />
              <AomiFrame.Composer withControl controlBarProps={{ hideApiKey: true }} />
            </Frame>
          </Synthetic>
        )}
      </div>
      <WalletPrompt request={request} />
    </div>
  );
}
