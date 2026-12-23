import { describe, expect, it, vi } from 'vitest';
import { askAssistant } from './chatService';
import { InvalidResponseError, NotConfiguredError, TimeoutError } from './http/errors';

const URL = 'https://chat.example.com/ask';
const QUESTION = { message: 'Hi', locale: 'en', domain: null, conversationId: null } as const;
const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });

describe('askAssistant', () => {
  it('posts the question and returns the checked answer', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(json({ reply: 'Hello', conversationId: 'c1', internal: 'x' }));

    await expect(askAssistant(QUESTION, { url: URL, fetchImpl })).resolves.toEqual({
      reply: 'Hello',
      conversationId: 'c1',
    });
    expect(JSON.parse(fetchImpl.mock.calls[0]?.[1]?.body as string)).toEqual(QUESTION);
  });

  it.each([{}, { reply: '' }, { reply: 5 }, null])('rejects the answer %j', async (body) => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(json(body));

    await expect(askAssistant(QUESTION, { url: URL, fetchImpl })).rejects.toThrow(
      InvalidResponseError,
    );
  });

  it('gives up after the time limit', async () => {
    const fetchImpl: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new Error('aborted'));
        });
      });

    await expect(askAssistant(QUESTION, { url: URL, fetchImpl, timeoutMs: 5 })).rejects.toThrow(
      TimeoutError,
    );
  });

  it('says so when no assistant is configured', async () => {
    await expect(askAssistant(QUESTION)).rejects.toThrow(NotConfiguredError);
  });
});
