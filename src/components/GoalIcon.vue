<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round">
    <g v-html="path" />
  </svg>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  goalId: { type: String, required: true },
  strokeWidth: { type: [Number, String], default: 1.7 },
});

// Hand-drawn line icons replacing the fetched per-goal photos. One
// consistent stroke-based style (24x24, round caps/joins) across all 26
// TGHC_GOALS ids instead of a photo grid — deliberate per the redesign
// direction: consistent icons scan faster than a collage of unrelated
// images, and it removes the goal-images API call entirely (see
// GoalsPage.vue / SuccessPage.vue, neither fetches images anymore).
const PATHS = {
  sleep: '<path d="M17.5 12.5A7.5 7.5 0 1 1 11.5 5a6 6 0 0 0 6 7.5z"/>',
  stress: '<path d="M4 8c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0"/><path d="M4 12.5c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0"/><path d="M4 17c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0"/>',
  immunity: '<path d="M12 3l6.5 2.5v5c0 5-2.8 8.5-6.5 10-3.7-1.5-6.5-5-6.5-10v-5L12 3z"/>',
  flexibility: '<path d="M6 4v6a6 6 0 0 0 6 6h6"/><path d="M15 13l3 3-3 3"/>',
  bloodsugar: '<path d="M12 3l7 4v10l-7 4-7-4V7z"/>',
  bp: '<circle cx="12" cy="13" r="7"/><path d="M12 13l3-4"/><path d="M9 6h6"/>',
  cholesterol: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/>',
  eating: '<path d="M4 13a8 8 0 0 0 16 0z"/><path d="M4 13h16"/>',
  activity: '<path d="M3 12h4l2-7 4 14 2-7h6"/>',
  posture: '<circle cx="12" cy="5" r="2"/><path d="M12 7v13"/><path d="M8 12h8"/>',
  bodyfat: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="16" r="3"/><path d="M6 18L18 6"/>',
  hormonal: '<path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  hydration: '<path d="M6 3h12l-1.5 15a2 2 0 0 1-2 1.8h-5a2 2 0 0 1-2-1.8L6 3z"/><path d="M7 8h10"/>',
  focus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.75" fill="currentColor"/>',
  fitness: '<path d="M4 9v6"/><path d="M2 8v8"/><path d="M20 9v6"/><path d="M22 8v8"/><path d="M6 12h12"/>',
  weight: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>',
  liver: '<path d="M12 4c3 4 6 8 6 11a6 6 0 1 1-12 0c0-3 3-7 6-11z"/>',
  heart: '<path d="M12 20.5c-4.5-3-9-6.5-9-11A5 5 0 0 1 12 6a5 5 0 0 1 9 3.5c0 4.5-4.5 8-9 11z"/>',
  mental: '<circle cx="9.5" cy="12" r="6"/><circle cx="14.5" cy="12" r="6"/>',
  digestive: '<path d="M5 19c8 0 13-5 13-13 0-.7 0-1.3-.1-2C10 5 5 10 5 17c0 .7 0 1.4.1 2z"/>',
  kidney: '<path d="M14 4c-4 0-7 3-7 7 0 2 1 3 1 5 0 2-2 3-2 5 0 2 2 3 4 3 5 0 9-4 9-9 0-6-2-11-5-11z"/>',
  meds: '<rect x="4" y="9" width="16" height="6" rx="3"/><path d="M12 9v6"/>',
  muscle: '<circle cx="12" cy="14" r="6"/><path d="M12 4v6"/><path d="M9 7l3-3 3 3"/>',
  energy: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>',
  womens: '<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="12" r="2.5"/>',
  vitality: '<path d="M12 3v6"/><path d="M12 15v6"/><path d="M3 12h6"/><path d="M15 12h6"/>',
};

const path = computed(() => PATHS[props.goalId] || PATHS.vitality);
</script>
