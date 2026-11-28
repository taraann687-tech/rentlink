import { expect, test } from "@playwright/test";

test.describe("public marketplace", () => {
  test("homepage renders the hero and live listings", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Find a home");
    await expect(page.getByText("Featured rentals").or(page.getByText("Recently added")).first()).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
  });

  test("search filters by town and shows results", async ({ page }) => {
    await page.goto("/properties?town=Ruiru");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Ruiru");
    await expect(page.locator("article").first()).toBeVisible();
    await expect(page.getByText(/matching your search/i)).toBeVisible();
  });

  test("listing detail shows price, safety notice and share button", async ({ page }) => {
    await page.goto("/properties?town=Ruiru");
    // The image wrapper link has no box of its own (fill images are absolute),
    // so click the title link inside the card instead.
    await page.locator("article a:has(h3)").first().click();
    await expect(page.getByText(/KSh/).first()).toBeVisible();
    await expect(
      page.getByText(/Always arrange a property viewing and verify the landlord before making any payment/i),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Share on WhatsApp/i })).toBeVisible();
  });

  test("location landing page renders unique content", async ({ page }) => {
    await page.goto("/rent/ruiru");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Houses for rent in Ruiru");
    await expect(page.getByText("Unit type")).toBeVisible();
    await expect(page.getByText("Kamakis shopping centre")).toBeVisible();
  });

  test("guides index links to an article", async ({ page }) => {
    await page.goto("/guides");
    await page.getByRole("link", { name: /How to rent a house in Kenya/i }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("How to rent a house in Kenya");
    await expect(page.getByText(/View the property before any payment/i)).toBeVisible();
  });

  test("legal pages are reachable", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Privacy policy");
    await page.goto("/terms");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Terms");
  });
});
