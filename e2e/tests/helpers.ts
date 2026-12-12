/** Shared steps. The tests expect a freshly seeded database, as scripts/test.sh provides. */
import { expect, Page } from '@playwright/test';

export const PEOPLE = {
  rahima: 'rahima@acme.test',
  saiful: 'saiful@acme.test',
  jamal: 'jamal@acme.test',
  shirin: 'shirin@acme.test',
  karim: 'karim.manager@acme.test',
  farhana: 'farhana.manager@acme.test',
  nasrin: 'nasrin.hr@acme.test',
};

export function password(): string {
  const value = process.env.SEED_PASSWORD;
  if (!value) throw new Error('Set SEED_PASSWORD to the password used by the seed.');
  return value;
}

export async function signIn(page: Page, email: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password());
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
}

/** The n-th working day after today in Dhaka. */
export function workingDay(n: number): string {
  const date = new Date(Date.now() + 6 * 3600 * 1000);
  let left = n;
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (![5, 6].includes(date.getUTCDay())) left -= 1;
  }
  return date.toISOString().slice(0, 10);
}

export const nextYear = () => new Date(Date.now() + 6 * 3600 * 1000).getUTCFullYear() + 1;

export async function fillRequest(page: Page, type: string, start: string, end: string, reason: string) {
  await page.getByRole('link', { name: 'Apply for leave' }).first().click();
  await page.getByLabel('Leave type').selectOption({ label: type });
  await page.getByLabel('Start date').fill(start);
  await page.getByLabel('End date').fill(end);
  await page.getByLabel('Reason').fill(reason);
}

export async function sendRequest(page: Page, type: string, date: string, reason: string) {
  await fillRequest(page, type, date, date, reason);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.getByText('Your request was sent.')).toBeVisible();
}

export const card = (page: Page, text: string) => page.getByRole('listitem').filter({ hasText: text });
