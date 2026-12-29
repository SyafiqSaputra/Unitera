"use client";

import Link from "next/link";
import { AccessShell } from "@/components/layout/access-shell";
import { buttonVariants } from "@/components/ui/button";

export default function RouteError() {
  return <AccessShell title="Halaman belum bisa dimuat" skipLabel="Lewati ke konten">
    <p>Periksa koneksi dan coba muat ulang halaman.</p>
    <div className="access-links mt-4">
      <button type="button" className={buttonVariants()} onClick={() => window.location.reload()}>Coba lagi</button>
      <Link href="/">Kembali ke beranda</Link>
    </div>
  </AccessShell>;
}
