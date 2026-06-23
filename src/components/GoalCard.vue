<template>
  <div
    class="goal-card"
    :class="[`state-${state}`, `size-${size}`, { disabled: isDisabled, readonly }]"
    @click="handleClick"
  >
    <div class="image-container">
      <transition name="fade-in" appear>
        <img
          v-if="!imageFailed && displayImage"
          :key="goal.id"
          :src="displayImage"
          :alt="goal.name"
          class="goal-image"
          loading="lazy"
          decoding="async"
          fetchpriority="low"
          @error="imageFailed = true"
        />
        <div v-else class="image-fallback" aria-hidden="true">
          <span class="image-fallback-mark" />
        </div>
      </transition>
    </div>

    <div class="goal-title-area">
      <span class="goal-title">{{ goal.name }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  goal: {
    type: Object,
    required: true,
  },
  // 'none' | 'primary' | 'secondary' | 'blocked' | 'maxed'
  state: {
    type: String,
    default: 'none',
  },
  isPrimarySection: {
    type: Boolean,
    default: false,
  },
  primaryGoalId: {
    type: String,
    default: '',
  },
  // When true, the card is purely a visual display (e.g. on the Success
  // page): no click handling, no cursor affordance, no selection emits.
  readonly: {
    type: Boolean,
    default: false,
  },
  // Controls card/image proportions. 'normal' is used in the selection
  // grid; 'large' / 'small' are used on the Success page for the
  // primary vs. secondary goal display.
  size: {
    type: String,
    default: 'normal',
    validator: (v) => ['normal', 'large', 'small'].includes(v),
  },
});

const emit = defineEmits(['primaryClick', 'secondaryClick']);

const imageFailed = ref(false);

// One image, chosen once per card. No rotation/timers: with 25+ cards on
// screen at once, repeatedly swapping and re-decoding images was the
// source of the page-wide jank. A single static pick keeps the visual
// variety (each goal still gets a real photo) without the runtime cost.
const displayImage = ref('');

function pickDisplayImage() {
  const all = props.goal.images || [];
  displayImage.value = all.length > 0 ? all[Math.floor(Math.random() * all.length)] : '';
  imageFailed.value = false;
}

const isDisabled = computed(() => props.state === 'blocked' || props.state === 'maxed');

// Images can arrive after mount if the API resolves late (GoalsPage swaps
// in goalsWithImages once the fetch completes). Pick a static image as
// soon as they're available, and only re-pick if the goal's image list
// actually changes — not on every unrelated re-render.
watch(
  () => props.goal.images,
  () => pickDisplayImage(),
  { immediate: true }
);

function handleClick() {
  if (props.readonly || isDisabled.value) return;

  if (props.isPrimarySection) {
    emit('primaryClick', props.goal.id);
  } else {
    emit('secondaryClick', props.goal.id);
  }
}
</script>

<style scoped>
.goal-card {
  --card-height: 232px;
  --image-height: 160px;

  height: var(--card-height);
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  overflow: hidden;
  background: #ffffff;
  cursor: pointer;
  border: 2px solid #e5e7eb;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
}

.goal-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(17, 24, 39, 0.08);
}

.goal-card.disabled {
  cursor: not-allowed;
}

.goal-card.disabled:hover {
  transform: none;
  box-shadow: none;
}

.goal-card.readonly {
  cursor: default;
}

.goal-card.readonly:hover {
  transform: none;
  box-shadow: none;
}

.goal-card.size-large {
  --card-height: 280px;
  --image-height: 200px;
}

.goal-card.size-small {
  --card-height: 168px;
  --image-height: 108px;
}

.goal-card.size-small .goal-title {
  font-size: 12px;
}

/* Selection states */
.goal-card.state-primary {
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.18), 0 8px 20px rgba(124, 58, 237, 0.2);
}

.goal-card.state-secondary {
  border-color: #db2777;
  box-shadow: 0 0 0 3px rgba(219, 39, 119, 0.16), 0 8px 20px rgba(219, 39, 119, 0.18);
}

.goal-card.state-blocked,
.goal-card.state-maxed {
  opacity: 0.45;
}

/* Image area */
.image-container {
  position: relative;
  width: 100%;
  height: var(--image-height);
  flex-shrink: 0;
  overflow: hidden;
  background: #f3f4f6;
}

.goal-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.image-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f3ff, #fdf2f8);
}

.image-fallback-mark {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(124, 58, 237, 0.18);
}

.fade-in-enter-active {
  transition: opacity 0.4s ease;
}

.fade-in-enter-from {
  opacity: 0;
}

/* Title area: fixed height so long titles never grow the card */
.goal-title-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 14px;
  text-align: center;
}

.goal-title {
  font-weight: 600;
  font-size: 14px;
  line-height: 1.35;
  color: #111827;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>