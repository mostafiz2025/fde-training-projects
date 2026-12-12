import { expect, test } from '@playwright/test';
import { card, PEOPLE, sendRequest, signIn, workingDay } from './helpers';

test('QA-24 approves with a comment, QA-25 requires one, QA-28 shows pending first', async ({ page }) => {
  await signIn(page, PEOPLE.saiful);
  await sendRequest(page, 'Sick', workingDay(2), 'চিকিৎসা');
  await page.getByRole('button', { name: 'Sign out' }).click();

  await signIn(page, PEOPLE.karim);
  await page.getByRole('link', { name: 'Requests to decide' }).click();
  await expect(page.getByRole('listitem').first()).toContainText('Pending');
  const request = card(page, 'চিকিৎসা');
  await request.getByRole('button', { name: 'Approve' }).click();
  await expect(request.getByLabel('Comment')).toHaveAccessibleDescription('Enter a comment.');
  await request.getByLabel('Comment').fill('অনুমোদন দেওয়া হলো');
  await request.getByRole('button', { name: 'Approve' }).click();
  await expect(request).toContainText('Approved');
  await expect(request).toContainText('অনুমোদন দেওয়া হলো');
});
