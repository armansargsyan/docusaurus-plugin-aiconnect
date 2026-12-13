import type { Page } from '@playwright/test';

// A stand-in for AI Wallet, placed on the page before it loads, that plays a fixed script through the wallet
// protocol: asked a question, it calls search_docs with it; given the results, it answers with a link to the
// first one. What the site sent it, and the section it found, are kept on window.fakeWallet for the test to read.

interface Message {
  role: string;
  content: unknown;
}

export interface WalletChat {
  messages: Message[];
  tools?: { name: string }[];
}

/** paceMs > 0 streams the answer word by word, as a model would, for the demo recording. */
export function installFakeWallet(paceMs = 0): void {
  const chats: WalletChat[] = [];
  /** The url of the first section each search returned, as the wallet read it from the tool result. */
  const found: string[] = [];
  const link = { connected: true, providerName: 'Test AI', model: 'test-model' };

  const textOf = (content: unknown): string =>
    typeof content === 'string'
      ? content
      : (content as { type: string; text?: string }[])
          .map((part) => (part.type === 'text' ? (part.text ?? '') : ''))
          .join('');

  const answer = (content: string, toolCalls?: unknown[]) => ({
    message: { role: 'assistant', content, ...(toolCalls ? { toolCalls } : {}) },
    finishReason: toolCalls ? 'toolCalls' : 'stop',
    model: link.model,
  });

  type OnEvent = (event: { kind: string; delta?: string; providerName?: string; model?: string }) => void;
  const chat = (params: WalletChat, onEvent?: OnEvent) => {
    chats.push(params);
    onEvent?.({ kind: 'start', providerName: link.providerName, model: link.model });
    const last = params.messages.at(-1);
    if (last?.role === 'user') {
      return answer('', [{ id: 'call-1', name: 'search_docs', arguments: { query: textOf(last.content) } }]);
    }
    // The SDK wraps a tool's result in <tool-result-…> markers, so the model can tell it from instructions.
    const result = textOf(last?.content).replace(/^<tool-result-[^>]*>\s*|\s*<\/tool-result-[^>]*>$/g, '');
    const { results } = JSON.parse(result) as { results: { title: string; url: string }[] };
    const top = results[0];
    found.push(top?.url ?? '');
    const text = top ? `The docs cover it in [${top.title}](${top.url}).` : 'The docs do not cover it.';
    if (paceMs <= 0) {
      onEvent?.({ kind: 'text', delta: text });
      return answer(text);
    }
    const words = text.split(/(?<= )/);
    return new Promise((resolve) => {
      words.forEach((word, at) => {
        setTimeout(
          () => {
            onEvent?.({ kind: 'text', delta: word });
            if (at === words.length - 1) {
              resolve(answer(text));
            }
          },
          paceMs * (at + 1),
        );
      });
    });
  };

  const wallet = {
    isAIWallet: true,
    host: 'extension',
    request: async (method: string, params?: unknown, onEvent?: OnEvent) =>
      method === 'chat' ? chat(params as WalletChat, onEvent) : link,
    onLink: () => () => undefined,
  };
  Object.assign(window, { aiwallet: wallet, fakeWallet: { chats, found } });
}

export interface FakeWalletRecord {
  chats: WalletChat[];
  found: string[];
}

/** What the fake wallet saw on the page. */
export const walletRecord = (page: Page): Promise<FakeWalletRecord> =>
  page.evaluate(() => (window as unknown as { fakeWallet: FakeWalletRecord }).fakeWallet);

/** The chat's root element, as the plugin renders it. */
export const CHAT = '.aiconnect-docusaurus';

/** The suggested question the example site offers that the tests and the demo ask. */
export const QUESTION = 'How do I theme the chat?';

export async function openChat(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Open the chat' }).click();
}

export async function askSuggestedQuestion(page: Page): Promise<void> {
  await page.getByRole('button', { name: QUESTION }).click();
}
