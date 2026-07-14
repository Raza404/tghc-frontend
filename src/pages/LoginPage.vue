<template>
  <TGHCBackground>
    <AuthCard>
      <div class="tghc-logo-wrap"><TGHCLogo /></div>
      <h1 class="auth-title">Login</h1>
      <Alert type="error" :message="apiError" />

      <InputField
        label="Email"
        id="login-email"
        type="email"
        placeholder="Type your email"
        v-model="email"
        :error="errors.email"
        @update:modelValue="errors.email = ''"
      >
        <template #icon>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.58-7 8-7s8 3 8 7"/></svg>
        </template>
      </InputField>

      <InputField
        label="Password"
        id="login-password"
        :type="showPass ? 'text' : 'password'"
        placeholder="Type your password"
        v-model="password"
        :error="errors.password"
        @update:modelValue="errors.password = ''"
      >
        <template #icon>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </template>
        <template #rightEl>
          <button class="input-toggle" type="button" :aria-label="showPass ? 'Hide password' : 'Show password'" @click="showPass = !showPass">
            <svg v-if="showPass" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </template>
      </InputField>

      <div class="forgot-wrap">
        <a href="#" class="auth-link" style="font-size:13px" @click.prevent>Forgot password?</a>
      </div>

      <div class="terms-wrap">
        <input type="checkbox" class="terms-checkbox" id="terms" v-model="agreed" />
        <label for="terms">By submitting this form, you agree to the <a href="#" class="auth-link">Terms of Use</a> and <a href="#" class="auth-link">Privacy Policy.</a></label>
      </div>

      <button class="btn-primary" :disabled="loading || !agreed" @click="handleLogin">
        <template v-if="loading"><span class="spinner"/>Logging in…</template>
        <template v-else>LOGIN</template>
      </button>

      <button class="btn-google" @click="handleGoogle">
        <GoogleIcon /> Continue with Google
      </button>

      <p class="auth-footer">
        Not registered yet? Please <span class="auth-link" @click="goSignup">signup</span>
      </p>
      <p class="auth-footer" style="margin-top:4px">
        Back to <a :href="TGHC_SITE_URL" class="auth-link" target="_blank" rel="noreferrer">tghclinic.com</a>
      </p>
    </AuthCard>
  </TGHCBackground>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import TGHCBackground from '../components/TGHCBackground.vue';
import AuthCard from '../components/AuthCard.vue';
import TGHCLogo from '../components/TGHCLogo.vue';
import InputField from '../components/InputField.vue';
import Alert from '../components/Alert.vue';
import GoogleIcon from '../components/GoogleIcon.vue';
import { authService } from '../services/authService';
import { flowState } from '../store/flowState';
import { TGHC_SITE_URL } from '../services/constants';

const router = useRouter();

const email = ref('');
const password = ref('');
const showPass = ref(false);
const agreed = ref(true);
const errors = reactive({ email: '', password: '' });
const loading = ref(false);
const apiError = ref('');

function validate() {
  const e = {};
  if (!email.value) e.email = 'Email is required';
  else if (!/\S+@\S+\.\S+/.test(email.value)) e.email = 'Enter a valid email address';
  if (!password.value) e.password = 'Password is required';
  return e;
}

async function handleLogin() {
  const e = validate();
  if (Object.keys(e).length) {
    Object.assign(errors, e);
    return;
  }
  loading.value = true;
  apiError.value = '';
  try {
    const res = await authService.login(email.value, password.value);
    flowState.user = res.user;
    if (res.token) flowState.token = res.token;
    // Original redirected to the external TGHC site on "dashboard".
    window.location.href = TGHC_SITE_URL;
  } catch (err) {
    apiError.value = err.message || 'Login failed. Please try again.';
  } finally {
    loading.value = false;
  }
}

function handleGoogle() {
  alert('Google OAuth — connect to your identity provider');
}

function goSignup() {
  router.push({ name: 'signup' });
}
</script>
