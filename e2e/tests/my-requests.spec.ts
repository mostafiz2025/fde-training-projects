import { expect, test } from '@playwright/test';
import { card, PEOPLE, sendRequest, signIn, workingDay } from './helpers';

test('QA-21 cancels a pending request, QA-41 lists my requests, QA-42 filters and sorts them', async ({ page }) => {
  await signIn(page, PEOPLE.jamal);
  await sendRequest(page, 'Casual', workingDay(4), 'First errand');
  await sendRequest(page, 'Casual', workingDay(5), 'Second errand');

  await expect(card(page, 'First errand')).toContainText('Pending');
  await expect(card(page, 'Fever')).toContainText('Rejected');

  await page.getByLabel('Status').selectOption('PENDING');
  await expect(card(page, 'Fever')).toHaveCount(0);
  await page.getByLabel('Sort by').selectOption('start_date');
  await expect(page.getByRole('listitem').first()).toContainText('First errand');

  await page.getByLabel('Status').selectOption('');
  await card(page, 'Second errand').getByRole('button', { name: 'Cancel request' }).click();
  await expect(card(page, 'Second errand')).toContainText('Cancelled');
});
