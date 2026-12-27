import { describe, expect, it, vi } from 'vitest';
import { EMPTY_CONTACT, sendContactMessage, validateContact } from './contactService';
import { NotConfiguredError } from './http/errors';

const VALID = { ...EMPTY_CONTACT, email: 'name@example.com', terms: true };
const DETAILS = { locale: 'en', requestId: 'id-1', website: '' } as const;

describe('contact form', () => {
  it('asks for the email, marked * in the design, and the terms', () => {
    expect(validateContact(EMPTY_CONTACT)).toEqual({ email: 'required', terms: 'terms' });
    expect(validateContact(VALID)).toEqual({});
    expect(validateContact({ ...VALID, email: 'name@', mobileNumber: '12' })).toEqual({
      email: 'email',
      mobileNumber: 'phone',
    });
  });

  it('posts the cleaned form to its own address', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));

    await sendContactMessage({ ...VALID, fullName: ' Test ', mobileNumber: '٤٤٠٧٦١٨٧' }, DETAILS, {
      url: 'https://forms.example.com/contact',
      fetchImpl,
    });

    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe('https://forms.example.com/contact');
    expect(JSON.parse(init?.body as string)).toEqual({
      fullName: 'Test',
      email: 'name@example.com',
      mobileNumber: '44076187',
      comments: '',
      acceptedTerms: true,
      ...DETAILS,
    });
  });

  it('says so when no backend is configured', async () => {
    await expect(sendContactMessage(VALID, DETAILS)).rejects.toThrow(NotConfiguredError);
  });
});
