# Quote form, contact form and chat: what the backend must provide

The website side is finished, but **none of these services exists yet**. The addresses and formats below are
the website's proposal, not an existing API. If the backend team prefers other names, only
`src/services/enquiry.ts` (both forms), `quoteService.ts`, `contactService.ts` and `chatService.ts` in
the same folder need to change.

| Variable               | Used by      | While it is empty                                                         |
| ---------------------- | ------------ | ------------------------------------------------------------------------- |
| `VITE_QUOTE_API_URL`   | Quote form   | The form says online submission isn't available and offers a filled email |
| `VITE_CONTACT_API_URL` | Contact form | The same as the quote form                                                |
| `VITE_CHAT_API_URL`    | Chat         | The chat says it isn't connected and shows the contact details            |

All are full `https://` URLs and are **public**: never put a key in them. After changing one, rebuild
and run `npm run nginx:config` (its origin is added to the CSP `connect-src`). If the API is on another
domain, it must allow the site with CORS (`POST`, header `Content-Type`). Requests carry no cookies.

## Quote form: `POST {VITE_QUOTE_API_URL}`

```json
{
  "fullName": "",
  "serviceLocation": "doha",
  "mobileNumber": "+974 4407 6187",
  "email": "name@example.com",
  "serviceIndustry": "construction",
  "enquiryType": "drilling",
  "comments": "",
  "acceptedTerms": true,
  "locale": "en",
  "requestId": "584b5b16f480abe346eef8087cee290d",
  "website": ""
}
```

- Required: `serviceLocation`, `email`, `enquiryType`, `acceptedTerms`. Others may be `""`.
- Option ids are in `src/content/<locale>/tools.json` and are the same in both languages.
- Any `2xx` answer means "accepted"; the body is ignored. Anything else shows a general error.
- The site never repeats a request by itself. If the visitor tries again unchanged, `requestId` is the
  same: **ignore an id that was already processed**.

The server must also:

1. Validate every field again and limit lengths (name 100, phone 25, email 254, comments 2000).
2. Drop the enquiry when `website` isn't empty (a hidden field only bots fill in).
3. Limit requests per visitor, and add a CAPTCHA if spam appears.
4. Escape the text in emails and admin screens, and keep mail credentials on the server.

## Contact form: `POST {VITE_CONTACT_API_URL}`

```json
{
  "fullName": "",
  "email": "name@example.com",
  "mobileNumber": "+974 4407 6187",
  "comments": "",
  "acceptedTerms": true,
  "locale": "en",
  "requestId": "584b5b16f480abe346eef8087cee290d",
  "website": ""
}
```

Required: `email` and `acceptedTerms`. Answers, repeats and the server's own checks are the same as for
the quote form.

## Chat: `POST {VITE_CHAT_API_URL}`

```json
{ "message": "…", "locale": "en", "domain": "calibration", "conversationId": null }
```

`domain` is the chosen knowledge domain, or `null` for all. The answer:

```json
{ "reply": "Plain text", "conversationId": "c1" }
```

- `reply` is shown as plain text (line breaks kept, HTML not interpreted).
- `conversationId` is optional; if sent, it comes back with the next question.
- The site waits up to 60 seconds, then offers "Try again".

The server must call the AI provider itself, so its key never reaches the browser. It must also limit
message length (2000) and requests per visitor, and treat every message as untrusted.

## Not connected yet

The microphone, "Attach Sample Spec" and "Enhance Spec" buttons are shown as designed but disabled
with a "Coming soon" note. Voice also needs `microphone=(self)` in `deploy/securityHeaders.ts`;
attachments need a server that checks file type and size and scans for viruses.

## Trying it locally

The development server includes stand-ins that store nothing:

```sh
VITE_QUOTE_API_URL=http://localhost:5173/__mock-api/quote
VITE_CONTACT_API_URL=http://localhost:5173/__mock-api/contact
VITE_CHAT_API_URL=http://localhost:5173/__mock-api/chat
```

`/__mock-api/__scenario/fail-503` switches to failures, `/__mock-api/__scenario/normal` back.
