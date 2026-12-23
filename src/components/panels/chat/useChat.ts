import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@/config/constants';
import { askAssistant } from '@/services/chatService';
import { NotConfiguredError } from '@/services/http/errors';

export interface ChatMessage {
  id: number;
  from: 'user' | 'assistant';
  text: string;
}

/** 'unavailable' = no assistant is connected (VITE_CHAT_API_URL is empty). */
export type ChatStatus = 'idle' | 'waiting' | 'failed' | 'unavailable';

/** One conversation, kept in memory only: nothing typed here is stored in the browser. */
export function useChat(locale: Locale, domain: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>('idle');
  const conversationId = useRef<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(0);

  useEffect(
    () => () => {
      request.current?.abort();
    },
    [],
  );

  const add = (from: ChatMessage['from'], text: string) => {
    const id = nextId.current++;
    setMessages((current) => [...current, { id, from, text }]);
  };

  const ask = async (message: string) => {
    const controller = new AbortController();
    request.current = controller;
    setStatus('waiting');
    try {
      const answer = await askAssistant(
        { message, locale, domain, conversationId: conversationId.current },
        { signal: controller.signal },
      );
      if (controller.signal.aborted) return;
      conversationId.current = answer.conversationId ?? conversationId.current;
      add('assistant', answer.reply);
      setStatus('idle');
    } catch (error) {
      if (controller.signal.aborted) return;
      setStatus(error instanceof NotConfiguredError ? 'unavailable' : 'failed');
    } finally {
      if (request.current === controller) request.current = null;
    }
  };

  return {
    messages,
    status,
    /** Sends a question; false if it is empty or an answer is still on its way. */
    send: (text: string): boolean => {
      const message = text.trim();
      if (!message || request.current) return false;
      add('user', message);
      void ask(message);
      return true;
    },
    /** Asks the last question again after a failure. */
    retry: () => {
      const last = messages.filter((message) => message.from === 'user').at(-1);
      if (last && !request.current) void ask(last.text);
    },
    reset: () => {
      request.current?.abort();
      request.current = null;
      conversationId.current = null;
      setMessages([]);
      setStatus('idle');
    },
  };
}
