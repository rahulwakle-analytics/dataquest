import { admin, createLearner, expect, signIn, test } from "./fixtures";

test.describe("practice XP", () => {
  test("a signed-in learner's verified practice solve is saved and earns XP once", async ({ page }) => {
    const learner = await createLearner();
    await signIn(page, learner.email, learner.password, "/practice/powerbi");
    await page.waitForURL("**/practice/powerbi");

    const { data: ex } = await admin().from("challenges").select("id, slug, xp_reward, payload").eq("engine", "powerbi").eq("slug", "star-schema-basics").single();
    const payload = ex!.payload as { options: string[]; answer: number };
    const card = page.locator("article#star-schema-basics");
    await card.getByRole("radio", { name: payload.options[payload.answer] }).check();
    await card.getByRole("button", { name: /check/i }).click();
    await expect(card.getByText("Solved")).toBeVisible();

    await expect
      .poll(async () => (await admin().from("xp_events").select("amount").eq("user_id", learner.id).eq("source_type", "challenge").eq("source_id", ex!.id)).data?.length)
      .toBe(1);

    // Reloading and solving again never awards a second time.
    await page.reload();
    await expect(page.locator("article#star-schema-basics").getByText("Solved")).toBeVisible();
    const { data: solves } = await admin().from("challenge_solves").select("challenge_id").eq("user_id", learner.id);
    expect(solves).toHaveLength(1);

    await page.goto("/home");
    await expect(page.getByText(/Practice|challenge/i).first()).toBeVisible();
  });
});
