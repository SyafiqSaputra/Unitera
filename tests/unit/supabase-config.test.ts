import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabaseConfig } from "@/lib/supabase/config";

describe("Supabase public configuration", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("accepts an HTTP development URL and a publishable key", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test-only");

    expect(getSupabaseConfig()).toEqual({
      url: "http://127.0.0.1:54321",
      publishableKey: "sb_publishable_test-only",
    });
  });

  it("rejects an invalid public key without displaying its value", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "invalid-private-key-test-value");

    expect(getSupabaseConfig).toThrow(/^Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY for UNITERA\.$/);
  });

  it("rejects a non-HTTP URL", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "ftp://localhost");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test-only");

    expect(getSupabaseConfig).toThrow();
  });
});
