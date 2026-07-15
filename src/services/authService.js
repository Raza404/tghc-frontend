const API_BASE_URL = import.meta.env.VITE_API_URL;

/**
 * Every call here does two things the previous version skipped:
 *  1. Checks `response.ok` — a 4xx/5xx still resolves fetch() with a body,
 *     it doesn't throw on its own.
 *  2. Checks the backend's own `success` flag — a 200 response can still
 *     carry `{ success: false, message: "Invalid code" }`.
 * Callers (VerifyPage, SignupPage, etc.) rely on the thrown Error to know
 * a request actually failed; without this, a wrong OTP or a duplicate
 * signup would silently look like a success.
 */
async function request(path, body) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Network error — check your connection and try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON body — fall through, we still have response.ok to check.
  }

  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || 'Something went wrong. Please try again.');
  }

  return data ?? {};
}

export const authService = {
  async sendOtp(firstName, lastName, email) {
    return request('/auth/send-otp', { firstName, lastName, email });
  },

  async verifyOtp(email, otp) {
    return request('/auth/verify-otp', { email, otp });
  },

  async logout() {
    localStorage.clear();
    return { success: true };
  },
};
