import { test, expect } from "@playwright/test";

if (process.env.PORTFOLIO_BROWSER_CHANNEL) {
  test.use({ channel: process.env.PORTFOLIO_BROWSER_CHANNEL });
}

const base = "http://127.0.0.1:8765/";
for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(
    "navigation, evidence and interaction at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(base);
      await page.keyboard.press("Tab");
      await expect(page.locator(".skip")).toBeFocused();
      const pin = page.getByRole("button", {
        name: /Testing, Software quality assurance/i,
      });
      await pin.focus();
      await expect(page.locator("#map-detail .map-panel:not([inert]) strong")).toHaveText(
        "Software quality assurance",
      );
      await page.getByRole("button", { name: "Switch to light theme" }).click();
      await page.goto(base + "work.html");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      const cards = page.locator(".card[data-tags]");
      await expect(cards).toHaveCount(44);
      for (const filter of await page.locator("button[data-filter]").all()) {
        const tag = await filter.getAttribute("data-filter");
        const n = await cards.evaluateAll(
          (nodes, t) =>
            nodes.filter(
              (c) => t === "all" || c.dataset.tags.split(" ").includes(t),
            ).length,
          tag,
        );
        await filter.focus();
        await page.keyboard.press("Enter");
        await expect(filter).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator("#skill-description")).toContainText(/.{26,}/);
        await expect(page.locator(".card:visible")).toHaveCount(n);
        await expect(page.locator("#filter-status")).toHaveText(
          "Showing " + n + " of 44 projects",
        );
        for (const zone of await page.locator(".zone").all()) {
          const visible = await zone.locator(".card:not([hidden])").count();
          if (visible) await expect(zone).toBeVisible();
          else await expect(zone).toBeHidden();
        }
      }
      await page.locator('.portfolio-nav a[href="#engineering"]').click();
      await expect(page.locator(".card:visible")).toHaveCount(44);
      await page.getByRole("searchbox").fill("New Normal");
      await expect(page.locator(".card:visible")).toHaveCount(1);
      await page.reload();
      await expect(page.getByRole("searchbox")).toHaveValue("New Normal");
      await page.locator(".card:visible h3 a").click();
      await expect(page.locator("h1")).toHaveText(
        "New Normal: Private Android Health App",
      );
      await page.goBack();
      await expect(page.locator(".card:visible")).toHaveCount(1);
      await page.getByRole("searchbox").fill("unmatchable-xyz");
      await expect(page.locator("#empty")).toBeVisible();
      await page.getByRole("button", { name: "Clear filters" }).click();
      await expect(page.locator(".card:visible")).toHaveCount(44);
      await page.goto(base + "index.html#career-pathways");
      await page
        .getByRole("link", { name: "Software quality assurance" })
        .last()
        .click();
      await expect(page.locator("h1")).toHaveText("Software quality assurance");
      await page.locator('h3 a[href="case-study-new-normal.html"]').click();
      await expect(page.locator('[id^="section-"]')).toHaveCount(16);
      await expect(page.getByRole("heading", { name: "My role", exact: true })).toBeVisible();
      await page
        .locator('.page-head .skills a[href="skills.html#data-validation"]')
        .click();
      await expect(page.locator("#data-validation")).toBeVisible();
      await expect(page.locator("#data-validation a")).not.toHaveCount(0);
      await page.goto(base + "lab.html");
      await page.getByRole("button", { name: "Calibration" }).click();
      await expect(page.locator("#stage-info .stage-panel:not([inert])")).toContainText(
        "Normalized value",
      );
      await page.getByRole("button", { name: "Index (2018 = 100)" }).click();
      await expect(page.locator("#traffic")).toContainText("326");
      await page.locator("#fault").check();
      await page.locator("#advance").click();
      await page.locator("#advance").click();
      await page.locator("#advance").click();
      await expect(page.locator("#run-state")).toContainText("stopped");
      await page.locator("#fault").uncheck();
      await page.locator("#advance").click();
      await page.locator("#advance").click();
      await expect(page.locator("#advance")).toBeDisabled();
      await page.locator("#restart").click();
      await expect(page.locator("#run-state")).toContainText("Ready");
      for (const file of [
        "index.html",
        "work.html",
        "lab.html",
        "case-study-hrrp.html",
        "case-study-beauty-platform.html",
        "pathway-software-qa.html",
      ]) {
        await page.goto(base + file);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          file,
        ).toBeTruthy();
      }
      expect(errors).toEqual([]);
    },
  );
}

for (const width of [390, 1440]) {
  test("complete homepage directory at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base);
    await page.getByRole("link", { name: "View All Projects" }).click();
    const directory = page.locator("#projects");
    const visible = directory.locator("li:visible");
    await expect(visible).toHaveCount(44);
    const search = directory.getByRole("searchbox");
    await search.fill("wordle");
    await expect(visible).toHaveCount(1);
    await visible.getByRole("link").click();
    await page.locator(".crumb").click();
    await expect(visible).toHaveCount(44);
    await directory.getByRole("combobox").selectOption({ label: "Healthcare analytics" });
    await search.fill("snowflake");
    await expect(visible).toHaveCount(1);
    await directory.getByRole("button", { name: "Clear filters" }).click();
    await expect(visible).toHaveCount(44);
    await expect(search).toBeFocused();
  });
}
