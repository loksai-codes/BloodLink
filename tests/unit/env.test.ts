import { describe, expect, it } from "vitest";
import { EnvError, parseEnv } from "@/config/env";

const valid = {
  NEO4J_URI: "neo4j://localhost:7687",
  NEO4J_USERNAME: "neo4j",
  NEO4J_PASSWORD: "test-password",
  GROQ_API_KEY: "test-key",
  GROQ_TEXT_MODEL: "text-model",
  GROQ_VISION_MODEL: "vision-model",
  TWILIO_ACCOUNT_SID: "AC" + "0".repeat(32),
  TWILIO_AUTH_TOKEN: "test-token",
  TWILIO_WHATSAPP_FROM: "whatsapp:+14155238886",
  PUBLIC_BASE_URL: "https://example.com/",
  ADMIN_PASSWORD: "admin-pass",
  SESSION_SECRET: "s".repeat(32),
  CRON_SECRET: "c".repeat(16),
};

describe("parseEnv", () => {
  it("accepts a complete config and applies defaults", () => {
    const env = parseEnv(valid);
    expect(env.NEO4J_DATABASE).toBe("neo4j");
    expect(env.ENABLE_SIMULATOR).toBe(false);
    expect(env.APP_TIMEZONE).toBe("Asia/Kolkata");
    expect(env.PUBLIC_BASE_URL).toBe("https://example.com");
  });

  it("accepts AuraDB URIs and parses ENABLE_SIMULATOR", () => {
    const env = parseEnv({ ...valid, NEO4J_URI: "neo4j+s://abcd.databases.neo4j.io", ENABLE_SIMULATOR: "true" });
    expect(env.ENABLE_SIMULATOR).toBe(true);
  });

  it("lists every missing variable by name, treating empty strings as missing", () => {
    try {
      parseEnv({ ...valid, GROQ_API_KEY: "", NEO4J_PASSWORD: undefined });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(EnvError);
      const msg = (e as Error).message;
      expect(msg).toContain("GROQ_API_KEY is required");
      expect(msg).toContain("NEO4J_PASSWORD is required");
    }
  });

  it("never includes secret values in the error message", () => {
    const secret = "short-secret-value";
    try {
      parseEnv({ ...valid, SESSION_SECRET: secret, TWILIO_ACCOUNT_SID: "bad-sid-value" });
      expect.unreachable();
    } catch (e) {
      const msg = (e as Error).message;
      expect(msg).toContain("SESSION_SECRET");
      expect(msg).toContain("TWILIO_ACCOUNT_SID");
      expect(msg).not.toContain(secret);
      expect(msg).not.toContain("bad-sid-value");
    }
  });
});
