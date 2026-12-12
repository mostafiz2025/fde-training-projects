import { expect, test } from '@playwright/test';
import { fillRequest, nextYear, PEOPLE, signIn, workingDay } from './helpers';

test.beforeEach(({ page }) => signIn(page, PEOPLE.shirin));

test('QA-10 shows working days and balance left before sending', async ({ page }) => {
  await fillRequest(page, 'Annual', workingDay(1), workingDay(1), 'Errand');
  await expect(page.getByText('1 working day · 14 days left after this')).toBeVisible();
});

test('QA-11 rejects leave longer than the balance', async ({ page }) => {
  await fillRequest(page, 'Casual', `${nextYear()}-02-01`, `${nextYear()}-02-28`, 'Long trip');
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByLabel('End date')).toHaveAccessibleDescription('This needs more days than you have left.');
});

test('QA-19 rejects an end date before the start date', async ({ page }) => {
  await fillRequest(page, 'Casual', workingDay(3), workingDay(2), 'Errand');
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByLabel('End date')).toHaveAccessibleDescription('The end date must be on or after the start date.');
});
