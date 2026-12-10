import { expect, test } from "@playwright/test";

test("renders the authentication page and captures a screenshot", async ({
  page,
}, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("./");
  await expect(page).toHaveURL(/\/rpg\/$/);
  await expect(
    page.getByRole("heading", { name: "Autenticação" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Entrar com Google" }),
  ).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath(`${testInfo.project.name}.png`),
    fullPage: true,
  });

  expect(pageErrors).toEqual([]);
});
