export function isDesignPreviewEnabled() {
  return process.env.NODE_ENV === "development" || process.env.UNITERA_ENABLE_DESIGN_PREVIEW === "true";
}

export const previewAreas = {
  peserta: { name: "Peserta", title: "Tiket dan agenda" },
  admin: { name: "Admin", title: "Operasional acara" },
  petugas: { name: "Petugas", title: "Check-in peserta" },
  juri: { name: "Juri", title: "Sesi penilaian" },
} as const;

export function isPreviewArea(area: string): area is keyof typeof previewAreas {
  return Object.hasOwn(previewAreas, area);
}
