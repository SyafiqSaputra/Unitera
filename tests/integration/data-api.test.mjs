import assert from "node:assert/strict";
import { test } from "node:test";

const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

assert.ok(configuredUrl, "Set NEXT_PUBLIC_SUPABASE_URL to the local development API URL.");
assert.ok(key?.startsWith("sb_publishable_"), "Set the local Supabase publishable key.");

const apiUrl = new URL(configuredUrl);
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(apiUrl.hostname), "Run this suite against a local Supabase instance.");

function getRestSchema(schema) {
  return fetch(new URL("/rest/v1/", apiUrl), {
    headers: {
      apikey: key,
      accept: "application/openapi+json",
      "accept-profile": schema,
    },
    signal: AbortSignal.timeout(45_000),
  });
}

test("the publishable key can reach the explicitly exposed Data API schema", async () => {
  const response = await getRestSchema("api");
  assert.equal(response.status, 200);
  const document = await response.json();
  assert.ok(document.paths, "The Data API returns its OpenAPI paths.");
});

test("the Data API rejects requests for the private schema", async () => {
  const response = await getRestSchema("unitera_private");
  assert.equal(response.status, 406);
  assert.equal((await response.json()).code, "PGRST106");
});
