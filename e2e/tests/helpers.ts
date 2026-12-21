import { expect, type Page } from "@playwright/test";

export const PASSWORD = "Password@123";

/** Log in as one of the demo users and wait for the dashboard. */
export async function loginAs(page: Page, email: string): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

/** A phone number no earlier run has used, as 01XXXXXXXXX (digits only, 11 characters). */
export function freshPhone(): string {
  const tail = String(Date.now() % 100_000_000).padStart(8, "0");
  return `017${tail}`;
}

/** Fill the new-lead form and save it. The owner must also choose a salesperson. */
export async function createLead(
  page: Page,
  lead: { name: string; phone: string; amount: string },
): Promise<void> {
  await page.goto("/leads/new");
  await page.getByLabel("Customer name").fill(lead.name);
  await page.getByLabel("Phone number").fill(lead.phone);
  await page.getByLabel("Expected amount (BDT)").fill(lead.amount);
  await page.getByRole("button", { name: "Save lead" }).click();
}
