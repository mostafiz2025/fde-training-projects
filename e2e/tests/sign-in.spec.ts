import { expect, test } from '@playwright/test';
import { PEOPLE, signIn } from './helpers';

test('QA-01 signs in with the right password', async ({ page }) => {
  await signIn(page, PEOPLE.rahima);
  await expect(page.getByText('Rahima Begum')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await page.goto('/requests');
  await expect(page).toHaveURL(/\/login$/);
});

test('QA-02 rejects a wrong password', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(PEOPLE.rahima);
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is wrong.')).toBeVisible();
  await expect(page.getByLabel('Email')).toHaveValue(PEOPLE.rahima);
});
