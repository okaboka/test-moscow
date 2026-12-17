<script setup lang="ts">
  withDefaults(
    defineProps<{
      type?: 'button' | 'submit' | 'reset';
      disabled?: boolean;
    }>(),
    {
      type: 'button',
    },
  );
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="inline-flex min-h-10 items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors enabled:cursor-pointer enabled:hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <slot />
  </button>
</template>
