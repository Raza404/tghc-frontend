<template>
  <button
    type="button"
    class="goal-card"
    :class="[`state-${state}`, { rejected }]"
    @click="$emit(isPrimarySection ? 'primaryClick' : 'secondaryClick', goal.id)"
  >
    <span v-if="state === 'primary' || state === 'secondary'" class="goal-check">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
    </span>
    <span class="goal-icon-badge">
      <GoalIcon :goal-id="goal.id" />
    </span>
    <span class="goal-name">{{ goal.name }}</span>
  </button>
</template>

<script setup>
import GoalIcon from './GoalIcon.vue';

defineProps({
  goal: { type: Object, required: true },
  // 'none' | 'primary' | 'secondary' — no disabled state. Per the redesign
  // direction, a maxed-out secondary section keeps every card clickable;
  // the parent (GoalsPage) decides whether a click actually selects the
  // goal or triggers the "maximum of 4" nudge instead. Nothing here is
  // ever non-interactive.
  state: { type: String, default: 'none' },
  isPrimarySection: { type: Boolean, default: false },
  // Brief shake feedback when a click was rejected (already at the
  // secondary cap) — set transiently by the parent, not persisted state.
  rejected: { type: Boolean, default: false },
});

defineEmits(['primaryClick', 'secondaryClick']);
</script>

<style scoped>
.goal-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border: 1px solid #e6e3ef;
  border-radius: 14px;
  cursor: pointer;
  text-align: left;
  font-family: 'Inter', sans-serif;
  width: 100%;
  transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}

.goal-card:hover { border-color: #d2cee2; transform: translateY(-2px); }
.goal-card:active { transform: translateY(0) scale(0.98); }

.goal-card.state-primary,
.goal-card.state-secondary {
  border-color: #4527a0;
  box-shadow: 0 0 0 1px #4527a0;
}

.goal-card.rejected { animation: cardShake 0.4s ease; }

@keyframes cardShake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

.goal-icon-badge {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #f8f7fb;
  border: 1px solid #e6e3ef;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4d4d68;
  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
  flex-shrink: 0;
}

.goal-icon-badge svg { width: 18px; height: 18px; }

.goal-card.state-primary .goal-icon-badge,
.goal-card.state-secondary .goal-icon-badge {
  background: #4527a0;
  border-color: #4527a0;
  color: #fff;
}

.goal-name {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.35;
  color: #1a1a2e;
}

.goal-check {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4527a0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.goal-check svg { width: 11px; height: 11px; stroke: #fff; }
</style>
