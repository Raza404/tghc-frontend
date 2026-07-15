<template>
  <TGHCBackground>
    <AuthCard>
      <div class="step-eyebrow">Step 2 of 4</div>
      <div class="tghc-logo-wrap"><TGHCLogo /></div>
      <h1 class="auth-title">Verify your email</h1>
      <p class="otp-subtitle">
        Enter the verification code sent to<br/>
        <strong style="color:#374151">{{ email }}</strong>
      </p>

      <Alert v-if="error" type="error" :message="error" />

      <div class="otp-container" @paste="handlePaste">
        <input
          v-for="(digit, i) in otp"
          :key="i"
          :ref="el => (inputRefs[i] = el)"
          class="otp-box"
          type="tel"
          inputmode="numeric"
          maxlength="1"
          :value="digit"
          :aria-label="`Digit ${i + 1}`"
          @input="handleOtpChange(i, $event.target.value)"
          @keydown="handleKeyDown(i, $event)"
        />
      </div>

      <button class="btn-primary" :disabled="loading || otp.join('').length < 6" @click="handleVerify">
        <template v-if="loading"><span class="spinner"/>Verifying…</template>
        <template v-else>Verify code</template>
      </button>

      <div class="resend-row">
        <span>Didn't receive the code?</span>
        <span v-if="canResend" class="auth-link" @click="handleResend">Resend code</span>
        <span v-else style="color:#9ca3af">Resend in {{ countdown }}s</span>
      </div>

      <p class="auth-footer" style="margin-top:12px">
        <span class="auth-link" @click="changeEmail">← Change email</span>
      </p>
    </AuthCard>
  </TGHCBackground>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import TGHCBackground from '../components/TGHCBackground.vue';
import AuthCard from '../components/AuthCard.vue';
import TGHCLogo from '../components/TGHCLogo.vue';
import Alert from '../components/Alert.vue';
import { authService } from '../services/authService';
import { flowState } from '../store/flowState';

const router = useRouter();

const email = computed(() => flowState.signupData?.email || 'your email');

const otp = ref(['', '', '', '', '', '']);
const inputRefs = ref([]);
const loading = ref(false);
const error = ref('');
const countdown = ref(60);
const canResend = ref(false);
let timer = null;

function startCountdown() {
  clearTimer();
  countdown.value = 60;
  canResend.value = false;
  timer = setInterval(() => {
    countdown.value -= 1;
    if (countdown.value <= 0) {
      canResend.value = true;
      clearTimer();
    }
  }, 1000);
}

function clearTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

onMounted(startCountdown);
onBeforeUnmount(clearTimer);

function handleOtpChange(idx, val) {
  const v = val.replace(/\D/g, '').slice(-1);
  otp.value[idx] = v;
  if (v && idx < 5) {
    inputRefs.value[idx + 1]?.focus();
  }
}

function handleKeyDown(idx, e) {
  if (e.key === 'Backspace' && !otp.value[idx] && idx > 0) {
    inputRefs.value[idx - 1]?.focus();
  }
}

function handlePaste(e) {
  const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
  if (text.length === 6) {
    otp.value = text.split('');
    inputRefs.value[5]?.focus();
  }
  e.preventDefault();
}

async function handleVerify() {
  const code = otp.value.join('');
  if (code.length < 6) {
    error.value = 'Please enter the complete 6-digit code.';
    return;
  }
  loading.value = true;
  error.value = '';
  try {
    const result = await authService.verifyOtp(email.value, code);
    if (result?.token) flowState.token = result.token;
    if (result?.user) flowState.user = result.user;
    router.push({ name: 'goals' });
  } catch (err) {
    // authService now throws with the backend's actual message (e.g. "Invalid
    // code") when the request fails or verification is rejected, instead of
    // silently resolving — fall back to a generic message only if it didn't
    // provide one.
    error.value = err.message || 'Invalid verification code. Please check and try again.';
    otp.value = ['', '', '', '', '', ''];
    inputRefs.value[0]?.focus();
  } finally {
    loading.value = false;
  }
}

async function handleResend() {
  if (!canResend.value) return;
  startCountdown();
  error.value = '';
  const d = flowState.signupData;
  if (!d) return;
  try {
    await authService.sendOtp(d.firstName, d.lastName, d.email);
  } catch (err) {
    // Previously unhandled — a failed resend would throw inside an async
    // click handler and vanish silently instead of telling the user.
    error.value = err.message || 'Failed to resend code. Please try again.';
  }
}

function changeEmail() {
  router.push({ name: 'signup' });
}
</script>
