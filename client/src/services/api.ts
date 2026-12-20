const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message: string, public status?: number) { super(message); this.name = 'ApiError' }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try { response = await fetch(`${baseUrl}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } }) }
  catch { throw new ApiError('Could not connect to Omni AI. Check that the backend is running and try again.') }
  if (!response.ok) {
    let detail = `Request failed (${response.status}).`
    try { const body = await response.json() as { detail?: string }; if (body.detail) detail = body.detail } catch { /* use status text */ }
    throw new ApiError(detail, response.status)
  }
  return response.json() as Promise<T>
}

export { baseUrl }
