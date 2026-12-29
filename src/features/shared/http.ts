export function apiResult(data: unknown, status = 200) {
  return Response.json({ ok: true, data, meta: { requestId: crypto.randomUUID() } }, {
    status, headers: { "Cache-Control": "no-store" },
  });
}

export function apiError(status: number, code: string, message: string, fields = {}) {
  return Response.json({ ok: false, error: { code, message, fields }, meta: { requestId: crypto.randomUUID() } }, {
    status, headers: { "Cache-Control": "no-store" },
  });
}
