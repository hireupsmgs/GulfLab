import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';
import { askAssistant } from '@/services/chatService';
import { sendContactMessage } from '@/services/contactService';
import { HttpError, NotConfiguredError } from '@/services/http/errors';
import { sendQuoteRequest } from '@/services/quoteService';

vi.mock(import('@/services/quoteService'), async (original) => ({
  ...(await original()),
  sendQuoteRequest: vi.fn(),
}));
vi.mock(import('@/services/contactService'), async (original) => ({
  ...(await original()),
  sendContactMessage: vi.fn(),
}));
vi.mock(import('@/services/chatService'), async (original) => ({
  ...(await original()),
  askAssistant: vi.fn(),
}));

const LAZY = { timeout: 6_000 };
const send = vi.mocked(sendQuoteRequest);
const ask = vi.mocked(askAssistant);
const sendMessage = vi.mocked(sendContactMessage);

function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return router;
}

beforeEach(() => {
  send.mockReset();
  ask.mockReset();
  sendMessage.mockReset();
});
afterEach(() => {
  window.localStorage.clear();
});

describe('quote form', { timeout: 20_000 }, () => {
  const openForm = async (path = '/drilling?panel=quote') => {
    const router = renderApp(path);
    const dialog = await screen.findByRole('dialog', { name: 'Request to Quote' }, LAZY);
    return { router, dialog, form: within(dialog) };
  };

  const fill = async (form: Awaited<ReturnType<typeof openForm>>['form']) => {
    await userEvent.selectOptions(form.getByLabelText(/Service location/), 'doha');
    await userEvent.type(form.getByRole('textbox', { name: /Email/ }), 'name@example.com');
    await userEvent.selectOptions(form.getByLabelText(/Type of enquiry/), 'drilling');
    await userEvent.click(form.getByRole('checkbox'));
  };

  it('shows what is missing, focuses the first problem and sends nothing', async () => {
    const { form } = await openForm();

    await userEvent.click(form.getByRole('button', { name: 'Submit Enquiry' }));

    const location = form.getByLabelText(/Service location/);
    expect(location).toHaveFocus();
    expect(location).toHaveAccessibleDescription('This field is required.');
    expect(form.getByLabelText(/Full name/)).not.toHaveAttribute('aria-invalid');
    expect(send).not.toHaveBeenCalled();

    await userEvent.selectOptions(location, 'doha');
    expect(location).not.toHaveAttribute('aria-invalid');
  });

  it('sends once however often the button is pressed, then confirms', async () => {
    let finish: () => void = () => undefined;
    send.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    const { form, dialog, router } = await openForm();
    await fill(form);

    await userEvent.click(form.getByRole('button', { name: 'Submit Enquiry' }));
    await userEvent.click(form.getByRole('button', { name: 'Sending…' }));
    expect(send).toHaveBeenCalledTimes(1);

    finish();
    const thanks = await form.findByRole('heading', { name: 'Thank you' });
    await waitFor(() => {
      expect(thanks).toHaveFocus();
    });
    await userEvent.click(form.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(dialog).not.toHaveAttribute('open');
    });
    expect(router.state.location.search).toBe('');
  });

  it('keeps the text and the request id after a failure, and offers email', async () => {
    send.mockRejectedValueOnce(new HttpError(500)).mockResolvedValueOnce();
    const { form } = await openForm();
    await fill(form);

    await userEvent.click(form.getByRole('button', { name: 'Submit Enquiry' }));
    expect(await form.findByText(/couldn’t send your enquiry/)).toBeVisible();
    expect(form.getByRole('textbox', { name: /Email/ })).toHaveValue('name@example.com');
    expect(form.getByRole('link', { name: 'Send by email' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:gulflabs@mannai\.com\.qa\?subject=.*Doha/),
    );

    await userEvent.click(form.getByRole('button', { name: 'Submit Enquiry' }));
    await form.findByRole('heading', { name: 'Thank you' });
    expect(send.mock.calls[0]?.[1].requestId).toBe(send.mock.calls[1]?.[1].requestId);
  });

  it('keeps what was typed when the language is switched', async () => {
    const { form, dialog, router } = await openForm();
    await userEvent.type(form.getByLabelText(/Full name/), 'Test Person');

    await userEvent.click(form.getByRole('link', { name: 'عربي' }));

    await waitFor(() => {
      expect(router.state.location.pathname + router.state.location.search).toBe(
        '/ar/drilling?panel=quote',
      );
    }, LAZY);
    expect(await form.findByLabelText('الاسم الكامل')).toHaveValue('Test Person');
    expect(dialog).toHaveAttribute('open');
  });
});

describe('contact form', { timeout: 20_000 }, () => {
  const findForm = async (name = 'Contact with us') => {
    const dialog = await screen.findByRole('dialog', { name }, LAZY);
    return { dialog, form: within(dialog) };
  };

  it('opens over the page from a Contact link, and closing returns to that page', async () => {
    const router = renderApp('/drilling');
    await userEvent.click(await screen.findByRole('link', { name: 'Contact us' }, LAZY));
    const { dialog, form } = await findForm();

    expect(router.state.location.pathname + router.state.location.search).toBe(
      '/drilling?panel=contact',
    );
    expect(form.getByRole('heading', { name: 'Contact with us' })).toHaveFocus();
    // Like the quote form, it opens without the site header.
    expect(form.queryByRole('navigation')).toBeNull();
    expect(form.queryByRole('link', { name: /Request a quote/i })).toBeNull();

    await userEvent.click(form.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(dialog).not.toHaveAttribute('open');
    });
    expect(router.state.location.search).toBe('');
  });

  it.each([
    ['/contact', '/?panel=contact', 'Contact with us'],
    ['/ar/contact', '/ar?panel=contact', 'تواصل معنا'],
  ])('opens %s as the form over the home page', async (path, expected, name) => {
    const router = renderApp(path);
    const { dialog } = await findForm(name);
    expect(dialog).toHaveAttribute('open');
    expect(router.state.location.pathname + router.state.location.search).toBe(expected);
  });

  it('checks the form, then sends it once and confirms', async () => {
    sendMessage.mockResolvedValue();
    renderApp('/drilling?panel=contact');
    const { form } = await findForm();
    const email = form.getByRole('textbox', { name: /Email/ });

    await userEvent.click(form.getByRole('button', { name: 'Submit' }));
    expect(email).toHaveFocus();
    expect(email).toHaveAccessibleDescription('This field is required.');
    expect(form.getByRole('checkbox')).toHaveAccessibleDescription(
      'Please accept the terms to continue.',
    );
    expect(sendMessage).not.toHaveBeenCalled();

    await userEvent.type(email, 'name@example.com');
    await userEvent.type(form.getByRole('textbox', { name: 'Comments' }), 'Hello');
    await userEvent.click(form.getByRole('checkbox'));
    await userEvent.dblClick(form.getByRole('button', { name: 'Submit' }));

    expect(await form.findByRole('heading', { name: 'Thank you' })).toBeVisible();
    expect(sendMessage).toHaveBeenCalledTimes(1);
    expect(sendMessage.mock.calls[0]?.[0]).toMatchObject({
      email: 'name@example.com',
      comments: 'Hello',
    });
  });

  it('offers a filled-in email while it is not connected', async () => {
    sendMessage.mockRejectedValue(new NotConfiguredError());
    renderApp('/drilling?panel=contact');
    const { form } = await findForm();
    await userEvent.type(form.getByRole('textbox', { name: /Email/ }), 'name@example.com');
    await userEvent.click(form.getByRole('checkbox'));
    await userEvent.click(form.getByRole('button', { name: 'Submit' }));

    expect(await form.findByRole('link', { name: 'Send by email' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:gulflabs@mannai\.com\.qa\?subject=.*name%40example\.com/),
    );
  });
});

describe('chat', { timeout: 20_000 }, () => {
  const openChat = async () => {
    const router = renderApp('/drilling');
    await userEvent.click(await screen.findByRole('link', { name: 'Open Gulf Labs chat' }, LAZY));
    const dialog = await screen.findByRole('dialog', { name: 'Chat' }, LAZY);
    return { router, dialog, chat: within(dialog) };
  };

  it('shows the question, a typing indicator and the answer as plain text', async () => {
    let answer: (value: { reply: string; conversationId: string }) => void = () => undefined;
    ask.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    const { chat } = await openChat();
    const input = chat.getByRole('textbox', { name: 'Your question' });

    await userEvent.type(input, 'First line{Shift>}{Enter}{/Shift}second{Enter}');
    expect(input).toHaveValue('');
    expect(ask.mock.calls[0]?.[0].message).toBe('First line\nsecond');
    expect(chat.getByText(/is typing/)).toBeInTheDocument();

    answer({ reply: '<b>Answer</b>', conversationId: 'c1' });
    expect(await chat.findByText('<b>Answer</b>')).toBeVisible();
    expect(chat.queryByText(/is typing/)).toBeNull();

    ask.mockResolvedValueOnce({ reply: 'Again' });
    await userEvent.type(input, 'More{Enter}');
    expect(ask.mock.calls[1]?.[0].conversationId).toBe('c1');
  });

  it('offers a retry after a failure, and contact details when it is not connected', async () => {
    ask.mockRejectedValueOnce(new HttpError(500)).mockRejectedValueOnce(new NotConfiguredError());
    const { chat } = await openChat();

    await userEvent.type(chat.getByRole('textbox', { name: 'Your question' }), 'Hi{Enter}');
    await userEvent.click(await chat.findByRole('button', { name: 'Try again' }));

    expect(await chat.findByText(/isn’t connected yet/)).toBeVisible();
    expect(chat.getByRole('link', { name: 'gulflabs@mannai.com.qa' })).toBeVisible();
    expect(chat.getAllByText('Hi')).toHaveLength(1);
  });

  it('shows three knowledge domains, the rest on request, and never hides the chosen one', async () => {
    const { chat } = await openChat();
    await userEvent.click(chat.getByRole('button', { name: 'Chat options' }));
    const group = within(chat.getByRole('group', { name: 'Knowledge domains' }));
    const domains = () =>
      group
        .getAllByRole('button')
        .filter((b) => b.hasAttribute('aria-pressed') && !b.closest('[inert]'));
    expect(group.getByRole('button', { name: 'Learn More' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(domains().map((b) => b.textContent)).toEqual([
      'All Scopes',
      'Geotechnical',
      'Calibration',
    ]);

    await userEvent.click(group.getByRole('button', { name: 'Learn More' }));
    expect(domains()).toHaveLength(6);
    await userEvent.click(group.getByRole('button', { name: 'Material Testing' }));

    const less = group.getByRole('button', { name: 'Show Less' });
    expect(less).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(less);
    expect(domains()).toHaveLength(3);
    expect(group.getByRole('button', { name: 'Material Testing', pressed: true })).toBeVisible();
  });

  it('shows the animated emblem of the chat button, still for reduced motion', async () => {
    const { dialog } = await openChat();
    const emblem = dialog.querySelector('[data-morph="chat-avatar"]');
    const launcher = document.querySelector('[data-morph="chat"] img');
    expect(launcher).not.toBeNull();
    expect(emblem?.querySelector('img')?.getAttribute('src')).toBe(launcher?.getAttribute('src'));
    expect(emblem?.querySelector('source')).toHaveAttribute(
      'media',
      '(prefers-reduced-motion: reduce)',
    );
  });

  it('keeps the conversation when closed, until a new one is started', async () => {
    ask.mockResolvedValue({ reply: 'Hello there' });
    const { chat, dialog, router } = await openChat();
    await userEvent.click(chat.getByRole('button', { name: 'Chat options' }));
    await userEvent.click(chat.getByRole('button', { name: /Calibration & Report/ }));
    await chat.findByText('Hello there');

    await userEvent.click(chat.getByRole('button', { name: 'Close' }));
    await waitFor(() => {
      expect(dialog).not.toHaveAttribute('open');
    });
    expect(router.state.location.search).toBe('');

    await userEvent.click(screen.getByRole('link', { name: 'Open Gulf Labs chat' }));
    expect(await chat.findByText('Hello there')).toBeInTheDocument();
    await userEvent.click(chat.getByRole('button', { name: 'Chat options' }));
    await userEvent.click(chat.getByRole('button', { name: 'New conversation' }));
    expect(chat.queryByText('Hello there')).toBeNull();
  });
});
