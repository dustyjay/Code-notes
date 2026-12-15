const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export async function api<T = any> (path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}/api/v1${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message = body?.message;
    throw new Error(Array.isArray(message) ? message.join(', ') : message || 'Request failed');
  }
  return body as T;
}
