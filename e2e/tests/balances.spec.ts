import { expect, test } from '@playwright/test';
import { PEOPLE, signIn } from './helpers';

test('QA-06 shows my own balances', async ({ page }) => {
  await signIn(page, PEOPLE.rahima);
  const balances = page.getByRole('region', { name: 'Balances' });
  for (const text of ['Annual', '15 days', 'Casual', '10 days', 'Sick', '14 days']) {
    await expect(balances.getByText(text, { exact: true })).toBeVisible();
  }
});
