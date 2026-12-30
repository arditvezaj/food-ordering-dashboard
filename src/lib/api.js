export const API_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:4040"
).replace(/\/$/, "");

const TOKEN_KEY = "quickbite.token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token
    ? localStorage.setItem(TOKEN_KEY, token)
    : localStorage.removeItem(TOKEN_KEY);

/** Fired when the server rejects our session, so the app can show the login. */
export const SESSION_ENDED = "quickbite:session-ended";

export async function api(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const token = getToken();
  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body && !isForm && { "Content-Type": "application/json" }),
      },
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check that the API is running.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) {
      setToken(null);
      window.dispatchEvent(new Event(SESSION_ENDED));
    }
    const message = data?.message;
    throw new Error(
      (Array.isArray(message) ? message[0] : message) ||
        "Something went wrong. Please try again."
    );
  }
  return data;
}

/** Uploaded images are stored as paths relative to the API. */
export const imageUrl = (url) => (url?.startsWith("/") ? API_URL + url : url);
