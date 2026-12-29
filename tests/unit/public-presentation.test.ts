import { describe, expect, it } from "vitest";
import { campaignAction } from "@/features/events/public-presentation";

const event = { slug: "simulasi", registrationOpen: true, availableSlots: 1 };

describe("public campaign actions", () => {
  it("routes visitors to the missions when there is no public event", () => {
    expect(campaignAction(null).href).toBe("/#misi");
  });

  it("keeps the existing application flow when confirmed capacity is full", () => {
    expect(campaignAction(event)).toMatchObject({ href: "/register", label: "Daftar UNITERA" });
    expect(campaignAction({ ...event, availableSlots: 0 })).toMatchObject({
      href: "/register", label: "Ajukan pendaftaran",
    });
  });

  it("takes visitors to information before registration and to login when it closes", () => {
    const closed = { ...event, registrationOpen: false };
    expect(campaignAction({ ...closed, registrationPhase: "UPCOMING" })).toMatchObject({ href: "/event/simulasi" });
    expect(campaignAction({ ...closed, registrationPhase: "UPCOMING" }, true)).toMatchObject({ href: "#informasi" });
    expect(campaignAction({ ...closed, registrationPhase: "CLOSED" })).toMatchObject({
      href: "/login", status: "Pendaftaran ditutup.",
    });
    expect(campaignAction({ ...closed, registrationPhase: "ONGOING" })).toMatchObject({ label: "Masuk ke portal" });
  });
});
