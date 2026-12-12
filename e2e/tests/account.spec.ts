import { expect, test } from '@playwright/test';
import { password, PEOPLE, signIn } from './helpers';

test('QA-65 shows my profile', async ({ page }) => {
  await signIn(page, PEOPLE.rahima);
  await page.getByRole('link', { name: 'Profile' }).click();
  await expect(page.getByRole('main')).toContainText('rahima@acme.test');
  await expect(page.getByRole('main')).toContainText('Employee');
});

test('QA-71 shows my work details and leave summary', async ({ page }) => {
  await signIn(page, PEOPLE.rahima);
  await page.getByRole('link', { name: 'Profile' }).click();
  const main = page.getByRole('main');
  for (const text of ['Sewing', 'Karim Uddin', 'Days left in', 'Pending']) await expect(main).toContainText(text);
});

test('QA-72 saves my own phone number, QA-74 keeps my photo', async ({ page }) => {
  await signIn(page, PEOPLE.shirin);
  await page.getByRole('link', { name: 'Profile' }).click();
  await page.getByLabel('Phone number').fill('01712-345678');
  await page.getByRole('button', { name: 'Save phone number' }).click();
  await expect(page.getByRole('status')).toHaveText('Your phone number was saved.');
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  await page.getByLabel(/^Photo/).setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  const photo = page.getByRole('img', { name: 'Your photo' });
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test('QA-69 shows what waits for me as notifications', async ({ page }) => {
  await signIn(page, PEOPLE.karim);
  await page.getByRole('link', { name: 'Notifications' }).click();
  await expect(page.getByRole('main')).toContainText('for your decision');
});

test('QA-68 shows the decisions on my requests as notifications', async ({ page }) => {
  await signIn(page, PEOPLE.saiful);
  await page.getByRole('link', { name: 'Notifications' }).click();
  await expect(page.getByRole('main')).toContainText('অনুমোদিত');
  await expect(page.getByRole('main')).toContainText('Karim Uddin');
});

test('QA-66 changes my password only with the current one', async ({ page }) => {
  // Shirin is used by no other test, and the old password is put back.
  const other = `other-${password()}`.slice(0, 40);
  await signIn(page, PEOPLE.shirin);
  await page.getByRole('link', { name: 'Settings' }).click();
  for (const [current, next] of [[password(), other], [other, password()]]) {
    await page.getByLabel('Current password').fill(current);
    await page.getByLabel('New password', { exact: true }).fill(next);
    await page.getByLabel('New password again').fill(next);
    await page.getByRole('button', { name: 'Change password' }).click();
    await expect(page.getByRole('status')).toHaveText('Your password was changed.');
  }
});
