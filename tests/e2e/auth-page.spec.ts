import { expect, test } from "@playwright/test";

test("renders the authentication page on desktop and mobile", async ({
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
    page.getByText(
      "Vamos validar a entrada com Google e a criação do perfil no Supabase.",
    ),
  ).toBeVisible();

  // A clean, signed-out browser should not report the absence of a session
  // as an authentication failure.
  await expect(page.getByText("Auth session missing!", { exact: true })).toHaveCount(0);
  await expect(page.getByText(/PKCE code verifier not found in storage/i)).toHaveCount(0);

  const signInButton = page.getByRole("button", {
    name: "Entrar com Google",
  });
  await expect(signInButton).toBeVisible();
  await expect(signInButton).toBeEnabled();
  await expect(
    page.getByText("Nenhuma senha do Google é armazenada nesta aplicação."),
  ).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath(testInfo.project.name + "-desktop.png"),
    fullPage: true,
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { name: "Autenticação" })).toBeVisible();
  await expect(signInButton).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);

  await page.screenshot({
    path: testInfo.outputPath(testInfo.project.name + "-mobile.png"),
    fullPage: true,
  });

  expect(pageErrors).toEqual([]);
});
