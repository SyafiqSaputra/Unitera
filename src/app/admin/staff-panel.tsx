import { ActionForm } from "@/components/forms/action-form";
import { OperationsConfirmation } from "@/components/forms/operations-confirmation";
import { listStaff } from "@/features/identity/staff";
import { inviteStaff, revokeStaff } from "@/features/identity/staff-actions";

const labels = { PENDING: "Diproses", SENT: "Menunggu konfirmasi", FAILED: "Pengiriman gagal", ACCEPTED: "Aktif", REVOKED: "Dicabut" };

export async function StaffPanel({ eventId }: { eventId: string }) {
  const invitations = await listStaff(eventId);
  return (
    <details>
      <summary>Staf dan juri</summary>
      <ActionForm action={inviteStaff} label="Kirim undangan">
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="key" value={crypto.randomUUID()} />
        <label>Email staf <input name="email" type="email" required /></label>
        <div className="workflow-field">
          <label htmlFor={eventId + "-staff-role"}>Peran</label>
          <select id={eventId + "-staff-role"} name="role" defaultValue="REGISTRATION_STAFF">
            <option value="REGISTRATION_STAFF">Petugas registrasi</option>
            <option value="MISSION_JUDGE">Juri</option>
          </select>
        </div>
      </ActionForm>
      {invitations.length ? (
        <ul>{invitations.map((item) => <li key={item.id} className="workflow-card">
          <p>{item.email} · {item.role === "MISSION_JUDGE" ? "Juri" : "Petugas registrasi"} · {labels[item.status]}</p>
          {item.status !== "REVOKED" && <OperationsConfirmation trigger="Cabut akses"
            description={"Undangan dan akses acara " + item.email + " akan dicabut."}>
            <ActionForm action={revokeStaff} label="Konfirmasi pencabutan">
              <input type="hidden" name="eventId" value={eventId} />
              <input type="hidden" name="invitationId" value={item.id} />
            </ActionForm>
          </OperationsConfirmation>}
        </li>)}</ul>
      ) : <p>Belum ada undangan staf.</p>}
    </details>
  );
}
