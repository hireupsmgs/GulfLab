import { lazy, Suspense, useState } from 'react';
import { usePanel } from '@/hooks/usePanel';
import { VIEW_CODE } from '@/hooks/usePreload';

const ChatPanel = lazy(async () => ({ default: (await VIEW_CODE.chat()).ChatPanel }));
const ContactPanel = lazy(async () => ({
  default: (await VIEW_CODE.contact()).ContactPanel,
}));
const QuotePanel = lazy(async () => ({ default: (await VIEW_CODE.quote()).QuotePanel }));

/**
 * The quote form, the contact form and the chat. Their code loads when first needed. After that they stay mounted,
 * so a half-filled form or a conversation survives closing the panel and switching the language.
 */
export function PanelHost() {
  const { panel, close } = usePanel();
  const [used, setUsed] = useState({ chat: false, contact: false, quote: false });
  if (panel && !used[panel]) setUsed({ ...used, [panel]: true });

  return (
    <Suspense fallback={null}>
      {used.chat && <ChatPanel open={panel === 'chat'} onClose={close} />}
      {used.contact && <ContactPanel open={panel === 'contact'} onClose={close} />}
      {used.quote && <QuotePanel open={panel === 'quote'} onClose={close} />}
    </Suspense>
  );
}
