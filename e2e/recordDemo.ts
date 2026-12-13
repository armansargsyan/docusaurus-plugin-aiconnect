// The README's demo: a visitor opens the chat, asks, and follows the answer's link. The answer comes from the
// test's scripted wallet, so the README says the reply is scripted. Frames are screenshots taken while the flow
// runs, with their times, for scripts/demo-gif.mjs.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test, type Page } from '@playwright/test';
import { askSuggestedQuestion, CHAT, installFakeWallet, openChat } from './fakeWallet.js';

const FRAMES = path.resolve(import.meta.dirname, '../test-results/record/frames');

/** Screenshots the page until stopped; returns each frame's file and how long it stayed on screen. */
function startCapture(page: Page): () => Promise<void> {
  rmSync(FRAMES, { recursive: true, force: true });
  mkdirSync(FRAMES, { recursive: true });
  const capture = { running: true };
  const shots: { file: string; at: number }[] = [];
  const loop = (async () => {
    while (capture.running) {
      const file = path.join(FRAMES, `${String(shots.length).padStart(4, '0')}.png`);
      await page.screenshot({ path: file });
      shots.push({ file, at: Date.now() });
    }
  })();
  return async () => {
    capture.running = false;
    await loop;
    const lines = shots.flatMap((shot, i) => {
      const next = shots[i + 1]?.at ?? shot.at + 1000;
      return [`file '${shot.file}'`, `duration ${String((next - shot.at) / 1000)}`];
    });
    // The concat format takes the last frame's duration only when the file is listed once more.
    writeFileSync(
      path.join(FRAMES, 'frames.txt'),
      `ffconcat version 1.0\n${lines.join('\n')}\nfile '${shots.at(-1)?.file ?? ''}'\n`,
    );
  };
}

test('demo', async ({ page }) => {
  test.setTimeout(60_000);
  await page.addInitScript(installFakeWallet, 90);
  await page.goto('/docs/intro');
  const stop = startCapture(page);
  await page.waitForTimeout(1200);
  await openChat(page);
  await page.waitForTimeout(1500);
  await askSuggestedQuestion(page);
  const link = page.locator(`${CHAT} a[href*="/docs/"]`).first();
  await link.waitFor();
  await page.waitForTimeout(1800);
  await link.click();
  await page.waitForURL(/\/docs\/interface\/theming/);
  await page.waitForTimeout(2500);
  await stop();
});
