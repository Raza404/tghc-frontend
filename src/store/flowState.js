/**
 * flowState — a tiny reactive singleton that replaces the `pageState`
 * object the original React app passed between pages via onNavigate(to, state).
 *
 * Kept deliberately framework-minimal (no Pinia/Vuex) since this is the
 * only piece of cross-page state in the whole app. If the app grows,
 * swap this for Pinia without touching component logic — the shape is
 * intentionally the same.
 */
import { reactive } from 'vue';

export const flowState = reactive({
  signupData: null, // { firstName, lastName, email }
  goals: null,       // { primaryGoal, secondaryGoals }
  user: null,        // { firstName, lastName, email }
  // Set from the OTP-verify / login response if the backend returns one.
  // Kept in memory only (not localStorage) so it can't be read by anything
  // that manages to get script access to the page after the fact, and so
  // it's naturally cleared on refresh instead of lingering silently.
  token: null,
});

export function resetFlowState() {
  flowState.signupData = null;
  flowState.goals = null;
  flowState.user = null;
  flowState.token = null;
}
