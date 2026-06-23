<template>
  <div v-if="message" :class="`alert alert-${type}`">
    {{ type === 'error' ? '⚠️' : '✅' }} {{ message }}
  </div>
</template>

<script setup>
defineProps({
  type: { type: String, default: 'error' }, // 'error' | 'success'
  message: { type: String, default: '' },
});
</script>
