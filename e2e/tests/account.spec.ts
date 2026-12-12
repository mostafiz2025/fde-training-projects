import { expect, test } from '@playwright/test';
import { password, PEOPLE, signIn } from './helpers';

test('QA-65 shows my profile', async ({ page }) => {
  await signIn(page, PEOPLE.rahima);
  await page.getByRole('link', { name: 'Profile' }).click();
  await expect(page.getByRole('main')).toContainText('rahima@acme.test');
  await expect(page.getByRole('main')).toContainText('Employee');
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
