import { test, expect, type Page } from "@playwright/test";

// Helpers that clear localStorage before each scenario so tests are hermetic.
async function freshContext(page: Page) {
  await page.goto("/");
  await page.evaluate(() => window.localStorage.clear());
}

async function statusOf(page: Page) {
  const badge = page.getByTestId("handshake-status");
  await expect(badge).toBeVisible();
  return badge.getAttribute("data-status");
}

// Mint a fresh signed handshake token by calling the server endpoint in the
// same browser context. This exercises the real HMAC-signing serverFn path.
async function mintToken(page: Page): Promise<string> {
  const token = await page.evaluate(async () => {
    const mod = await import("/src/lib/peace-handshake.functions.ts");
    const { token } = await mod.issuePeaceHandshake();
    return token as string;
  });
  expect(token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  return token;
}

test.describe("Peace handshake E2E flow", () => {
  test("valid signed token in ?handshake= bypasses LoginGate and shows 'connected'", async ({ page }) => {
    await freshContext(page);
    const token = await mintToken(page);

    await page.goto(`/?handshake=${encodeURIComponent(token)}`);
    // URL param must be consumed and stripped
    await expect.poll(() => page.url()).not.toContain("handshake=");

    // Once connected, the gate unmounts and the real app renders
    await expect(page.getByRole("banner")).toBeVisible();
    // The status badge lives inside the gate; when connected the gate is gone
    await expect(page.getByTestId("handshake-status")).toHaveCount(0);

    // localStorage retains the signed token, not the plain phrase
    const stored = await page.evaluate(() =>
      window.localStorage.getItem("triagon.peace_handshake_v2"),
    );
    expect(stored).not.toBeNull();
    expect(stored!).toContain(token);
  });

  test("invalid token surfaces 'Ungültig' status and keeps gate visible", async ({ page }) => {
    await freshContext(page);
    await page.goto("/?handshake=not-a-real-token");

    await expect.poll(() => statusOf(page)).toBe("invalid");
    await expect(page.getByText("Peace Handshake · Ungültig")).toBeVisible();
    // gate still blocking the app
    await expect(page.getByPlaceholder("Sicherheits-Passwort eingeben")).toBeVisible();
  });

  test("expired stored token invalidates itself and shows 'Kein Handshake'", async ({ page }) => {
    await freshContext(page);
    // Pre-seed an already-expired storage entry
    await page.evaluate(() => {
      window.localStorage.setItem(
        "triagon.peace_handshake_v2",
        JSON.stringify({ token: "expired.stub", exp: 1 }),
      );
    });
    await page.goto("/");
    await expect.poll(() => statusOf(page)).toBe("missing");
    const stored = await page.evaluate(() =>
      window.localStorage.getItem("triagon.peace_handshake_v2"),
    );
    expect(stored).toBeNull();
  });

  test("tampered signature is rejected by server verification", async ({ page }) => {
    await freshContext(page);
    const token = await mintToken(page);
    // Flip the last character of the signature segment
    const [payload, sig] = token.split(".");
    const tampered = `${payload}.${sig.slice(0, -1)}${sig.endsWith("A") ? "B" : "A"}`;
    await page.goto(`/?handshake=${encodeURIComponent(tampered)}`);
    await expect.poll(() => statusOf(page)).toBe("invalid");
  });
});