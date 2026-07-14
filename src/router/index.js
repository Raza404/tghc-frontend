import { createRouter, createWebHistory } from 'vue-router';
import LoginPage from '../pages/LoginPage.vue';
import SignupPage from '../pages/SignupPage.vue';
import VerifyPage from '../pages/VerifyPage.vue';
import GoalsPage from '../pages/GoalsPage.vue';
import SuccessPage from '../pages/SuccessPage.vue';
import { flowState } from '../store/flowState';

const routes = [
  { path: '/', redirect: '/signup' },
  { path: '/login', name: 'login', component: LoginPage },
  { path: '/signup', name: 'signup', component: SignupPage },
  // LoginPage existed in the repo but had no route pointing at it and
  // called an authService.login() that didn't exist yet — both are fixed
  // now, but it's still reachable at /login rather than /verify.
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

// Previously none of these routes were guarded — typing /goals or /success
// directly into the address bar would render the page against a null
// flowState instead of sending the person back into the flow. This checks
// the minimum prerequisite each page actually needs.
router.beforeEach((to) => {
  const requires = to.meta?.requires;
  if (!requires) return true;
  if (requires === 'signupData' && !flowState.signupData) return { name: 'signup' };
  if (requires === 'goals' && !flowState.goals) return { name: 'signup' };
  return true;
});

export default router;