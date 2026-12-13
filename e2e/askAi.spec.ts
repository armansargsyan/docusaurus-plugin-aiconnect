import { expect, test, type ConsoleMessage, type Page } from '@playwright/test';
import { installFakeWallet, type WalletChat } from './fakeWallet.js';

const INDEX_PATH = '/ask-ai-index.json?v=';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message: ConsoleMessage) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

const walletChats = (page: Page) =>
  page.evaluate(() => (window as unknown as { fakeWallet: { chats: WalletChat[] } }).fakeWallet.chats);

/** The url of the first section search_docs returned, from the tool result the site sent back to the AI. */
function topResultOf(chat: WalletChat | undefined): string {
  const result = chat?.messages.find((message) => message.role === 'tool')?.content;
  const json = String(result).replace(/^<tool-result-[^>]*>\s*|\s*<\/tool-result-[^>]*>$/g, '');
  const { results } = JSON.parse(json) as { results: { url: string }[] };
  return results[0]?.url ?? '';
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(installFakeWallet);
});

test('the chat loads without errors and leaves the index until a search needs it', async ({ page }) => {
  const errors = collectErrors(page);
  const indexRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes(INDEX_PATH)) {
      indexRequests.push(request.url());
    }
  });
  await page.goto('/docs/intro');
  await page.getByRole('button', { name: 'Open the chat' }).click();
  await expect(page.getByText('Ask the AI Connect docs')).toBeVisible();
  await expect(page.getByRole('button', { name: 'How do I theme the chat?' })).toBeVisible();
  expect(indexRequests).toEqual([]);
  expect(errors).toEqual([]);
});

test("a question is answered from the docs, with a link to the section the visitor's AI found", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open the chat' }).click();
  await page.getByRole('button', { name: 'How do I theme the chat?' }).click();
  await expect(page.locator('.aiconnect-docusaurus').getByText('The docs cover it in')).toBeVisible();

  const [first, second] = await walletChats(page);
  expect(first?.tools?.map((tool) => tool.name).sort()).toEqual(['get_page', 'search_docs']);
  expect(first?.messages[0]?.role).toBe('system');
  expect(first?.messages[0]?.content).toContain('You answer questions about AI Connect');
  expect(first?.messages[0]?.content).toContain('search_docs');

  // The search ran on the site's real index; which section ranks first is the unit tests' concern.
  const found = topResultOf(second);
  expect(found).toMatch(/^\/docs\//);
  const source = page.locator(`.aiconnect-docusaurus a[href$="${found}"]`);
  await expect(source).toBeVisible();
  await source.click();
  await expect(page).toHaveURL((url) => `${url.pathname}${url.hash}`.endsWith(found));
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the chat follows the site to dark mode and back', async ({ page }) => {
  await page.goto('/docs/intro');
  const html = page.locator('html');
  const chat = page.locator('.aiconnect-docusaurus');
  // The toggle cycles through system, light and dark: click until the site's mode actually changes.
  const toggle = page.getByRole('button', { name: /dark and light mode/ });
  for (const mode of ['dark', 'light']) {
    await expect(async () => {
      if ((await html.getAttribute('data-theme')) !== mode) {
        await toggle.click();
      }
      expect(await html.getAttribute('data-theme')).toBe(mode);
    }).toPass({ timeout: 5000 });
    await expect(chat).toHaveAttribute('data-aic-theme', mode);
  }
});
