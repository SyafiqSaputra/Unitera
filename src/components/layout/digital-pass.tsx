import Image from "next/image";
import { BrandLockup, UnionMark } from "@/components/brand/union-mark";

export function DigitalPass({ eventName, name, department, ticketNo, qr, team }: {
  eventName: string; name: string; department: string; ticketNo: string; qr?: string; team?: string;
}) {
  return <article className="digital-pass" aria-labelledby="digital-pass-event">
    <header data-surface="dark">
      <BrandLockup /><UnionMark colored className="digital-pass-mark" />
      <h2 id="digital-pass-event">{eventName}</h2>
      <p>{name} · {department}</p>
      <strong className="participant-number">{ticketNo}</strong>
    </header>
    <div className="digital-pass-body">
      {qr ? <div className="digital-pass-qr">
        <Image unoptimized loading="eager" width={512} height={512} src={qr} alt="Kode QR tiket pribadi" />
      </div> : <div className="digital-pass-qr digital-pass-example">Contoh area QR</div>}
      <p>{qr ? "Tunjukkan QR ini kepada petugas." : "Contoh tiket tanpa kode pindai."}</p>
      {team && <p><strong>Tim</strong> · {team}</p>}
    </div>
  </article>;
}
