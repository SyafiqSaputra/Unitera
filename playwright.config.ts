import { defineConfig } from "@playwright/test";

const port = 4317;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL, browserName: "chromium", reducedMotion: "reduce" },
  webServer: {
    command: `node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${port}`,
    env: { UNITERA_ENABLE_DESIGN_PREVIEW: "true" },
    url: baseURL,
    reuseExistingServer: false,
  },
});
