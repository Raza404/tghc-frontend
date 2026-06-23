<template>
  <TGHCBackground>
    <AuthCard>
      <div class="tghc-logo-wrap"><TGHCLogo /></div>

      <div class="success-icon-wrap">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>

      <h1 class="auth-title" style="font-size:26px">
        You're all set,<br />{{ name }}!
      </h1>
      <p style="text-align:center;color:#6b7280;font-size:15px;line-height:1.6;margin-bottom:28px">
        Your personalized TGHC newsletters are<br />now configured and ready to go.
      </p>

      <div v-if="imagesLoading" class="success-loading">
        <span class="spinner" />
      </div>

      <template v-else>
        <div v-if="primaryGoal" class="goal-summary-block">
          <p class="goal-summary-label">Primary Health Goal</p>
          <div class="primary-goal-wrap">
            <GoalCard :goal="primaryGoal" size="large" readonly />
          </div>

          <template v-if="secondaryGoalObjs.length > 0">
            <p class="goal-summary-label" style="margin-top:24px">Additional Focus Areas</p>
            <div class="secondary-goal-grid">
              <GoalCard
                v-for="g in secondaryGoalObjs"
                :key="g.id"
                :goal="g"
                size="small"
                readonly
              />
            </div>
          </template>
        </div>
      </template>

      <button class="btn-primary" @click="goToSite">
        Back to TGHC website →
      </button>
    </AuthCard>
  </TGHCBackground>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';

import TGHCBackground from '../components/TGHCBackground.vue';
import AuthCard from '../components/AuthCard.vue';
import TGHCLogo from '../components/TGHCLogo.vue';
import GoalCard from '../components/GoalCard.vue';

import { TGHC_GOALS } from '../services/constants';
import { getGoalImages, attachImagesToGoals } from '../services/goalImageService';
import { flowState } from '../store/flowState';

const name = computed(() => flowState.signupData?.firstName || 'there');

const imagesLoading = ref(true);
const goalsWithImages = ref(TGHC_GOALS.map((g) => ({ ...g, images: [] })));

onMounted(async () => {
  try {
    const imagesByKey = await getGoalImages();
    goalsWithImages.value = attachImagesToGoals(TGHC_GOALS, imagesByKey);
  } catch (err) {
    // Degrade gracefully: goal cards still render with their fallback mark.
    goalsWithImages.value = TGHC_GOALS.map((g) => ({ ...g, images: [] }));
  } finally {
    imagesLoading.value = false;
  }
});

const primaryGoal = computed(() =>
  goalsWithImages.value.find((g) => g.name === flowState.goals?.primaryGoal)
);

const secondaryGoalObjs = computed(() =>
  (flowState.goals?.secondaryGoals || [])
    .map((goalName) => goalsWithImages.value.find((g) => g.name === goalName))
    .filter(Boolean)
);

function goToSite() {
  window.location.href = 'https://tghclinic.com';
}
</script>

<style scoped>
.success-loading {
  display: flex;
  justify-content: center;
  padding: 24px 0;
}

.goal-summary-block {
  margin-bottom: 28px;
}

.goal-summary-label {
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  margin-bottom: 10px;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  text-align: center;
}

.primary-goal-wrap {
  max-width: 280px;
  margin: 0 auto;
}

.secondary-goal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
</style>