<template>
  <div class="input-group">
    <label v-if="label" :for="id" class="input-label">{{ label }}</label>
    <div class="input-wrap" :class="{ error: !!error }">
      <span v-if="$slots.icon" class="input-icon">
        <slot name="icon" />
      </span>
      <input
        :id="id"
        :type="type"
        :placeholder="placeholder"
        :value="modelValue"
        class="tghc-input"
        autocomplete="off"
        @input="$emit('update:modelValue', $event.target.value)"
      />
      <slot name="rightEl" />
    </div>
    <p v-if="error" class="field-error">{{ error }}</p>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, default: '' },
  id: { type: String, required: true },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  modelValue: { type: String, default: '' },
  error: { type: String, default: '' },
});

defineEmits(['update:modelValue']);
</script>
