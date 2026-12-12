import { expect, Page, test } from '@playwright/test';
import { card, PEOPLE, sendRequest, signIn, workingDay } from './helpers';

async function openRequestsToDecide(page: Page) {
  await signIn(page, PEOPLE.karim);
  await page.getByRole('link', { name: 'Requests to decide' }).click();
}

test('QA-28 shows pending requests first with a comment box', async ({ page }) => {
  await openRequestsToDecide(page);
  const requests = page.locator('li.card');
  await expect(requests.first()).toContainText('Pending');
  await expect(requests.first().getByLabel('Comment')).toBeVisible();
  // The seed holds decided requests of this team too: they come after, without a box.
  await expect(requests.last()).not.toContainText('Pending');
  await expect(requests.last().getByLabel('Comment')).toHaveCount(0);
});

test('QA-25 requires a comment to approve or reject', async ({ page }) => {
  await openRequestsToDecide(page);
  const request = page.locator('li.card').first();
  for (const action of ['Approve', 'Reject']) {
    await request.getByRole('button', { name: action }).click();
    await expect(request.getByLabel('Comment')).toHaveAccessibleDescription('Enter a comment.');
    await expect(request).toContainText('Pending');
    await page.reload();
  }
});

test('QA-24 approves a team request with a comment', async ({ page }) => {
  await signIn(page, PEOPLE.saiful);
  await sendRequest(page, 'Sick', workingDay(2), 'চিকিৎসা');
  await page.getByRole('button', { name: 'Sign out' }).click();

  await openRequestsToDecide(page);
  const request = card(page, 'চিকিৎসা');
  await request.getByLabel('Comment').fill('অনুমোদন দেওয়া হলো');
  await request.getByRole('button', { name: 'Approve' }).click();
  await expect(request).toContainText('Approved');
  await expect(request).toContainText('অনুমোদন দেওয়া হলো');
});
