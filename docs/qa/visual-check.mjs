import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import process from 'node:process';

const [before, after, output = 'docs/qa/screenshots'] = process.argv.slice(2);

if (!before || !after) {
    throw new Error(
        'Usage: node docs/qa/visual-check.mjs <before URL> <after URL> [output]',
    );
}

const require = createRequire(
    process.env.YPAB_PLAYWRIGHT_ROOT || import.meta.url,
);
const { chromium } = require('playwright');
const browser = await chromium.launch(
    process.env.YPAB_CHROMIUM_CHANNEL
        ? { channel: process.env.YPAB_CHROMIUM_CHANNEL }
        : {},
);
const widths = [320, 375, 390, 768, 1024, 1440, 1920];

try {
    await mkdir(output, { recursive: true });

    for (const width of widths) {
        for (const [name, url] of [
            ['before', before],
            ['after', after],
        ]) {
            const page = await browser.newPage({
                viewport: { width, height: 960 },
                reducedMotion: 'reduce',
            });
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            page.on('console', (entry) => {
                if (entry.type() === 'error') {
                    errors.push(entry.text());
                }
            });
            const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
            assert.equal(response.status(), 200);
            await page.locator('h1').first().waitFor();
            await page.evaluate(() => document.fonts.ready);
            await page.screenshot({
                path: `${output}/${name}-${width}.png`,
                fullPage: true,
            });

            if (name === 'after') {
                assert.match(
                    await page.locator('h1').innerText(),
                    /Bertumbuh dalam iman dan ilmu/,
                );
                assert.equal(
                    await page.evaluate(
                        () => document.documentElement.scrollWidth,
                    ),
                    width,
                );
                assert.ok(
                    await page.evaluate(() =>
                        Array.from(document.fonts).some(
                            (font) =>
                                font.family === 'DM Serif Display' &&
                                font.status === 'loaded',
                        ),
                    ),
                );
                assert.equal(await page.locator('.ypab-unit').count(), 3);
                assert.equal(await page.locator('#berita').count(), 0);
                assert.equal(await page.locator('html.lenis').count(), 0);
                assert.deepEqual(errors, []);
            }

            await page.close();
        }

        console.log(`Captured before/after at ${width}px`);
    }

    const mobile = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
    });
    await mobile.goto(after);
    await mobile.locator('.ypab-header').waitFor();
    await mobile.keyboard.press('Tab');
    assert.equal(
        await mobile.locator(':focus').innerText(),
        'Lewati ke konten',
    );
    await mobile.keyboard.press('Enter');
    assert.equal(
        await mobile.evaluate(() => document.activeElement?.id),
        'konten',
    );
    await mobile.evaluate(() => window.scrollTo(0, 0));
    const menu = mobile.getByRole('button', { name: 'Menu' });
    await menu.focus();
    await mobile.keyboard.press('Enter');
    assert.equal(await menu.getAttribute('aria-expanded'), 'true');
    await mobile.keyboard.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.equal(await mobile.locator(':focus').innerText(), 'Menu');
    assert.equal(await mobile.locator('html.lenis').count(), 0);
    await mobile.close();

    const desktop = await browser.newPage({
        viewport: { width: 1440, height: 960 },
    });
    await desktop.goto(after);
    await desktop.locator('html.lenis').waitFor({ state: 'attached' });
    const schoolMenu = desktop.locator('.ypab-nav summary').filter({ hasText: 'Satuan pendidikan' });
    await schoolMenu.focus();
    await desktop.keyboard.press('Enter');
    assert.equal(await schoolMenu.locator('..').locator('a:visible').count(), 3);
    await desktop.keyboard.press('Escape');
    assert.equal(await schoolMenu.locator('..').locator('a:visible').count(), 0);
    assert.equal(await desktop.locator(':focus').innerText(), 'Satuan pendidikan');
    await desktop
        .getByRole('link', { name: 'Jelajahi satuan pendidikan' })
        .click();
    assert.equal(new URL(desktop.url()).hash, '#program');
    await desktop.locator('.ypab-unit').first().hover();
    await desktop.waitForFunction(
        () =>
            getComputedStyle(document.querySelector('.ypab-unit')).transform !==
            'none',
    );
    const appLinks = await desktop
        .locator('.ypab a[href]')
        .evaluateAll((links) =>
            Array.from(
                new Set(
                    links
                        .map((link) => new URL(link.href))
                        .filter((url) => url.origin === location.origin)
                        .map((url) => url.pathname),
                ),
            ),
        );

    for (const path of appLinks) {
        assert.equal(
            (await desktop.request.get(new URL(path, after).href)).status(),
            200,
            path,
        );
    }

    await desktop
        .getByRole('link', { name: 'Informasi penerimaan', exact: true })
        .click();
    await desktop.waitForURL('**/admission');
    await desktop.goBack();
    await desktop.locator('#program').waitFor();
    assert.equal(new URL(desktop.url()).hash, '#program');
    await desktop.emulateMedia({ reducedMotion: 'reduce' });
    await desktop.locator('html.lenis').waitFor({ state: 'detached' });
    await desktop.close();
    console.log(
        'Passed navigation, keyboard, focus, hover, fallback, anchors, history and local CTA HTTP checks.',
    );
} finally {
    await browser.close();
}
