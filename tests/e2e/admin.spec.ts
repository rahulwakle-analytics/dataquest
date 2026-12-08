import { admin, createLearner, expect, signIn, test } from "./fixtures";

test.describe("admin", () => {
  // Remove anything a failed run left behind, so drafts never pile up in the shared test database.
  test.afterAll(async () => {
    const { data } = await admin().from("lessons").select("id").like("slug", "e2e-lesson-%");
    const ids = (data ?? []).map((l) => l.id);
    if (ids.length) {
      await admin().from("questions").delete().in("lesson_id", ids);
      await admin().from("lessons").delete().in("id", ids);
    }
    await admin().from("announcements").delete().like("title", "Maintenance %");
  });

  test("learners cannot open the admin area", async ({ page }) => {
    const learner = await createLearner();
    await signIn(page, learner.email, learner.password, "/admin");
    await expect(page).toHaveURL(/\/home/);
    await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);
  });

  test("an editor creates, edits and publishes a lesson and adds a quiz question", async ({ page }) => {
    const editor = await createLearner("editor");
    const slug = `e2e-lesson-${Date.now()}`;
    await signIn(page, editor.email, editor.password, "/admin/content?subject=statistics");
    await expect(page.getByRole("heading", { name: "Content and platform management" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Users and progress" })).toHaveCount(0);

    // Create a draft lesson in the first Statistics module.
    const form = page.locator("section", { has: page.getByRole("heading", { name: "New lesson" }) });
    await form.getByLabel("Module").selectOption({ label: "Statistics Essentials: Describing data" });
    await form.getByLabel("Title").fill("E2E boxplots");
    await form.getByLabel("Slug").fill(slug);
    await form.getByLabel("Summary").fill("Reading a box plot.");
    await form.getByRole("button", { name: "Create lesson" }).click();
    await expect(form.getByText("Lesson created as a draft")).toBeVisible();

    const { data: lesson } = await admin().from("lessons").select("id, is_published").eq("slug", slug).single();
    expect(lesson!.is_published).toBe(false);

    // Invalid content is rejected; valid content saves.
    await page.goto(`/admin/lessons/${lesson!.id}`);
    const content = page.getByLabel("Lesson content (JSON)");
    // The editor is an uncontrolled textarea read through FormData, so set its whole value directly:
    // typing into a very large textarea is slow and has been flaky.
    const setContent = (value: string) =>
      content.evaluate((el: HTMLTextAreaElement, v) => {
        el.value = v;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, value);
    // Wait for hydration (the save button is enabled then) so React can't reset the field afterwards.
    await expect(page.getByRole("button", { name: "Save lesson" })).toBeEnabled();
    await setContent('{"objectives": []}');
    await page.getByRole("button", { name: "Save lesson" }).click();
    await expect(page.getByText(/Lesson content: objectives/)).toBeVisible();
    await setContent(JSON.stringify({ objectives: ["Read a box plot"], explanation: ["The box spans the interquartile range."], summary: ["Box = middle 50%."] }));
    await page.getByRole("button", { name: "Save lesson" }).click();
    await expect(page.getByText("Lesson saved.")).toBeVisible();

    // Publish from the editor page.
    await page.getByRole("switch", { name: /Publish lesson E2E boxplots/ }).click();
    await expect(page.getByRole("switch", { name: /Unpublish lesson E2E boxplots/ })).toBeVisible();
    await expect.poll(async () => (await admin().from("lessons").select("is_published").eq("id", lesson!.id).single()).data?.is_published).toBe(true);

    // Add a true/false question for this lesson.
    await page.getByRole("link", { name: "Add a question" }).click();
    await page.getByLabel("Question type").selectOption("true_false");
    await page.getByLabel("Topic").fill("Box plots");
    await page.getByLabel("Prompt").fill("The box in a box plot covers the middle 50% of values.");
    await page.getByLabel("Explanation shown after answering").fill("The box runs from Q1 to Q3.");
    await page.getByRole("button", { name: "Create question" }).click();
    await expect(page.getByText("Question created.")).toBeVisible();
    const { data: q } = await admin().from("questions").select("id, question_options(label, is_correct)").eq("lesson_id", lesson!.id).single();
    expect(q!.question_options).toEqual(expect.arrayContaining([{ label: "True", is_correct: true }, { label: "False", is_correct: false }]));

    // Changes are audited (read with the service role, since editors cannot read the log).
    const { data: log } = await admin().from("audit_logs").select("action").eq("actor_id", editor.id);
    expect(log!.map((l) => l.action)).toEqual(expect.arrayContaining(["lesson.create", "lesson.update", "content.publish", "question.create"]));

    // Editors cannot open admin-only pages.
    await page.goto("/admin/users");
    await expect(page).toHaveURL(/\/admin\?denied=admin-only/);

    await admin().from("questions").delete().eq("id", q!.id);
    await admin().from("lessons").delete().eq("id", lesson!.id);
  });

  test("an admin changes a role and publishes an announcement learners see", async ({ page, browser }) => {
    const boss = await createLearner("admin");
    const learner = await createLearner();
    await admin().from("profiles").update({ display_name: `Target ${learner.id.slice(0, 6)}` }).eq("id", learner.id);
    await signIn(page, boss.email, boss.password, `/admin/users?q=Target ${learner.id.slice(0, 6)}`);
    await page.getByText(`Target ${learner.id.slice(0, 6)}`).click();
    await page.getByLabel("Role").selectOption("editor");
    await page.getByRole("button", { name: "Save user" }).click();
    await expect(page.getByText("User updated.")).toBeVisible();
    expect((await admin().from("profiles").select("role").eq("id", learner.id).single()).data?.role).toBe("editor");
    await admin().from("profiles").update({ role: "learner" }).eq("id", learner.id);

    const title = `Maintenance ${Date.now()}`;
    await page.goto("/admin/announcements");
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Message").fill("New Statistics lessons are live.");
    await page.getByLabel("Publish now").check();
    await page.getByRole("button", { name: "Save announcement" }).click();
    await expect(page.getByText("Announcement saved.")).toBeVisible();

    const ctx = await browser.newContext();
    const lp = await ctx.newPage();
    await signIn(lp, learner.email, learner.password, "/home");
    await expect(lp.getByText(`${title}.`)).toBeVisible();
    await ctx.close();

    await page.goto("/admin/audit");
    await expect(page.getByRole("cell", { name: "user.update" }).first()).toBeVisible();
    await admin().from("announcements").delete().eq("title", title);
  });

  test("an editor uploads a dataset and rejects disallowed files", async ({ page }) => {
    const editor = await createLearner("editor");
    const slug = `e2e-data-${Date.now()}`;
    await signIn(page, editor.email, editor.password, "/admin/resources");
    await page.getByLabel("Title").fill("E2E store sales");
    await page.getByLabel("Slug").fill(slug);
    await page.getByLabel("File").setInputFiles({ name: "evil.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") });
    await page.getByRole("button", { name: "Upload" }).click();
    await expect(page.getByText("Upload a CSV, XLSX, PDF, JSON or PBIX file.")).toBeVisible();
    await expect(page.getByLabel("Title")).toHaveValue("E2E store sales");

    await page.getByLabel("File").setInputFiles({ name: "sales.csv", mimeType: "text/csv", buffer: Buffer.from("store,revenue\nA,100\nB,250\n") });
    await page.getByRole("button", { name: "Upload" }).click();
    await expect(page.getByText("Uploaded as a draft.")).toBeVisible();
    const { data: r } = await admin().from("resources").select("id, storage_path, size_bytes, is_published").eq("slug", slug).single();
    expect(r!.is_published).toBe(false);
    expect(r!.size_bytes).toBeGreaterThan(10);
    const { data: file } = await admin().storage.from("resources").download(r!.storage_path!);
    expect(await file!.text()).toContain("store,revenue");

    await admin().storage.from("resources").remove([r!.storage_path!]);
    await admin().from("resources").delete().eq("id", r!.id);
  });
});
