import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { routes } from '@/app/router';
import { askAssistant } from '@/services/chatService';
import { HttpError, NotConfiguredError } from '@/services/http/errors';
import { sendQuoteRequest } from '@/services/quoteService';

vi.mock(import('@/services/quoteService'), async (original) => ({
  ...(await original()),
  sendQuoteRequest: vi.fn(),
}));
vi.mock(import('@/services/chatService'), async (original) => ({
  ...(await original()),
  askAssistant: vi.fn(),
}));

const LAZY = { timeout: 6_000 };
const send = vi.mocked(sendQuoteRequest);
const ask = vi.mocked(askAssistant);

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
    expect(await form.findByRole('heading', { name: 'Thank you' })).toHaveFocus();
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
