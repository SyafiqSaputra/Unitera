import { getAccount } from "@/features/identity/account";
import { apiError, apiResult } from "@/features/shared/http";

export async function GET() {
  try {
    const account = await getAccount();
    return account ? apiResult(account) : apiError(401, "UNAUTHENTICATED", "Login dengan email terverifikasi.");
  } catch {
    return apiError(500, "REQUEST_FAILED", "Akun belum dapat dimuat.");
  }
}
