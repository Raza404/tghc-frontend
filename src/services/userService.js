import { flowState } from '../store/flowState';

const API_BASE_URL = import.meta.env.VITE_API_URL;

export const userService = {
  async saveGoals(email, primaryGoal, secondaryGoals) {
    let response;
    try {
      response = await fetch(`${API_BASE_URL}/user/goals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Attach the session token when we have one, so the backend can
          // verify this save is actually coming from the person who owns
          // `email` rather than trusting the body's email field alone.
          // Previously nothing was ever sent here — any caller could POST
          // goals for any address.
          ...(flowState.token ? { Authorization: `Bearer ${flowState.token}` } : {}),
        },
        body: JSON.stringify({ email, primaryGoal, secondaryGoals }),
      });
    } catch {
      throw new Error('Network error — check your connection and try again.');
    }

    let data = null;
    try {
      data = await response.json();
    } catch {
      // ignore, response.ok check below still applies
    }

    if (!response.ok || data?.success === false) {
      throw new Error(data?.message || 'Something went wrong saving your goals. Please try again.');
    }

    return data ?? {};
  },
};
