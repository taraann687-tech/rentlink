import { beforeEach, describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { createResetToken, verifyResetToken } from "@/lib/reset-token";

describe("password reset tokens", () => {
  beforeEach(() => {
    process.env.AUTH_SECRET = "test-secret-value-for-unit-tests-0123456789";
  });

  it("creates a token that verifies for the same user", () => {
    const token = createResetToken("user_123");
    expect(verifyResetToken(token)).toEqual({ userId: "user_123" });
  });

  it("rejects a tampered token", () => {
    const token = createResetToken("user_123");
    const [data, signature] = token.split(".");
    const flipped = `${data}.${signature.slice(0, -2)}xx`;
    expect(verifyResetToken(flipped)).toBeNull();
  });

  it("rejects a token signed with a different secret", () => {
    const token = createResetToken("user_123");
    process.env.AUTH_SECRET = "a-different-secret-value-9876543210";
    expect(verifyResetToken(token)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    expect(verifyResetToken("")).toBeNull();
    expect(verifyResetToken("not-a-token")).toBeNull();
    expect(verifyResetToken("abc.def")).toBeNull();
  });

  it("rejects expired tokens", () => {
    // Craft a payload with a past expiry using the same signing scheme.
    const payload = `user_123.${Date.now() - 1000}`;
    const data = Buffer.from(payload).toString("base64url");
    const sig = createHmac("sha256", process.env.AUTH_SECRET!)
      .update(payload)
      .digest("base64url");
    expect(verifyResetToken(`${data}.${sig}`)).toBeNull();
  });
});
