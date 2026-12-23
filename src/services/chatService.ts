import { z } from 'zod';
import type { Locale } from '@/config/constants';
import { env } from '@/config/env';
import { InvalidResponseError, NotConfiguredError } from './http/errors';
import { postJson, type PostJsonOptions } from './http/httpClient';

export interface ChatQuestion {
  message: string;
  locale: Locale;
  /** Selected knowledge domain, or null for all of them. */
  domain: string | null;
  /** From the previous answer, so the assistant remembers the conversation. */
  conversationId: string | null;
}

const answerSchema = z.object({
  reply: z.string().trim().min(1),
  conversationId: z.string().min(1).nullish(),
});

export type ChatAnswer = z.infer<typeof answerSchema>;

export interface AskOptions extends Partial<PostJsonOptions> {
  /** Defaults to VITE_CHAT_API_URL. */
  url?: string;
}

/** Longest question the input accepts. */
export const CHAT_MAX_LENGTH = 2000;

/** Written answers take longer than ordinary requests. */
const CHAT_TIMEOUT_MS = 60_000;

/**
 * Asks the assistant (request and answer: docs/FORMS_AND_CHAT_API.md). The answer is shown as
 * plain text. Rejects with NotConfiguredError while there is no backend address.
 */
export async function askAssistant(
  question: ChatQuestion,
  { url = env.chatApiUrl, timeoutMs = CHAT_TIMEOUT_MS, ...http }: AskOptions = {},
): Promise<ChatAnswer> {
  if (!url) throw new NotConfiguredError();
  const answer = answerSchema.safeParse(await postJson(url, question, { ...http, timeoutMs }));
  if (!answer.success) throw new InvalidResponseError('Unexpected chat answer');
  return answer.data;
}
