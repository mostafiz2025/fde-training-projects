import { expect, test } from '@playwright/test';
import { card, PEOPLE, signIn } from './helpers';

test('QA-40 shows the HR officer every record without editing', async ({ page }) => {
  await signIn(page, PEOPLE.nasrin);
  await page.getByRole('link', { name: 'All records' }).click();
  const seeded = card(page, 'Family visit');
  await expect(seeded).toContainText('Rahima Begum');
  await expect(seeded.getByRole('button')).toHaveCount(0);
  // Nasrin may decide this one, but not from the records.
  await expect(card(page, 'বাড়ি যাওয়া').getByRole('button')).toHaveCount(0);
  await expect(card(page, 'Fever')).toContainText('Jamal Hossain');
});

test('QA-44 shows a manager only their team, QA-45 finds a Bangla name', async ({ page }) => {
  await signIn(page, PEOPLE.karim);
  await page.getByRole('link', { name: 'Team records' }).click();
  const requests = page.getByRole('region', { name: 'Requests' });
  await expect(requests.getByText('Family visit', { exact: false })).toBeVisible();
  await expect(page.getByText('Jamal Hossain')).toHaveCount(0);
  await requests.getByLabel('Search by name').fill('সাইফুল');
  await expect(requests.getByText('Family visit', { exact: false })).toHaveCount(0);
  await expect(requests.getByRole('heading', { name: /মোঃ সাইফুল ইসলাম/ }).first()).toBeVisible();
});
