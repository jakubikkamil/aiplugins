import { expect, test } from "@playwright/test";

async function signInAs(page: import("@playwright/test").Page, persona: RegExp) {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: persona }).click();
  await expect(page.getByRole("heading", { name: /Welcome/ })).toBeVisible();
}

test("employee records hours; only managers can export", async ({ page, browser }) => {
  await signInAs(page, /Erin Employee/);
  await page.goto("/hours");
  await page.getByLabel("Day").fill("2026-12-01");
  await page.getByLabel("Minutes worked").fill("450");
  await page.getByLabel("Note (optional)").fill("=cmd|' /C calc'!A0");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved");
  await expect(page.getByRole("cell", { name: "7 h 30 min" })).toBeVisible();

  // the SERVER rejects invalid input (browser checks switched off, as an attacker would)
  // and the user sees a plain-language error next to the field
  await page.locator("form").first().evaluate((f) => f.setAttribute("novalidate", ""));
  await page.getByLabel("Day").fill("2026-12-02");
  await page.getByLabel("Minutes worked").fill("2000");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByText("A day has at most 24 hours")).toBeVisible();

  // employees may not export
  await page.goto("/team/export");
  await expect(page).toHaveURL(/\/forbidden/);

  const managerPage = await (await browser.newContext()).newPage();
  await signInAs(managerPage, /Max Manager/);
  const res = await managerPage.request.get("/team/export");
  expect(res.status()).toBe(200);
  const csv = await res.text();
  expect(csv).toContain('"Erin Employee","2026-12-01","450"');
});
