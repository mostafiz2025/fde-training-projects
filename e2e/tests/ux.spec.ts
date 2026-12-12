import { expect, test } from '@playwright/test';
import { fillRequest, password, PEOPLE, signIn, workingDay } from './helpers';

test('QA-47 shows errors beside the field and keeps what was typed', async ({ page }) => {
  await signIn(page, PEOPLE.shirin);
  await fillRequest(page, 'Casual', workingDay(7), workingDay(6), '');
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByLabel('Reason')).toHaveAccessibleDescription('Enter a reason.');
  await expect(page.getByLabel('Start date')).toHaveValue(workingDay(7));
  await expect(page.getByLabel('Leave type')).not.toHaveValue('');
});

test('QA-48 tells the user what to do when a list is empty', async ({ page }) => {
  await signIn(page, PEOPLE.karim);
  await page.getByRole('link', { name: 'My requests' }).click();
  await expect(page.getByText('No requests yet. Apply for leave.')).toBeVisible();
});

test('QA-49 works on a phone-sized screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await signIn(page, PEOPLE.nasrin);
  for (const path of ['/', '/apply', '/requests', '/decide', '/all']) {
    await page.goto(path);
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('QA-50 works with the keyboard alone', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByLabel('Email')).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.type(PEOPLE.rahima);
  await page.keyboard.press('Tab');
  await page.keyboard.type(password());
  await page.keyboard.press('Enter');
  const apply = page.getByRole('link', { name: 'Apply for leave' });
  await expect(apply).toBeVisible();
  await apply.focus();
  await page.keyboard.press('Enter');
  const type = page.getByLabel('Leave type');
  await expect(type.locator('option')).toHaveCount(4);
  await type.focus();
  await page.keyboard.press('ArrowDown');
  await expect(type).not.toHaveValue('');
});
