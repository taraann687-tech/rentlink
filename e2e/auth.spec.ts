import { expect, test } from "@playwright/test";

/**
 * Uses the seeded demo accounts (password RentLink@2026 in local/CI databases).
 * On the live deployment demo passwords are rotated, so these tests target the
 * local/CI environment only.
 */
test.describe("authentication & access control", () => {
  test("anonymous users are redirected away from dashboards", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back");

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/landlord");
    await expect(page).toHaveURL(/\/login/);
  });

  test("tenant can log in and reach the dashboard", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("tenant@rentlink.co.ke");
    await page.locator('input[name="password"]').fill("RentLink@2026");
    await page.getByRole("button", { name: /^Log in$/ }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Karibu");
  });

  test("landlord can log in and see the onboarding checklist or listings", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill("landlord@rentlink.co.ke");
    await page.locator('input[name="password"]').fill("RentLink@2026");
    await page.getByRole("button", { name: /^Log in$/ }).click();

    await expect(page).toHaveURL(/\/landlord/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Karibu");
    await expect(page.getByText(/My listings/i).first()).toBeVisible();
  });

  test("forgot password offers email and SMS options", async ({ page }) => {
    await page.goto("/forgot-password");
    await expect(page.getByRole("button", { name: /Email link/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /SMS code/i })).toBeVisible();
    await expect(page.getByLabel("Email address")).toBeVisible();
  });

  test("invalid reset tokens are rejected", async ({ page }) => {
    await page.goto("/reset-password?token=garbage.token");
    await expect(page.getByText(/invalid or has expired/i)).toBeVisible();
  });

  test("user can export their data and delete their account", async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`;

    await page.goto("/register");
    await page.getByLabel("Full name").fill("E2E Tester");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Phone number").fill("0712345678");
    await page.locator('input[name="password"]').fill("RentLink2026");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: /Create free account/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    // Data export (Kenya DPA / portability)
    const exportRes = await page.request.get("/api/account/export");
    expect(exportRes.status()).toBe(200);
    const exported = await exportRes.json();
    expect(exported.exportFormat).toBe("rentlink-account-export/v1");
    expect(exported.account.email).toBe(email);

    // Self-service deletion
    await page.goto("/account");
    await page.getByRole("button", { name: /Delete account/i }).click();
    await page.locator('input[name="password"]').fill("RentLink2026");
    await page.locator('input[name="confirm"]').fill("DELETE");
    await page.getByRole("button", { name: /Delete permanently/i }).click();
    await expect(page).toHaveURL(/accountDeleted=1/);

    // The account no longer exists — logging in must fail.
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.locator('input[name="password"]').fill("RentLink2026");
    await page.getByRole("button", { name: /^Log in$/ }).click();
    await expect(page.getByText(/invalid|incorrect/i).first()).toBeVisible();
  });
});
