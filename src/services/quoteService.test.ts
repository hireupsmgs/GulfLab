import { describe, expect, it, vi } from 'vitest';
import { createRequestId } from './enquiry';
import { HttpError, NotConfiguredError } from './http/errors';
import { EMPTY_QUOTE, sendQuoteRequest, validateQuote } from './quoteService';

const VALID = {
  ...EMPTY_QUOTE,
  serviceLocation: 'doha',
  email: 'name@example.com',
  enquiryType: 'drilling',
  terms: true,
};
const DETAILS = { locale: 'en', requestId: 'id-1', website: '' } as const;
const URL = 'https://forms.example.com/quote';

describe('validateQuote', () => {
  it('asks for the fields marked * in the design and the terms', () => {
    expect(validateQuote(EMPTY_QUOTE)).toEqual({
      serviceLocation: 'required',
      email: 'required',
      enquiryType: 'required',
      terms: 'terms',
    });
    expect(validateQuote(VALID)).toEqual({});
  });

  it.each(['name', 'name@', 'a b@example.com'])('rejects the email "%s"', (email) => {
    expect(validateQuote({ ...VALID, email })).toEqual({ email: 'email' });
  });

  it('checks a phone number only when one is given', () => {
    for (const mobileNumber of ['+974 4407 6187', '(974) 4407-6187', '٤٤٠٧٦١٨٧']) {
      expect(validateQuote({ ...VALID, mobileNumber })).toEqual({});
    }
    for (const mobileNumber of ['12', 'call me', '+974 4407 6187 0000 0000']) {
      expect(validateQuote({ ...VALID, mobileNumber })).toEqual({ mobileNumber: 'phone' });
    }
  });
});

describe('sendQuoteRequest', () => {
  it('posts the cleaned form once, without cookies', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));

    await sendQuoteRequest({ ...VALID, fullName: ' Test ', mobileNumber: '٤٤٠٧٦١٨٧' }, DETAILS, {
      url: URL,
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe(URL);
    expect(init).toMatchObject({ method: 'POST', credentials: 'omit' });
    expect(JSON.parse(init?.body as string)).toEqual({
      fullName: 'Test',
      serviceLocation: 'doha',
      mobileNumber: '44076187',
      email: 'name@example.com',
      serviceIndustry: '',
      enquiryType: 'drilling',
      comments: '',
      acceptedTerms: true,
      ...DETAILS,
    });
  });

  it('never retries a failure: that could send the enquiry twice', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }));

    await expect(sendQuoteRequest(VALID, DETAILS, { url: URL, fetchImpl })).rejects.toThrow(
      HttpError,
    );
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('says so when no backend is configured', async () => {
    await expect(sendQuoteRequest(VALID, DETAILS)).rejects.toThrow(NotConfiguredError);
  });

  it('gives every enquiry its own id', () => {
    expect(createRequestId()).toMatch(/^[0-9a-f]{32}$/);
    expect(createRequestId()).not.toBe(createRequestId());
  });
});
