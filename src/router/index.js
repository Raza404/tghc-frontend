import { createRouter, createWebHistory } from 'vue-router';
import SignupPage from '../pages/SignupPage.vue';
import VerifyPage from '../pages/VerifyPage.vue';
import GoalsPage from '../pages/GoalsPage.vue';
import SuccessPage from '../pages/SuccessPage.vue';

const routes = [
  { path: '/', redirect: '/signup' },
  { path: '/signup', name: 'signup', component: SignupPage },
  { path: '/verify', name: 'verify', component: VerifyPage },
  { path: '/goals', name: 'goals', component: GoalsPage },
  { path: '/success', name: 'success', component: SuccessPage },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    // Matches the original App's window.scrollTo(0, 0) on every navigate
    return { top: 0 };
  },
});

export default router;