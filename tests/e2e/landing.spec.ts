import { expect, test } from "./fixtures";

test.describe("Landing page", () => {
  test("shows the live catalogue and every link resolves", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Become a data analyst");
    // Subject cards come from the database, not hard-coded copy.
    const subjects = page.locator("#subjects li a");
    await expect(subjects).toHaveCount(10);
    await expect(page.getByRole("link", { name: /Create a free account/ })).toHaveAttribute("href", "/signup");

    const hrefs = await page.$$eval("main a[href^='/']", (as) => [...new Set(as.map((a) => a.getAttribute("href")!.split("#")[0]))]);
    expect(hrefs.length).toBeGreaterThan(15);
    for (const href of hrefs) {
      const res = await request.get(href || "/", { maxRedirects: 5 });
      expect(res.status(), href).toBeLessThan(400);
    }
  });
});
