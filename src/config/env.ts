/**
 * Server-only environment configuration.
 *
 * Values are read from the project's `.env` file (loaded by Next.js at runtime and by
 * `@next/env` for scripts), validated with zod, and cached. Validation runs on first use,
 * so `next build` does not need secrets, but any code path that needs config fails fast
 * with a list of the variables that are missing or invalid. Values are never included in
 * error messages.
 *
 * Never import this file from a client component.
 */
import { loadEnvConfig } from "@next/env";
import { z } from "zod";

if (typeof window !== "undefined") {
  throw new Error("src/config/env.ts is server-only and must not be imported in the browser.");
}

const required = (name: string) => z.string({ error: `${name} is required` }).trim().min(1, `${name} is required`);

const booleanString = z
  .enum(["true", "false", "1", "0"], { error: "must be true or false" })
  .transform((v) => v === "true" || v === "1");

export const envSchema = z.object({
  // Neo4j
  NEO4J_URI: required("NEO4J_URI").regex(
    /^(neo4j|neo4j\+s|neo4j\+ssc|bolt|bolt\+s|bolt\+ssc):\/\/.+/,
    "NEO4J_URI must start with neo4j://, neo4j+s://, bolt:// or bolt+s://",
  ),
  NEO4J_USERNAME: required("NEO4J_USERNAME"),
  NEO4J_PASSWORD: required("NEO4J_PASSWORD"),
  NEO4J_DATABASE: z.string().trim().min(1).default("neo4j"),

  // Groq
  GROQ_API_KEY: required("GROQ_API_KEY"),
  GROQ_TEXT_MODEL: required("GROQ_TEXT_MODEL"),
  GROQ_VISION_MODEL: required("GROQ_VISION_MODEL"),

  // Twilio WhatsApp
  TWILIO_ACCOUNT_SID: required("TWILIO_ACCOUNT_SID").regex(/^AC[0-9a-zA-Z]{32}$/, "TWILIO_ACCOUNT_SID must look like AC + 32 characters"),
  TWILIO_AUTH_TOKEN: required("TWILIO_AUTH_TOKEN"),
  TWILIO_WHATSAPP_FROM: required("TWILIO_WHATSAPP_FROM").regex(
    /^whatsapp:\+[1-9]\d{6,14}$/,
    "TWILIO_WHATSAPP_FROM must look like whatsapp:+14155238886",
  ),
  PUBLIC_BASE_URL: required("PUBLIC_BASE_URL")
    .pipe(z.url({ protocol: /^https?$/, error: "PUBLIC_BASE_URL must be an http(s) URL" }))
    .transform((v) => v.replace(/\/+$/, "")),

  // App
  ADMIN_PASSWORD: required("ADMIN_PASSWORD").min(8, "ADMIN_PASSWORD must be at least 8 characters"),
  SESSION_SECRET: required("SESSION_SECRET").min(32, "SESSION_SECRET must be at least 32 characters"),
  CRON_SECRET: required("CRON_SECRET").min(16, "CRON_SECRET must be at least 16 characters"),
  ENABLE_SIMULATOR: booleanString.default(false),
  APP_TIMEZONE: z.string().trim().min(1).default("Asia/Kolkata"),
});

export type Env = z.infer<typeof envSchema>;

export class EnvError extends Error {
  constructor(public readonly problems: string[]) {
    super(
      `Invalid environment configuration. Fix these in your .env file:\n` +
        problems.map((p) => `  - ${p}`).join("\n"),
    );
    this.name = "EnvError";
  }
}

/** Validate an env-like object. Pure; used directly by tests. Error messages never contain values. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  // Treat empty strings as unset so defaults apply and "required" messages are clear.
  const cleaned: Record<string, string | undefined> = {};
  for (const key of Object.keys(envSchema.shape)) {
    const value = source[key];
    cleaned[key] = value === undefined || value.trim() === "" ? undefined : value;
  }

  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => {
      const name = String(issue.path[0] ?? "env");
      return issue.message.startsWith(name) ? issue.message : `${name}: ${issue.message}`;
    });
    throw new EnvError([...new Set(problems)]);
  }
  return result.data;
}

let cached: Env | undefined;
let loaded = false;

/** Load `.env` from the project root (no-op inside Next.js, which already loaded it). */
function loadDotEnv() {
  if (loaded) return;
  loaded = true;
  loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production", { info: () => {}, error: console.error });
}

/** Validated, cached environment. Throws `EnvError` listing every problem on first call. */
export function getEnv(): Env {
  if (cached) return cached;
  loadDotEnv();
  cached = parseEnv(process.env);
  return cached;
}

/** Test helper: clear the cache so the next `getEnv()` re-reads `process.env`. */
export function resetEnvCache() {
  cached = undefined;
}
