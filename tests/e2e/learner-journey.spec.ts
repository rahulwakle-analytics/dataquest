import { correctOptionLabels, createLearner, expect, signIn, test } from "./fixtures";

test.describe("learner journey", () => {
  test("visitor can browse the catalogue and read a lesson without an account", async ({ page }) => {
    await page.goto("/courses");
    await expect(page.getByRole("heading", { name: "Everything a data analyst needs to learn" })).toBeVisible();
    await page.getByRole("link", { name: /SQL Ask questions of any database/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "SQL" })).toBeVisible();
    await page.locator('main a[href="/courses/sql/sql-fundamentals"]').first().click();
    await expect(page.getByRole("heading", { level: 1, name: "SQL Fundamentals" })).toBeVisible();
    await page.locator('main a[href="/courses/sql/sql-fundamentals/select"]').first().click();
    await expect(page.getByRole("heading", { level: 1, name: "SELECT" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in to take the quiz" })).toBeVisible();
  });

  test("protected pages redirect to sign in", async ({ page }) => {
    await page.goto("/my-learning");
    await expect(page).toHaveURL(/\/login\?next=%2Fmy-learning/);
  });

  test("learner passes a topic quiz, completes the lesson and earns XP once", async ({ page }) => {
    const { email, password } = await createLearner();
    const slug = "sql-sql-fundamentals-select";
    const key = await correctOptionLabels(slug);
    await signIn(page, email, password, `/quizzes/${slug}`);
    await expect(page.getByRole("heading", { name: /SELECT: topic quiz/ })).toBeVisible();
    await page.getByRole("button", { name: "Start quiz" }).click();

    for (let i = 0; i < key.size; i++) {
      const prompt = (await page.locator("#question-prompt").textContent())!.trim();
      for (const label of key.get(prompt)!) await page.getByRole("radio", { name: new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).click();
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByText("Correct", { exact: true })).toBeVisible();
      if (i < key.size - 1) await page.getByRole("button", { name: "Next question" }).click();
    }
    await page.getByRole("button", { name: "See results" }).click();
    await page.waitForURL(/\/quizzes\/attempt\//);
    await expect(page.getByRole("heading", { name: "Passed" })).toBeVisible();
    // 15 quiz XP + 20 lesson XP + first-lesson and first-quiz badges (10 each).
    await expect(page.getByText("+55 XP")).toBeVisible();
    await expect(page.getByText("First Step")).toBeVisible();

    await page.getByRole("link", { name: "Back to the lesson" }).click();
    await expect(page.getByText("Lesson completed")).toBeVisible();
  });

  test("end-of-quiz mode saves answers, warns about unanswered questions and shows a review", async ({ page }) => {
    const { email, password } = await createLearner();
    await signIn(page, email, password, "/quizzes/sql-sql-fundamentals-retrieving-data-test");
    await page.getByRole("button", { name: "Start quiz" }).click();
    await page.getByRole("radio").first().click();
    await expect(page.getByText("Answer saved")).toBeVisible();
    // Reload: the attempt resumes with the saved answer.
    await page.reload();
    await page.getByRole("button", { name: "Resume attempt" }).click();
    await expect(page.getByRole("button", { name: /Question 1, answered/ })).toBeVisible();
    await page.getByRole("button", { name: "Submit now" }).click();
    await expect(page.getByRole("dialog", { name: "Submit with unanswered questions?" })).toBeVisible();
    await page.getByRole("button", { name: "Submit anyway" }).click();
    await page.waitForURL(/\/quizzes\/attempt\//);
    await expect(page.getByRole("heading", { name: "Not passed yet" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Review answers" })).toBeVisible();
    await expect(page.getByText("Not answered").first()).toBeVisible();
  });
});
