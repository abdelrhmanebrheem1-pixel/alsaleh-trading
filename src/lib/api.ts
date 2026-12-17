export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { "X-Requested-With": "fetch" };
  let body: BodyInit | undefined;
  if (opts.body instanceof FormData) body = opts.body;
  else if (opts.body !== undefined) { headers["Content-Type"] = "application/json"; body = JSON.stringify(opts.body); }
  let res: Response;
  try { res = await fetch(path, { method: opts.method ?? "GET", headers, body, credentials: "same-origin" }); }
  catch { throw new ApiError("تعذر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى.", 0); }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && path.startsWith("/api/admin") && !path.endsWith("/login") && !path.endsWith("/me")) window.dispatchEvent(new Event("admin-unauthorized"));
    throw new ApiError(data?.error ?? "حدث خطأ غير متوقع.", res.status);
  }
  return data as T;
}

export async function uploadImage(file: File): Promise<string> {
  const fd = new FormData(); fd.append("file", file);
  return (await api<{ url: string }>("/api/admin/upload", { method: "POST", body: fd })).url;
}

export const qs = (o: Record<string, string | number | undefined | null>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== "" && v !== 0) p.set(k, String(v));
  const s = p.toString(); return s ? `?${s}` : "";
};
