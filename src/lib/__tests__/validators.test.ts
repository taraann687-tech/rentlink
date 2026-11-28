import { describe, expect, it } from "vitest";
import { loginSchema, passwordSchema, registerSchema } from "@/lib/validators";

describe("passwordSchema", () => {
  it("accepts strong-enough passwords", () => {
    expect(passwordSchema.safeParse("RentLink2026").success).toBe(true);
  });

  it("rejects short or weak passwords", () => {
    expect(passwordSchema.safeParse("short1").success).toBe(false);
    expect(passwordSchema.safeParse("onlyletters").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
  });
});

describe("registerSchema", () => {
  const base = {
    name: "Brian Kimani",
    email: "Brian@Example.com",
    phone: "0712345678",
    password: "RentLink2026",
    role: "TENANT" as const,
    acceptTerms: true,
  };

  it("accepts a valid registration and lowercases the email", () => {
    const result = registerSchema.safeParse(base);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("brian@example.com");
  });

  it("requires accepting the terms", () => {
    const result = registerSchema.safeParse({ ...base, acceptTerms: false });
    expect(result.success).toBe(false);
  });

  it("rejects invalid phone numbers", () => {
    const result = registerSchema.safeParse({ ...base, phone: "12345" });
    expect(result.success).toBe(false);
  });

  it("allows an optional referral code", () => {
    expect(registerSchema.safeParse({ ...base, ref: "RL3F9A2C1" }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, ref: "" }).success).toBe(true);
  });
});

describe("loginSchema", () => {
  it("accepts a valid email and password", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "x" }).success).toBe(true);
  });

  it("rejects malformed emails", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
  });
});
