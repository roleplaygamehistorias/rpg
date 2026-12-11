import { expect, test } from "@playwright/test";

test("renders the signed-out authentication screen", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("./");
  await expect(page).toHaveURL(/\/rpg\/$/);
  await expect(page.getByRole("heading", { name: "Entre para continuar" })).toBeVisible();
  const signInButton = page.getByRole("button", { name: "Continuar com Google" });
  await expect(signInButton).toBeVisible();
  await expect(signInButton).toBeEnabled();
  await expect(page.getByText("A autenticação é protegida pelo Google e pelo Supabase.")).toBeVisible();
  await expect(page.getByText(/Auth session missing!/i)).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath(testInfo.project.name + "-auth-desktop.png"), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(signInButton).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  await page.screenshot({ path: testInfo.outputPath(testInfo.project.name + "-auth-mobile.png"), fullPage: true });
  expect(pageErrors).toEqual([]);
});

test("renders the authenticated dashboard responsively", async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  const user = {
    id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated",
    email: "jogador@example.com", email_confirmed_at: "2026-12-11T10:00:00.000Z", phone: "",
    confirmed_at: "2026-12-11T10:00:00.000Z", last_sign_in_at: "2026-12-11T10:00:00.000Z",
    app_metadata: { provider: "google", providers: ["google"] },
    user_metadata: { full_name: "Alex Silva", name: "Alex Silva", avatar_url: "" },
    identities: [], created_at: "2026-12-11T10:00:00.000Z", updated_at: "2026-12-11T10:00:00.000Z",
  };
  const session = {
    access_token: "test-access-token", refresh_token: "test-refresh-token", token_type: "bearer",
    expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user,
  };
  const encodedSession = "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");
  await page.context().addCookies([{ name: "sb-fbhhfwrzenrvnilkzbaa-auth-token", value: encodedSession, url: "http://127.0.0.1:4173" }]);
  await page.route("**/auth/v1/user**", async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(user) });
  });
  await page.route("**/rest/v1/profiles**", async (route) => {
    await route.fulfill({
      status: 200, contentType: "application/json", headers: { "content-range": "0-0/1" },
      body: JSON.stringify({ id: user.id, display_name: "Alex Silva", avatar_url: null }),
    });
  });
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Olá, Alex Silva." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Minhas campanhas" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Meus personagens" })).toBeVisible();
  await expect(page.getByText("Suas campanhas aparecerão aqui")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath(testInfo.project.name + "-dashboard-desktop.png"), fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { name: "Olá, Alex Silva." })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navegação mobile" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  await page.screenshot({ path: testInfo.outputPath(testInfo.project.name + "-dashboard-mobile.png"), fullPage: true });
  expect(pageErrors).toEqual([]);
});
