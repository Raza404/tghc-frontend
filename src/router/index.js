import { createRouter, createWebHistory } from 'vue-router';
import SignupPage from '../pages/SignupPage.vue';
import VerifyPage from '../pages/VerifyPage.vue';
import GoalsPage from '../pages/GoalsPage.vue';
import SuccessPage from '../pages/SuccessPage.vue';
import { flowState } from '../store/flowState';

const routes = [
  { path: '/', redirect: '/signup' },
  // No /login route — the whole flow is OTP-only signup through to
  // success. LoginPage.vue and authService.login() were removed; there
  // was never a real password-based account system to log into.
  { path: '/signup', name: 'signup', component: SignupPage },
  { path: '/verify', name: 'verify', component: VerifyPage, meta: { requires: 'signupData' } },
  { path: '/goals', name: 'goals', component: GoalsPage, meta: { requires: 'signupData' } },
  { path: '/success', name: 'success', component: SuccessPage, meta: { requires: 'goals' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    // Matches the original App's window.scrollTo(0, 0) on every navigate
    return { top: 0 };
  },
});

// Typing /goals or /success directly into the address bar without having
// gone through signup/verify first sends you back to /signup instead of
// rendering against a null flowState.
router.beforeEach((to) => {
  const requires = to.meta?.requires;
  if (!requires) return true;
  if (requires === 'signupData' && !flowState.signupData) return { name: 'signup' };
  if (requires === 'goals' && !flowState.goals) return { name: 'signup' };
  return true;
});

export default router;
