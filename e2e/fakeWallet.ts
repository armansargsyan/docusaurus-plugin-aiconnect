// A stand-in for AI Wallet, placed on the page before it loads, that plays a fixed script through the wallet
// protocol: asked a question, it calls search_docs with it; given the results, it answers with a link to the
// first one. What the site sent it is kept on window.fakeWallet for the test to read.

interface Message {
  role: string;
  content: unknown;
}

export interface WalletChat {
  messages: Message[];
  tools?: { name: string }[];
}

export function installFakeWallet(): void {
  const chats: WalletChat[] = [];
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
    const text = top ? `The docs cover it in [${top.title}](${top.url}).` : 'The docs do not cover it.';
    onEvent?.({ kind: 'text', delta: text });
    return answer(text);
  };

  const wallet = {
    isAIWallet: true,
    host: 'extension',
    request: (method: string, params?: unknown, onEvent?: OnEvent) =>
      Promise.resolve(method === 'chat' ? chat(params as WalletChat, onEvent) : link),
    onLink: () => () => undefined,
  };
  Object.assign(window, { aiwallet: wallet, fakeWallet: { chats } });
}
