import { test, expect } from '@playwright/test';

test('renders Three.js and plays/releases keyboard chords and pointer notes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const NativeAudioContext = window.AudioContext;
    window.AudioContext = class extends NativeAudioContext {
      constructor() { super(); window.pianoContext = this; window.pianoOscillators = []; }
      createOscillator() {
        const oscillator = super.createOscillator();
        window.pianoOscillators.push(oscillator);
        return oscillator;
      }
    };
  });
  await page.goto('/');
  await expect(page.locator('#stage canvas')).toBeVisible();
  await expect(page.locator('#graphics-error')).toBeHidden();
  await page.keyboard.down('a');
  await page.keyboard.down('d');
  await expect(page.locator('#current-note')).toHaveText('C4 · E4');
  await expect.poll(() => page.evaluate(() => window.pianoContext?.state)).toBe('running');
  const fundamentals = await page.evaluate(() => window.pianoOscillators.map(o => o.frequency.value));
  expect(fundamentals.some(f => Math.abs(f - 261.625565) < 0.01)).toBe(true);
  expect(fundamentals.some(f => Math.abs(f - 329.627557) < 0.01)).toBe(true);
  await page.keyboard.up('a');
  await expect(page.locator('#current-note')).toHaveText('E4');
  await page.keyboard.up('d');
  const button = page.getByRole('button', { name: 'Zagraj D4, klawisz S', exact: true });
  await button.hover(); await page.mouse.down();
  await expect(button).toHaveClass(/active/);
  await page.mouse.up();
  await expect(button).not.toHaveClass(/active/);
  await page.keyboard.down('f');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('#current-note')).toHaveText('Zagraj pierwszy dźwięk');
  await page.keyboard.up('f');
  // Hit actual 3D white and black key surfaces, including glissando.
  const box = await page.locator('#stage canvas').boundingBox();
  const scale = box.height / 3.6;
  await page.mouse.move(box.x + box.width / 2 - 3.745 * scale, box.y + box.height / 2 + 0.52 * scale);
  await page.mouse.down();
  await expect(page.locator('#current-note')).toHaveText('C4');
  await page.mouse.move(box.x + box.width / 2 - 3.21 * scale, box.y + box.height / 2 - 0.66 * scale);
  await expect(page.locator('#current-note')).toHaveText('C♯4');
  await page.mouse.up();
  await expect(page.locator('#current-note')).toHaveText('Zagraj pierwszy dźwięk');
  expect(errors).toEqual([]);
});

test('ESP32 raw dynamics, invalid frames, timeout and disconnect', async ({ page }) => {
  await page.addInitScript(() => {
    let controller;
    const device = {
      async open() { this.readable = new ReadableStream({ start(c) { controller = c; } }); },
      async close() { window.portClosed = true; },
    };
    Object.defineProperty(navigator, 'serial', { value: { requestPort: async () => device } });
    window.sendFrame = text => controller.enqueue(new TextEncoder().encode(text));
  });
  await page.goto('/');
  await page.getByRole('button', { name: /Podłącz ESP32/ }).click();
  await expect(page.locator('#connect')).toHaveText('Rozłącz ESP32');
  await page.evaluate(() => window.sendFrame('RAW: 250,500,700,700,700,700\nT,1,0,0,0,0,0\n'));
  await expect(page.locator('.meter').first().locator('output')).toHaveText('50%');
  await expect(page.locator('#current-note')).toHaveText('C4');
  await page.evaluate(() => window.sendFrame('RAW: 100,500,700,700,700,700\n'));
  await expect(page.locator('.meter').first().locator('output')).toHaveText('80%');
  await page.evaluate(() => window.sendFrame('T,8,1,1,1,1,1\n'));
  await expect(page.locator('#current-note')).toHaveText('C4');
  await expect(page.locator('#serial-status')).toHaveText(/Brak pomiarów/, { timeout: 2000 });
  await expect(page.locator('#current-note')).toHaveText('Zagraj pierwszy dźwięk');
  await page.evaluate(() => window.sendFrame('T,0,1,0,0,0,0\n'));
  await expect(page.locator('#current-note')).toHaveText('D4');
  await page.getByRole('button', { name: 'Rozłącz ESP32' }).click();
  await expect(page.locator('#current-note')).toHaveText('Zagraj pierwszy dźwięk');
  expect(await page.evaluate(() => window.portClosed)).toBe(true);
});

test('mobile multi-touch produces a chord and releases on cancellation', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#stage canvas')).toBeVisible();
  await page.locator('.note-button').nth(0).evaluate(button => {
    button.setPointerCapture = () => {};
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, pointerType: 'touch' }));
  });
  await page.locator('.note-button').nth(7).evaluate(button => {
    button.setPointerCapture = () => {};
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 2, pointerType: 'touch' }));
  });
  await expect(page.locator('#current-note')).toHaveText('C4 · G4');
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 })));
  await expect(page.locator('#current-note')).toHaveText('G4');
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2 })));
  await expect(page.locator('#current-note')).toHaveText('Zagraj pierwszy dźwięk');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});
