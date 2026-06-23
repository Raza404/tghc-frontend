<template>
  <div class="goals-bg">
    <div class="tghc-bg-shape2" style="top:40px;right:40px;opacity:0.5" />
    <div class="tghc-bg-shape3" style="bottom:40px;left:60px;opacity:0.5" />
    <div class="goals-container">
      <div class="step-bar">
        <div v-for="(_, i) in steps" :key="i" :class="`step-dot${i === 2 ? ' active' : ''}`" />
      </div>

      <div class="goals-header page-enter">
        <div style="margin-bottom:12px"><TGHCLogo :size="52" /></div>
        <h1 class="goals-title">Select Your Health Goals</h1>
        <p class="goals-subtitle">Personalize your TGHC newsletter experience</p>
      </div>

      <!-- Images loading state -->
      <div v-if="imagesLoading" class="goals-loading-state page-enter">
        <span class="spinner" />
        <p>Loading your goal options…</p>
      </div>

      <!-- Images failed to load -->
      <div v-else-if="imagesError" class="goals-error-state page-enter">
        <p>We couldn't load goal images right now. You can still select your goals below.</p>
        <button class="btn-retry" @click="loadGoalImages">Try again</button>
      </div>

      <template v-if="!imagesLoading">
        <!-- Primary Goal Section -->
        <div class="goals-section page-enter">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
            <h2 class="goals-section-title">Select Your Primary Goal</h2>
            <span :style="{ fontSize: '13px', fontWeight: 600, color: primaryGoal ? '#6d28d9' : '#9ca3af' }">
              {{ primaryGoal ? 'Selected' : 'Required' }}
            </span>
          </div>
          <p class="goals-section-desc">Choose the health outcome most important to you.</p>

          <div v-if="primaryGoalName" class="selection-summary" style="margin-bottom:16px">
            <span class="sel-badge primary">{{ primaryGoalName }}</span>
          </div>

          <div class="goal-grid">
            <GoalCard
              v-for="goal in goalsWithImages"
              :key="goal.id"
              :goal="goal"
              :state="getCardState(goal.id, true)"
              :is-primary-section="true"
              :primary-goal-id="primaryGoal"
              @primaryClick="togglePrimary"
            />
          </div>
        </div>

        <!-- Secondary Goals Section -->
        <div class="goals-section page-enter">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
            <h2 class="goals-section-title">Select Up To 4 Secondary Goals</h2>
            <span :style="{ fontSize: '13px', fontWeight: 600, color: secondaryGoals.length > 0 ? '#9d174d' : '#9ca3af' }">
              {{ secondaryGoals.length }}/4 selected
            </span>
          </div>
          <p class="goals-section-desc">Choose additional goals you would like to improve.</p>

          <div v-if="secondaryGoalNames.length > 0" class="secondary-goals-list" style="margin-bottom:16px">
            <span v-for="n in secondaryGoalNames" :key="n" class="sel-badge secondary">{{ n }}</span>
          </div>

          <div class="goal-grid">
            <GoalCard
              v-for="goal in goalsWithImages"
              :key="goal.id"
              :goal="goal"
              :state="getCardState(goal.id, false)"
              :is-primary-section="false"
              :primary-goal-id="primaryGoal"
              @secondaryClick="toggleSecondary"
            />
          </div>
        </div>
      </template>

      <div class="goals-footer">
        <button class="btn-continue" :disabled="!canContinue || saving" @click="handleContinue">
          <template v-if="saving"><span class="spinner" />Saving…</template>
          <template v-else>CONTINUE →</template>
        </button>
      </div>

      <p v-if="saveError" style="text-align:center;color:#fca5a5;font-size:13px;margin-top:12px">
        {{ saveError }}
      </p>
      <p v-else-if="!primaryGoal" style="text-align:center;color:rgba(255,255,255,0.7);font-size:13px;margin-top:12px">
        Please select a primary goal to continue
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import TGHCLogo from '../components/TGHCLogo.vue';
import GoalCard from '../components/GoalCard.vue';
import { TGHC_GOALS } from '../services/constants';
import { userService } from '../services/userService';
import { getGoalImages, attachImagesToGoals } from '../services/goalImageService';
import { flowState } from '../store/flowState';

const router = useRouter();

const steps = ['signup', 'verify', 'goals', 'success', 'dashboard'];
const MAX_SECONDARY_GOALS = 4;

const primaryGoal = ref('');
const secondaryGoals = ref([]);

const saving = ref(false);
const saveError = ref('');

const imagesLoading = ref(true);
const imagesError = ref(false);
const goalsWithImages = ref(TGHC_GOALS.map((g) => ({ ...g, images: [] })));

async function loadGoalImages() {
  imagesLoading.value = true;
  imagesError.value = false;

  try {
    const imagesByKey = await getGoalImages();
    goalsWithImages.value = attachImagesToGoals(TGHC_GOALS, imagesByKey);
  } catch (err) {
    // Fail gracefully: goals stay selectable, just without rotating images.
    imagesError.value = true;
    goalsWithImages.value = TGHC_GOALS.map((g) => ({ ...g, images: [] }));
  } finally {
    imagesLoading.value = false;
  }
}

onMounted(loadGoalImages);

function togglePrimary(id) {
  primaryGoal.value = primaryGoal.value === id ? '' : id;
  secondaryGoals.value = secondaryGoals.value.filter((g) => g !== id);
}

function toggleSecondary(id) {
  if (secondaryGoals.value.includes(id)) {
    secondaryGoals.value = secondaryGoals.value.filter((g) => g !== id);
    return;
  }
  if (secondaryGoals.value.length >= MAX_SECONDARY_GOALS) return;
  secondaryGoals.value = [...secondaryGoals.value, id];
}

function getCardState(id, isPrimarySection) {
  if (isPrimarySection) return primaryGoal.value === id ? 'primary' : 'none';
  if (id === primaryGoal.value) return 'blocked';
  if (secondaryGoals.value.includes(id)) return 'secondary';
  if (secondaryGoals.value.length >= MAX_SECONDARY_GOALS) return 'maxed';
  return 'none';
}

const canContinue = computed(() => !!primaryGoal.value);

const primaryGoalName = computed(
  () => TGHC_GOALS.find((g) => g.id === primaryGoal.value)?.name || ''
);
const secondaryGoalNames = computed(() =>
  TGHC_GOALS.filter((g) => secondaryGoals.value.includes(g.id)).map((g) => g.name)
);

async function handleContinue() {
  if (!canContinue.value) return;

  saving.value = true;
  saveError.value = '';

  try {
    const primaryGoalNameValue = primaryGoalName.value;
    const secondaryGoalNamesValue = secondaryGoalNames.value;

    await userService.saveGoals(
      flowState.user?.email || flowState.signupData?.email,
      primaryGoalNameValue,
      secondaryGoalNamesValue
    );

    flowState.goals = {
      primaryGoal: primaryGoalNameValue,
      secondaryGoals: secondaryGoalNamesValue,
    };

    router.push({ name: 'success' });
  } catch (err) {
    saveError.value = 'Something went wrong saving your goals. Please try again.';
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.goals-loading-state,
.goals-error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 48px 0;
  color: rgba(255, 255, 255, 0.85);
  text-align: center;
}

.btn-retry {
  border: 1px solid rgba(255, 255, 255, 0.4);
  background: transparent;
  color: #fff;
  padding: 8px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
  transition: background 0.2s ease;
}

.btn-retry:hover {
  background: rgba(255, 255, 255, 0.12);
}
</style>