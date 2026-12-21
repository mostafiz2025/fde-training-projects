import { expect, test } from "@playwright/test";
import { createLead, freshPhone, loginAs } from "./helpers";

test.describe("login and roles", () => {
  test("rejects a wrong password with a visible message", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("owner@acmeblooms.test");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.locator('p[role="alert"]')).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("sends a visitor without a session to the login page", async ({
    page,
  }) => {
    await page.goto("/leads");
    await expect(page).toHaveURL(/\/login/);
  });

  test("the owner sees the Users page and a salesperson does not", async ({
    page,
  }) => {
    await loginAs(page, "owner@acmeblooms.test");
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByText("Users"),
    ).toBeVisible();
    await page.getByRole("button", { name: "Log out" }).click();

    await loginAs(page, "karim@acmeblooms.test");
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByText("Users"),
    ).toHaveCount(0);
  });

  test("a salesperson sees only their own leads", async ({ page }) => {
    await loginAs(page, "karim@acmeblooms.test");
    await page.goto("/leads");
    await expect(page.getByRole("link", { name: "Rina" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Mitu" })).toHaveCount(0);
  });
});

test.describe("lead capture", () => {
  test("creates a lead, then refuses the same phone written another way", async ({
    page,
  }) => {
    const phone = freshPhone();
    await loginAs(page, "karim@acmeblooms.test");

    await createLead(page, {
      name: "Browser Test One",
      phone,
      amount: "12000",
    });
    await expect(
      page.getByRole("heading", { name: "Browser Test One" }),
    ).toBeVisible();
    await expect(page.getByText(`+880${phone.slice(1)}`)).toBeVisible();

    const dashed = `${phone.slice(0, 5)}-${phone.slice(5)}`;
    await createLead(page, {
      name: "Browser Test Two",
      phone: dashed,
      amount: "5000",
    });
    await expect(page.locator('p[role="alert"]')).toContainText(/already/i);
  });

  test("shows a message for a phone number that is not a Bangladesh mobile", async ({
    page,
  }) => {
    await loginAs(page, "karim@acmeblooms.test");
    await createLead(page, {
      name: "Bad Phone",
      phone: "12345",
      amount: "1000",
    });
    await expect(page.locator('p[role="alert"]')).toBeVisible();
  });
});

test.describe("pipeline and history", () => {
  test("moves a lead New, Proposal Sent, Lost with a reason, then it is closed", async ({
    page,
  }) => {
    await loginAs(page, "karim@acmeblooms.test");
    await createLead(page, {
      name: "Browser Flow",
      phone: freshPhone(),
      amount: "30000",
    });
    await expect(
      page.getByRole("heading", { name: "Browser Flow" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Move to Proposal Sent" }).click();
    await expect(page.getByText("Proposal Sent").first()).toBeVisible();

    await page.getByRole("button", { name: "Move to Lost" }).click();
    await page.getByRole("button", { name: "Mark as lost" }).click();
    // the reason field is required, so the browser keeps the form open
    await expect(page.getByLabel("Why was this lead lost?")).toBeVisible();
    await page.getByLabel("Why was this lead lost?").fill("Price too high");
    await page.getByRole("button", { name: "Mark as lost" }).click();

    await expect(page.getByText("Price too high").first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Edit details" }),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Move to/ })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "History" })).toBeVisible();
  });

  test("edits the expected amount of an open lead and records the edit", async ({
    page,
  }) => {
    await loginAs(page, "karim@acmeblooms.test");
    await createLead(page, {
      name: "Browser Edit",
      phone: freshPhone(),
      amount: "10000",
    });
    await page.getByRole("button", { name: "Edit details" }).click();
    await page.getByLabel("Expected amount (taka)").fill("15000");
    await page.getByRole("button", { name: /^Save/ }).click();
    await expect(page.getByRole("heading", { name: "Edits" })).toBeVisible();
    await expect(page.getByText("15,000").first()).toBeVisible();
  });

  test("the pipeline shows one column for every status", async ({ page }) => {
    await loginAs(page, "owner@acmeblooms.test");
    await page.goto("/pipeline");
    for (const name of ["New", "Proposal Sent", "Won", "Lost"]) {
      await expect(page.getByRole("region", { name })).toBeVisible();
    }
  });
});

test.describe("search and layout", () => {
  test("finds a lead by part of the phone number", async ({ page }) => {
    await loginAs(page, "owner@acmeblooms.test");
    await page.goto("/leads");
    await page.getByLabel("Search leads").first().fill("711000000");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByRole("link", { name: "Rina" })).toBeVisible();
  });

  test("a phone-sized screen has no sideways scrolling and a menu button", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await loginAs(page, "karim@acmeblooms.test");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(
      page.getByRole("navigation", { name: "Main" }).getByText("Pipeline"),
    ).toBeVisible();
  });
});
