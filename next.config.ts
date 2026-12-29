import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  devIndicators: false,
  experimental: { agentUpgrade: false },
  logging: {
    incomingRequests: {
      ignore: [/^\/auth\/callback(?:[/?]|$)/, /^\/(?:admin|api\/v1)\/events\/[^/]+\/registrations(?:[?]|$)/],
    },
  },
  poweredByHeader: false,
};

export default config;
