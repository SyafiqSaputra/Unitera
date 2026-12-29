import "server-only";

export const passwordFlowCookie = "unitera-password-flow";

export function authLink(path: "/auth/callback" | "/auth/confirm", flow?: "recovery") {
  const origin = new URL(process.env.APP_BASE_URL ?? "http://127.0.0.1:3000");
  if (origin.protocol !== "https:" && !["127.0.0.1", "localhost"].includes(origin.hostname)) {
    throw new Error("APP_BASE_URL harus menggunakan HTTPS.");
  }
  const url = new URL(path, origin);
  if (flow) url.searchParams.set("flow", flow);
  return url;
}
