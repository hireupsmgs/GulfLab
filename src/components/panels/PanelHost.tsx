import { lazy, Suspense, useState } from 'react';
import { usePanel } from '@/hooks/usePanel';

const ChatPanel = lazy(async () => ({ default: (await import('./chat/ChatPanel')).ChatPanel }));
const QuotePanel = lazy(async () => ({ default: (await import('./quote/QuotePanel')).QuotePanel }));

/**
 * The quote form and the chat. Their code loads when first opened. After that they stay mounted,
 * so a half-filled form or a conversation survives closing the panel and switching the language.
 */
export function PanelHost() {
  const { panel, close } = usePanel();
  const [used, setUsed] = useState({ chat: false, quote: false });
  if (panel && !used[panel]) setUsed({ ...used, [panel]: true });

  return (
    <Suspense fallback={null}>
      {used.chat && <ChatPanel open={panel === 'chat'} onClose={close} />}
      {used.quote && <QuotePanel open={panel === 'quote'} onClose={close} />}
    </Suspense>
  );
}
