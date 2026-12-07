import { expect, test } from "@playwright/test";

test("signed-out visitors are sent to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/);
});

test("an employee can sign in with a test persona", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: /Erin Employee/ }).click();
  await expect(page.getByRole("heading", { name: /Welcome, Erin Employee/ })).toBeVisible();
});
