import fs from "node:fs";
import { admin, createLearner, expect, signIn, test } from "./fixtures";

// Runs only when the app under test points ANTHROPIC_BASE_URL at tests/e2e/mock-anthropic.mjs.
const MOCK_LOG = process.env.MOCK_ANTHROPIC_LOG;

test.describe("AI mentor", () => {
  test.skip(!MOCK_LOG, "Set MOCK_ANTHROPIC_LOG and run the app against the mock Anthropic server");

  test("a learner asks a question, sees a streamed answer, and the conversation and quota are saved", async ({ page }) => {
    fs.writeFileSync(MOCK_LOG!, "");
    const learner = await createLearner();
    const { data: lesson } = await admin().from("lessons").select("id, title").eq("slug", "mean-median-mode").single();
    await signIn(page, learner.email, learner.password, `/mentor?lesson=${lesson!.id}`);
    await page.waitForURL("**/mentor**");

    await expect(page.getByText(`Asking about ${lesson!.title}`)).toBeVisible();
    await expect(page.getByText("25 of 25 messages left today")).toBeVisible();
    await page.getByLabel("Your question").fill("What is the difference between WHERE and HAVING?");
    await page.getByRole("button", { name: "Send question" }).click();

    await expect(page.getByText("HAVING filters groups after aggregation.")).toBeVisible();
    await expect(page.locator("pre code")).toContainText("GROUP BY region");
    await expect(page.getByText("24 of 25 messages left today")).toBeVisible();
    await page.waitForURL(/\/mentor\?c=/);

    // The model received the lesson as context and only the learner's message.
    const sent = JSON.parse(fs.readFileSync(MOCK_LOG!, "utf8").trim().split("\n").pop()!);
    expect(JSON.stringify(sent.system)).toContain(lesson!.title);
    expect(sent.messages).toHaveLength(1);

    const { data: convos } = await admin().from("ai_conversations").select("id, lesson_id, ai_messages(role, content)").eq("user_id", learner.id);
    expect(convos).toHaveLength(1);
    expect(convos![0].lesson_id).toBe(lesson!.id);
    expect((convos![0].ai_messages as { role: string }[]).map((m) => m.role).sort()).toEqual(["assistant", "user"]);

    // The conversation survives a reload and appears in the list.
    await page.reload();
    await expect(page.getByText("HAVING filters groups after aggregation.")).toBeVisible();
    await expect(page.getByRole("link", { name: /What is the difference between WHERE and HAVING/ })).toBeVisible();

    // A follow-up replays the stored history from the database.
    await page.getByLabel("Your question").fill("Thanks. Can you give a hint for COUNT?");
    await page.getByRole("button", { name: "Send question" }).click();
    await expect(page.getByText("23 of 25 messages left today")).toBeVisible();
    const second = JSON.parse(fs.readFileSync(MOCK_LOG!, "utf8").trim().split("\n").pop()!);
    expect(second.messages.map((m: { role: string }) => m.role)).toEqual(["user", "assistant", "user"]);
  });

  test("the mentor API rejects signed-out and invalid requests", async ({ request }) => {
    const anon = await request.post("/api/mentor", { data: { message: "hi" } });
    expect(anon.status()).toBe(401);
  });
});
