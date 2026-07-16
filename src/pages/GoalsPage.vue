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
        <h1 class="goals-title">Let's personalize your newsletter</h1>
        <p class="goals-subtitle">Every edition will be tailored around your health priorities.</p>
      </div>

      <!-- Phase 1: primary goal selection. Replaces the old side-by-side
           28-card-times-two layout — showing everything at once was the
           actual UX problem, not the missing images. -->
      <div v-if="!primaryGoal" class="goals-section page-enter">
        <div class="section-eyebrow">Step 1 of 2</div>
        <h2 class="goals-section-title">What's the biggest change you'd like to make?</h2>
        <p class="goals-section-desc">Choose the one outcome that matters most right now.</p>

        <template v-for="category in GOAL_CATEGORIES" :key="category.name">
          <div v-if="goalsInCategory(category, '').length > 0" class="goal-category">
            <p class="category-label">{{ category.name }}</p>
            <div class="goal-grid">
              <GoalCard
                v-for="goal in goalsInCategory(category, '')"
                :key="goal.id"
                :goal="goal"
                :state="selectingId === goal.id ? 'primary' : 'none'"
                is-primary-section
                @primaryClick="selectPrimary"
              />
            </div>
          </div>
        </template>
      </div>

      <!-- Locked primary strip — replaces the grid once a primary goal is
           chosen, instead of leaving all 26 cards on screen. -->
      <div v-else class="locked-strip page-enter">
        <span class="locked-icon-badge"><GoalIcon :goal-id="primaryGoal" /></span>
        <div class="locked-text">
          <div class="locked-label">Your primary goal</div>
          <div class="locked-name">{{ primaryGoalName }}</div>
        </div>
        <button class="change-btn" @click="resetPrimary">Change</button>
      </div>

      <!-- Phase 2: secondary goals, only revealed after a primary is set. -->
      <div v-if="primaryGoal" class="goals-section page-enter">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
          <span class="section-eyebrow">Supporting goals</span>
          <span class="section-counter">{{ secondaryGoals.length }} / {{ MAX_SECONDARY_GOALS }}</span>
        </div>
        <h2 class="goals-section-title">What else would you like to improve?</h2>
        <p class="goals-section-desc">Choose up to {{ MAX_SECONDARY_GOALS }}. These shape the extra content in every edition.</p>

        <div class="progress-dots">
          <span
            v-for="i in MAX_SECONDARY_GOALS"
            :key="i"
            class="progress-dot"
            :class="{ filled: i <= secondaryGoals.length }"
          />
        </div>

        <template v-for="category in GOAL_CATEGORIES" :key="category.name">
          <div v-if="goalsInCategory(category, primaryGoal).length > 0" class="goal-category">
            <p class="category-label">{{ category.name }}</p>
            <div class="goal-grid">
              <GoalCard
                v-for="goal in goalsInCategory(category, primaryGoal)"
                :key="goal.id"
                :goal="goal"
                :state="secondaryGoals.includes(goal.id) ? 'secondary' : 'none'"
                :rejected="rejectedId === goal.id"
                @secondaryClick="toggleSecondary"
              />
            </div>
          </div>
        </template>

        <div v-if="nudgeVisible" class="nudge">
          Maximum of {{ MAX_SECONDARY_GOALS }} selected — remove one to choose another.
        </div>
      </div>

      <!-- Live summary — constant feedback instead of only seeing your
           picks once you scroll back up. -->
      <div v-if="primaryGoal" class="summary-block page-enter">
        <p class="summary-label">Your newsletter</p>
        <div class="selection-summary">
          <span class="sel-badge primary">{{ primaryGoalName }}</span>
          <span v-for="n in secondaryGoalNames" :key="n" class="sel-badge secondary">{{ n }}</span>
        </div>
      </div>

      <div class="goals-footer">
        <button class="btn-continue" :disabled="!canContinue || saving" @click="handleContinue">
          <template v-if="saving"><span class="spinner" />Saving…</template>
          <template v-else>Create my personalized newsletter →</template>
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
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import TGHCLogo from '../components/TGHCLogo.vue';
import GoalCard from '../components/GoalCard.vue';
import GoalIcon from '../components/GoalIcon.vue';
import { TGHC_GOALS, GOAL_CATEGORIES } from '../services/constants';
import { userService } from '../services/userService';
import { flowState } from '../store/flowState';

const router = useRouter();

const steps = ['signup', 'verify', 'goals', 'success', 'dashboard'];
const MAX_SECONDARY_GOALS = 4;

const primaryGoal = ref('');
const secondaryGoals = ref([]);

const saving = ref(false);
const saveError = ref('');

// Holds the clicked goal's id for the brief moment between click and the
// section actually switching from grid to locked-strip — gives the card
// an instant "selected" look before the phase transition, rather than
// jumping straight to the collapsed view with no feedback.
const selectingId = ref('');

const rejectedId = ref('');
const nudgeVisible = ref(false);
let nudgeTimeout = null;

function selectPrimary(id) {
  selectingId.value = id;
  setTimeout(() => {
    primaryGoal.value = id;
    selectingId.value = '';
  }, 420);
}

function resetPrimary() {
  primaryGoal.value = '';
  secondaryGoals.value = [];
}

function toggleSecondary(id) {
  if (secondaryGoals.value.includes(id)) {
    secondaryGoals.value = secondaryGoals.value.filter((g) => g !== id);
    return;
  }
  if (secondaryGoals.value.length >= MAX_SECONDARY_GOALS) {
    // Stay clickable, just nudge instead of silently doing nothing or
    // being disabled outright.
    rejectedId.value = id;
    setTimeout(() => { rejectedId.value = ''; }, 400);
    nudgeVisible.value = true;
    if (nudgeTimeout) clearTimeout(nudgeTimeout);
    nudgeTimeout = setTimeout(() => { nudgeVisible.value = false; }, 2600);
    return;
  }
  secondaryGoals.value = [...secondaryGoals.value, id];
}

// Resolves a category's goalIds to actual goal objects, filtering out
// excludeId (the chosen primary goal, on the secondary-goals screen — pass
// '' on the primary screen where nothing needs excluding). Categories that
// end up empty (e.g. "General Wellness Goals" once its one goal becomes
// the primary) just don't render their heading — no empty sections.
function goalsInCategory(category, excludeId) {
  return category.goalIds
    .filter((id) => id !== excludeId)
    .map((id) => TGHC_GOALS.find((g) => g.id === id))
    .filter(Boolean);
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
.section-eyebrow {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #9393ab;
}

.goal-category {
  margin-bottom: 22px;
}

.category-label {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: #4d4d68;
  letter-spacing: 0.02em;
  margin: 0 0 10px;
}

.section-counter {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12px;
  font-weight: 500;
  color: #4d4d68;
}

.progress-dots {
  display: flex;
  gap: 6px;
  margin: 12px 0 18px;
}

.progress-dot {
  width: 22px;
  height: 4px;
  border-radius: 2px;
  background: #e6e3ef;
  transition: background 0.2s ease;
}

.progress-dot.filled {
  background: linear-gradient(90deg, #4a6cf7, #e91e8c);
}

.locked-strip {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 24px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  border-radius: 20px;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

.locked-icon-badge {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #4527a0;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.locked-icon-badge svg { width: 22px; height: 22px; }

.locked-text { flex: 1; min-width: 0; }

.locked-label {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9393ab;
  margin-bottom: 3px;
}

.locked-name {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 600;
  font-size: 18px;
  color: #1a1a2e;
}

.change-btn {
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: #4d4d68;
  background: transparent;
  border: 1px solid #d2cee2;
  border-radius: 8px;
  padding: 8px 16px;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.change-btn:hover { border-color: #4527a0; color: #4527a0; }

.nudge {
  margin-top: 14px;
  padding: 10px 14px;
  background: #fdf3ec;
  border: 1px solid #f0d9c4;
  border-radius: 10px;
  font-size: 13px;
  color: #8a5a24;
}

.summary-block {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(12px);
  border-radius: 20px;
  padding: 20px 24px;
  margin-bottom: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}

.summary-label {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9393ab;
  margin: 0 0 10px;
}
</style>
