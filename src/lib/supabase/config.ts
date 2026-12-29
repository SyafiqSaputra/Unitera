import { z } from "zod";

const configSchema = z.object({
  url: z.url({ protocol: /^https?$/ }),
  publishableKey: z.string().startsWith("sb_publishable_").min(16),
});

export function getSupabaseConfig() {
  const config = configSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });

  if (!config.success) {
    throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY for UNITERA.");
  }

  return config.data;
}
