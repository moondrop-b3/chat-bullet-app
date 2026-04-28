<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  variant?: "tonal" | "outlined";
  color?: "primary" | "secondary" | "danger";
  size?: "sm" | "xs";
  block?: boolean;
  disabled?: boolean;
  text?: string;
}>();

const colorClass = computed(() => {
  if (props.variant === "tonal") {
    if (props.color === "primary") {
      return "bg-cb-admin-primary text-white";
    }
    if (props.color === "danger") {
      return "bg-cb-admin-danger text-white";
    }
    return "bg-cb-admin-text-muted text-white";
  }
  if (props.color === "danger") {
    return "bg-white border border-cb-admin-danger text-cb-admin-danger hover:bg-cb-admin-danger hover:text-white transition-colors";
  }
  if (props.color === "primary") {
    return "bg-white border border-cb-admin-primary text-cb-admin-primary hover:bg-cb-admin-primary hover:text-white transition-colors";
  }
  return "bg-white border border-cb-admin-border text-cb-admin-text-muted hover:bg-cb-admin-border transition-colors";
});

const classes = computed(() => [
  "rounded font-medium",
  props.size === "xs" ? "px-3 py-1 text-xs" : "px-3 py-1.5 text-sm",
  props.block ? "block w-full" : "",
  colorClass.value,
  props.disabled ? "opacity-50 cursor-not-allowed" : "",
]);
</script>

<template>
  <button v-bind="$attrs" :disabled="disabled" :class="classes">
    <slot>{{ text }}</slot>
  </button>
</template>
