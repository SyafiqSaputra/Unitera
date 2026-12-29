import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.generated";
import { getSupabaseConfig } from "./config";

export async function createSupabaseServerClient(writable = true) {
  const store = await cookies();
  const { url, publishableKey } = getSupabaseConfig();

  return createServerClient<Database, "api">(url, publishableKey, {
    db: { schema: "api" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (updates) => {
        if (!writable) return;
        for (const { name, value, options } of updates) {
          store.set(name, value, options);
        }
      },
    },
  });
}
