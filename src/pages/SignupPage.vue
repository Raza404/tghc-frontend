<template>
  <TGHCBackground>
    <AuthCard>
      <div class="step-eyebrow">Step 1 of 4</div>
      <div class="tghc-logo-wrap"><TGHCLogo /></div>
      <h1 class="auth-title">Let's get you set up</h1>
      <p class="auth-subtitle">Tell us who you are — we'll send a code to verify your email next.</p>
      <Alert type="error" :message="apiError" />

      <div class="name-row">
        <InputField
          id="firstName" label="First name" placeholder="First name"
          v-model="form.firstName" :error="errors.firstName"
          @update:modelValue="errors.firstName = ''"
        >
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.58-7 8-7s8 3 8 7"/></svg>
          </template>
        </InputField>
        <InputField
          id="lastName" label="Last name" placeholder="Last name"
          v-model="form.lastName" :error="errors.lastName"
          @update:modelValue="errors.lastName = ''"
        >
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.58-7 8-7s8 3 8 7"/></svg>
          </template>
        </InputField>
      </div>

      <InputField
        id="email" label="Email address" type="email" placeholder="your@email.com"
        v-model="form.email" :error="errors.email"
        @update:modelValue="errors.email = ''"
      >
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/></svg>
        </template>
      </InputField>

      <button class="btn-primary" :disabled="loading" style="margin-top:20px" @click="handleSend">
        <template v-if="loading"><span class="spinner"/>Sending…</template>
        <template v-else>Send verification code →</template>
      </button>

      <p class="auth-note">We'll only use this to send your newsletter and verification code.</p>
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
import { authService } from '../services/authService';
import { flowState } from '../store/flowState';

const router = useRouter();

const form = reactive({ firstName: '', lastName: '', email: '' });
const errors = reactive({ firstName: '', lastName: '', email: '' });
const loading = ref(false);
const apiError = ref('');

function validate() {
  const e = {};
  if (!form.firstName.trim()) e.firstName = 'First name is required';
  if (!form.lastName.trim()) e.lastName = 'Last name is required';
  if (!form.email) e.email = 'Email is required';
  else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
  return e;
}

async function handleSend() {
  const e = validate();
  if (Object.keys(e).length) {
    Object.assign(errors, e);
    return;
  }
  loading.value = true;
  apiError.value = '';
  try {
    await authService.sendOtp(form.firstName, form.lastName, form.email);
    flowState.signupData = { ...form };
    router.push({ name: 'verify' });
  } catch (err) {
    apiError.value = err.message || 'Failed to send code. Please try again.';
  } finally {
    loading.value = false;
  }
}
</script>