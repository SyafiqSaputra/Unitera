"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ActionForm } from "@/components/forms/action-form";
import { confirmEmail } from "@/features/identity/actions";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function TokenConfirmation() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => null);
  if (hash === null) return <p>Memeriksa tautan…</p>;

  const query = new URLSearchParams(hash.slice(1));
  const token = query.get("token_hash");
  const type = query.get("type");
  const accessToken = query.get("access_token");
  const refreshToken = query.get("refresh_token");
  if (!type || !(token || (type === "invite" && accessToken && refreshToken))) return <p>Tautan tidak valid. <Link href="/login">Kembali ke login</Link>.</p>;

  return (
    <ActionForm action={confirmEmail} label="Konfirmasi">
      <input type="hidden" name="token" value={token ?? ""} />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="accessToken" value={accessToken ?? ""} />
      <input type="hidden" name="refreshToken" value={refreshToken ?? ""} />
      <p>Lanjutkan untuk mengonfirmasi tautan yang dikirim ke email Anda.</p>
    </ActionForm>
  );
}
