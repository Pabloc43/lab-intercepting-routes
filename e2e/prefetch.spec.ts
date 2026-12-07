import { expect, test } from '@playwright/test';

const target = '/foto/costa';
const title = 'Donde termina la tierra';
const note = 'La marea deja al descubierto la roca y la playa.';

// Runtime RSC stages in Next.js 16.5, not a public API:
// https://github.com/vercel/next.js/blob/v16.5.0/packages/next/src/client/components/app-router-headers.ts#L6-L15
const cases = [
  { mode: 'catalog', stage: '2', includesNote: false },
  { mode: 'navigation', stage: '4', includesNote: true },
] as const;

for (const { mode, stage, includesNote } of cases) {
  test(`la precarga ${mode} prepara el mismo detalle con distinto contenido`, async ({ page }) => {
    // Each Playwright test uses a fresh context; no link can warm the other's client cache.
    const prefetch = page.waitForResponse((response) => {
      const { pathname } = new URL(response.url());
      const headers = response.request().headers();

      return pathname === target && headers.rsc === '1' && headers['next-router-prefetch'] === stage;
    });

    await page.goto(`/?mode=${mode}`);
    const response = await prefetch;
    expect(response.ok()).toBeTruthy();

    const body = await response.text();
    expect(body).toContain(title);
    if (includesNote) {
      expect(body).toContain(note);
    } else {
      expect(body).not.toContain(note);
    }

    const link = page.getByRole('link', { name: `Abrir «${title}»` });
    await expect(link).toHaveAttribute('href', target);
    await link.click();
    await expect(page).toHaveURL(target);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByText(note, { exact: true })).toBeVisible();
  });
}
