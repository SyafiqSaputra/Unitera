import Link from "next/link";
import { AccessShell } from "@/components/layout/access-shell";

export default function NotFound() {
  return <AccessShell title="Halaman tidak tersedia" skipLabel="Lewati ke konten">
    <p>Periksa alamat halaman atau kembali ke beranda UNITERA.</p>
    <Link href="/">Kembali ke beranda</Link>
  </AccessShell>;
}
