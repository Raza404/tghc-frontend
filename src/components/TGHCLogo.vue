<template>
  <svg :width="size" :height="size" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Continuous Heart and Drop Line -->
    <path
      d="M 32 46 C 30.5 48.5, 29 49.5, 28 50 C 14 43, 6 32, 6 20 C 6 8, 22 6, 28 20 C 23 25, 24 34, 28 34 C 32 34, 33 25, 28 20 C 34 6, 50 8, 50 20 C 50 28, 47 34, 43 38"
      stroke="#00c8b4" stroke-width="3.5" stroke-linecap="round" fill="none" stroke-linejoin="round"
    />
    <!-- Plus / cross -->
    <rect x="35" y="39" width="14" height="4" rx="1.5" fill="#00c8b4"/>
    <rect x="40" y="34" width="4" height="14" rx="1.5" fill="#00c8b4"/>
  </svg>
</template>

<script setup>
defineProps({
  size: {
    type: [Number, String],
    default: 56,
  },
});
</script>
