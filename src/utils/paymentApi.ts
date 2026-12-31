/**
 * Calls a payment API endpoint trying the cPanel PHP route first and falling back
 * to the Node/Express route (used in local dev and AI Studio preview).
 */
export async function fetchPaymentApi<T = Record<string, unknown>>(
  phpPath: string,
  nodePath: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T }> {
  const endpoints = [phpPath, nodePath];

  for (const endpoint of endpoints) {
    try {
      const resp = await fetch(endpoint, init);
      const ct = resp.headers.get('content-type') || '';
      const isJson = ct.includes('application/json');

      // On Node preview, .php returns 404/405/non-JSON -> try Node route.
      // On cPanel, if PHP file is missing/not executed -> try fallback (then fail cleanly).
      if (resp.status === 404 || resp.status === 405 || !isJson) {
        continue;
      }

      const data = (await resp.json().catch(() => ({}))) as T;
      return { ok: resp.ok, status: resp.status, data };
    } catch {
      continue;
    }
  }

  return { ok: false, status: 503, data: {} as T };
}
