import { expect, test } from "@playwright/test";

test.describe("study material", () => {
  test("visitor browses study notes, cheat sheet and glossary without an account", async ({ page }) => {
    await page.goto("/study");
    await expect(page.getByRole("heading", { level: 1, name: /Revise faster/ })).toBeVisible();
    await page.getByRole("link", { name: /^Excel/ }).first().click();

    await expect(page).toHaveURL(/\/study\/excel$/);
    await expect(page.getByRole("heading", { level: 1, name: "Excel study notes" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeVisible();
    // Notes are compiled from lessons and link back to them.
    const firstLesson = page.locator("article h4 a").first();
    await expect(firstLesson).toHaveAttribute("href", /^\/courses\/excel\//);

    const formats = page.getByRole("navigation", { name: "Study format" });
    await formats.getByRole("link", { name: "Cheat sheet" }).click();
    await expect(page).toHaveURL(/view=cheatsheet/);
    await expect(page.locator("pre").first()).toBeVisible();

    await formats.getByRole("link", { name: "Glossary" }).click();
    await expect(page).toHaveURL(/view=glossary/);
    await expect(page.getByRole("navigation", { name: "Jump to letter" })).toBeVisible();

    await page.getByRole("navigation", { name: "Level" }).getByRole("link", { name: "Advanced" }).click();
    await expect(page).toHaveURL(/level=advanced/);
    await expect(page.getByText("Glossary · Advanced")).toBeVisible();
  });

  test("study material is in the main navigation and linked from subject pages", async ({ page }) => {
    await page.goto("/courses/sql");
    await page.getByRole("link", { name: "Open study notes" }).click();
    await expect(page).toHaveURL(/\/study\/sql$/);
    // SQL lessons carry no key terms yet, so the glossary tab is not offered.
    await expect(page.getByRole("link", { name: "Glossary" })).toHaveCount(0);
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Study Material" })).toHaveAttribute("aria-current", "page");
  });
});
