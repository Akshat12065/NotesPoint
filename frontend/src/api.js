// base is set to /api/v1 in development and when in .env the vite url is used then it is set to production.
const BASE = `${import.meta.env.VITE_API_URL || ''}/api/v1`

async function request(path, options = {}) {
  const headers = { ...options.headers }
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json"
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  })

  let result
  try {
    result = await res.json()
  } catch {
    throw new Error("Server returned invalid response.")
  }

  if (!res.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.")
  }

  return result.data
}

export const loginUser    = (data) => request("/auth/login",    { method: "POST", body: JSON.stringify(data) })
export const registerUser = (data) => request("/auth/register", { method: "POST", body: JSON.stringify(data) })
export const getCurrentUser = ()   => request("/auth/me")
export const logoutUser     = ()   => request("/auth/logout",   { method: "POST" })
export const getOptions     = ()   => request("/options")

export const getNotes = (filters = {}) => {
  const p = new URLSearchParams(Object.entries(filters).filter(([, v]) => v))
  return request(`/notes${p.toString() ? `?${p}` : ""}`)
}

export const getNoteReviews = (noteId) => request(`/notes/${noteId}/reviews`)
export const submitReview   = (noteId, data) =>
  request(`/notes/${noteId}/review`, { method: "POST", body: JSON.stringify(data) })

export const buyNote       = (noteId) => request(`/notes/${noteId}/buy`, { method: "POST" })
export const verifyPayment = (data)   => request("/payment/verify", { method: "POST", body: JSON.stringify(data) })

export const getPurchases   = () => request("/purchases")
export const getSellerNotes = () => request("/seller/notes")

// Upload with multipart form data (PDF + cover image)
export async function uploadNote(formData) {
  const res = await fetch(`${BASE}/seller/notes`, {
    method: "POST",
    body: formData,
    credentials: "include",
  })
  let result
  try {
    result = await res.json()
  } catch {
    throw new Error("Server returned invalid response.")
  }
  if (!res.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.")
  }
  return result.data
}
