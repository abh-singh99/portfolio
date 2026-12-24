import { test, expect, type Page } from '@playwright/test';

// The Test Lab: every demo is driven to completion the way a visitor would.
test.use({ reducedMotion: 'reduce' });

const openCard = async (page: Page, title: RegExp) => {
  await page.goto('/');
  await page.locator('#lab').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: title }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
};
const guide = (page: Page) => page.locator('.lab-guide');

test('section lists five demos and Esc returns focus to the card', async ({ page, isMobile }) => {
  await page.goto('/');
  const cards = page.locator('#lab ul > li button');
  await expect(cards).toHaveCount(5);
  test.skip(isMobile, 'keyboard flow');
  await cards.first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(cards.first()).toBeFocused();
});

test('API: unknown product breaks the contract and the collection finds 2 failures', async ({ page }) => {
  await openCard(page, /^API contract testing/);
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(guide(page)).toContainText('Found one');
  await expect(page.locator('.api-contract')).toContainText('an unknown product gets 404 and an error');
  await expect(page.locator('.api-contract')).toContainText('200 OK, with nothing in it');
  await expect(page.locator('.api-contract')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.api-results')).toContainText('Status code is 404');
  await page.getByRole('button', { name: 'Run all 9' }).click();
  await expect(guide(page)).toContainText('7 passed, 2 failed');
  // The two failures are what shows; the passes fold away.
  await expect(page.locator('.api-runner > li:visible')).toHaveCount(2);
  await expect(page.locator('.api-rest summary')).toHaveText('7 passed');
});

test('API: edited checks accept a comma, are used by the run and can be reset', async ({ page }) => {
  await openCard(page, /^API contract testing/);
  await expect(page.locator('.api-line')).toBeVisible();
  const pick = async (name: string, id: string) => {
    if (await page.locator('.api-side').isVisible()) await page.locator('.api-side button', { hasText: name }).first().click();
    else await page.locator('#api-pick').selectOption(id);
  };
  await pick('List products', 'list');
  const keys = page.getByLabel('Body keys');
  await keys.fill('');
  await keys.pressSequentially('items, nope');
  await expect(keys).toHaveValue('items, nope');
  await page.getByRole('button', { name: 'Run collection' }).and(page.locator(':visible')).click();
  await expect(guide(page)).toContainText('6 passed, 3 failed');
  await pick('List products', 'list');
  await page.getByRole('button', { name: 'Reset checks' }).click();
  await expect(keys).toHaveValue('items, count');
  await page.getByRole('button', { name: 'Run collection' }).and(page.locator(':visible')).click();
  await expect(guide(page)).toContainText('7 passed, 2 failed');
});

test('API: the sales summary is refused without a token', async ({ page }) => {
  await openCard(page, /^API contract testing/);
  await expect(page.locator('.api-line')).toBeVisible();
  if (await page.locator('.api-side').isVisible()) await page.locator('.api-side button', { hasText: 'Sales summary' }).click();
  else await page.locator('#api-pick').selectOption('slow');
  await page.getByRole('tab', { name: 'Headers' }).first().click();
  await page.getByLabel('Request headers').fill('Accept: application/json');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('.api-contract')).toContainText('401 Unauthorized');
});

test('Functional: exploratory inputs expose all six defects', async ({ page }) => {
  await openCard(page, /^Break the checkout/);
  await page.getByRole('button', { name: 'Fill valid example' }).click();
  const order = async (field: string, value: string) => {
    await page.fill(`#fx-${field}`, value);
    await page.getByRole('button', { name: 'Place order' }).click();
  };
  await order('email', 'priya@example');
  await order('email', 'priya@example.com');
  await order('password', 'Abcdef1!');
  await order('password', 'Passw0rd!');
  await order('qty', '0');
  await order('qty', '2');
  await order('coupon', 'save10');
  await order('coupon', 'SAVE10');
  await order('coupon', '');
  await order('name', '<b>x</b>');
  await expect(page.getByText('6 / 6 found')).toBeVisible();
  await expect(guide(page)).toContainText('All 6 found');
  await expect(page.locator('.bug-card.is-found')).toHaveCount(6);
});

test('Functional: the suggested first move finds the VAT bug, and progress survives switching demos', async ({ page }) => {
  await openCard(page, /^Break the checkout/);
  await page.getByRole('button', { name: 'Fill valid example' }).click();
  await page.getByRole('button', { name: 'Add SAVE10' }).click();
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.locator('.shop-verdict')).toContainText('You found one. VAT should be £43.20. This customer was charged £48.00.');
  await expect(page.locator('.shop-verdict')).toBeInViewport({ ratio: 1 });
  await page.getByRole('tab', { name: 'API' }).click();
  await page.getByRole('tab', { name: 'Checkout' }).click();
  await expect(guide(page)).toContainText('1 of 6 found');
});

test('Functional: only an address missing its extension is the email bug, and markup in the name takes effect safely', async ({ page }) => {
  await openCard(page, /^Break the checkout/);
  await page.getByRole('button', { name: 'Fill valid example' }).click();
  await page.fill('#fx-email', 'a@b@c.com');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.locator('#fx-email-err')).toHaveText('Enter a valid email address');
  await expect(page.locator('.bug-card.is-found')).toHaveCount(0);
  await page.fill('#fx-email', 'priya@example.com');
  await page.fill('#fx-name', '<b>hi</b><script>x</script>');
  await page.getByRole('button', { name: 'Place order' }).click();
  const box = page.locator('.shop-confirm');
  await expect(box).toContainText('Thanks, hi');
  await expect(box).not.toContainText('<b>');
  await expect(box.locator('script')).toHaveCount(0);
  expect(await box.getByText('hi', { exact: true }).evaluate((e) => getComputedStyle(e).fontWeight)).toBe('800');
  // Editing afterwards retires the confirmation instead of rewriting it.
  await page.fill('#fx-name', 'Someone else');
  await expect(box).toHaveCount(0);
});

test('Boundary: 70 is the bug, both edges finish it and the fixed build passes', async ({ page }) => {
  await openCard(page, /^Boundary values/);
  const cell = (n: number) => page.locator('.edge-cell').filter({ hasText: new RegExp(`^${n} `) });
  await cell(17).click();
  await expect(page.locator('.shop-verdict')).toContainText('one step from an edge');
  await page.getByLabel('Driver age for track days').fill('70');
  await page.getByRole('button', { name: 'Check eligibility' }).click();
  await expect(guide(page)).toContainText('Found it');
  await expect(cell(70)).toHaveAttribute('data-state', 'wrong');
  await cell(18).click();
  await cell(71).click();
  await expect(guide(page)).toContainText('Both edges covered');
  await page.locator('.lab-panel select').selectOption('1.1');
  await expect(cell(70)).toHaveAttribute('data-state', 'accepted');
});

test('Boundary: a bad entry clears the last answer', async ({ page }) => {
  await openCard(page, /^Boundary values/);
  const age = page.getByLabel('Driver age for track days');
  await age.fill('9999');
  await age.press('Enter');
  await expect(page.getByText('Age 9999: not eligible')).toBeVisible();
  await expect(page.getByText('9999 (rejected)')).toBeVisible();
  await age.fill('abc');
  await age.press('Enter');
  await expect(page.locator('#bva-err')).toContainText('whole number');
  await expect(page.getByText('Age 9999: not eligible')).toHaveCount(0);
});

test('Functional: a very long name stays inside the confirmation', async ({ page }) => {
  await openCard(page, /^Break the checkout/);
  await page.getByRole('button', { name: 'Fill valid example' }).click();
  await page.getByLabel('Full name').fill('x'.repeat(300));
  await page.getByRole('button', { name: 'Place order' }).click();
  const box = page.locator('.shop-confirm');
  await expect(box).toContainText('Order placed');
  expect(await box.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
});

test('Automation: suite fails 6 on build 1.0 and passes on 1.1', async ({ page }) => {
  await openCard(page, /^Regression suite/);
  await page.getByRole('button', { name: 'Run the suite' }).click();
  await expect(guide(page)).toContainText('6 checks failed', { timeout: 30_000 });
  await expect(page.getByRole('region', { name: 'What the suite caught' }).getByRole('listitem')).toHaveCount(6);
  await page.getByRole('button', { name: 'Run on the fixed build' }).click();
  await expect(guide(page)).toContainText('All 11 pass', { timeout: 30_000 });
  await expect(page.locator('.ed-foot')).toContainText('11 passed · 0 failed');
});

test('Accessibility: axe finds violations on 1.0 and none on 1.1', async ({ page }) => {
  await openCard(page, /^Accessibility audit/);
  await page.getByRole('button', { name: 'Run scan' }).click();
  // Always flagged on 1.0. Colour contrast can come back as "needs review"
  // instead of a violation depending on the viewport, so it isn't required here.
  const list = page.locator('.devtools-list');
  for (const rule of ['button-name', 'image-alt', 'label', 'link-name'])
    await expect(list.getByText(`Rule ${rule}`, { exact: false })).toBeVisible({ timeout: 30_000 });
  await page.locator('.devtools-list button').first().click();
  await expect(page.locator('[data-a11y-specimen] [data-hl="true"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Scan the fixed build' }).click();
  await expect(page.getByText('No automated violations found.')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.devtools-bar [role=status]')).toContainText('0 to review');
});

test('progress persists and the bug report opens the checkout demo', async ({ page }) => {
  await openCard(page, /^Boundary values/);
  await page.locator('.edge-cell').filter({ hasText: /^70 / }).click();
  await page.getByRole('button', { name: 'Close demo' }).click();
  await page.reload();
  await expect(page.locator('#lab').getByText('✓ Done')).toHaveCount(1);
  await page.getByRole('button', { name: 'Reproduce it in the Test Lab' }).click();
  await expect(page.getByRole('heading', { name: 'Break the checkout', level: 2 })).toBeVisible();
});

test('page behind the open demo does not scroll, and closing restores the position', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.locator('#lab').scrollIntoViewIfNeeded();
  await page.locator('#lab ul > li button').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const before = await page.evaluate(() => Math.round(window.scrollY));
  if (isMobile) {
    // A swipe on the dimmed area outside the panel would scroll the page if unlocked.
    await page.evaluate(() => window.scrollBy(0, 0));
  } else {
    await page.mouse.move(4, 400);
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(300);
  }
  expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(before);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(before);
});

test('the demo tab strip is one row and scrolls sideways when it does not fit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.locator('#lab ul > li button').first().click();
  const list = page.getByRole('tablist', { name: 'Demos' });
  // The demos load on first use.
  await expect(list).toBeVisible();
  const tabs = list.getByRole('tab');
  const tops = await tabs.evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().top)))]);
  expect(tops).toHaveLength(1);
  const [sw, cw] = await list.evaluate((e) => [e.scrollWidth, e.clientWidth]);
  expect(sw).toBeGreaterThan(cw);
  expect(await list.evaluate((e) => getComputedStyle(e).overflowX)).toBe('auto');
  // Choosing the last tab brings it into view.
  await page.getByRole('tab', { name: 'Accessibility' }).click();
  await expect(page.getByRole('tab', { name: 'Accessibility' })).toBeInViewport();
});

test('a finished demo leads to the next one', async ({ page }) => {
  await openCard(page, /^Boundary values/);
  await page.locator('.edge-cell').filter({ hasText: /^70 / }).click();
  await page.getByRole('button', { name: 'Next: Accessibility audit' }).click();
  await expect(page.getByRole('tab', { name: 'Accessibility' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Run the scan' })).toBeVisible();
});

test('a demo that cannot download says so, can be retried and never breaks the page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  let offline = true;
  await page.route('**/_next/static/chunks/**', (r) => (offline ? r.abort() : r.continue()));
  const card = page.getByRole('button', { name: /^Boundary values/ });
  await card.click();
  await expect(page.getByRole('dialog')).toContainText('This demo didn’t load');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(card).toBeFocused();
  await card.click();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  offline = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.edge-cell').first()).toBeVisible();
  expect(errors).toEqual([]);
});
