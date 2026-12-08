import { expect, test } from "./fixtures";

test("visitor can use the interview prep hub", async ({ page }) => {
  await page.goto("/interview");
  await expect(page.getByRole("heading", { name: "Walk into the interview ready" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Data Analyst Interview Essentials/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /final assessment/i })).toBeVisible();
  const sql = page.locator("#sql a[href^='/practice/sql/']");
  expect(await sql.count()).toBeGreaterThan(5);
  await page.getByRole("button", { name: "Show what a good answer covers" }).first().click();
  await sql.first().click();
  await expect(page).toHaveURL(/\/practice\/sql\//);
});
