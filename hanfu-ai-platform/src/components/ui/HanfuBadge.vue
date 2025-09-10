<template>
  <span class="hanfu-badge" :class="badgeClass">
    <slot />
    <sup v-if="count !== undefined" class="badge-count" :class="countClass">
      {{ displayCount }}
    </sup>
    <sup v-else-if="dot" class="badge-dot"></sup>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  count?: number
  max?: number
  dot?: boolean
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error'
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  max: 99,
  dot: false,
  variant: 'primary',
  size: 'medium'
})

const badgeClass = computed(() => ({
  [`badge-${props.variant}`]: true,
  [`badge-${props.size}`]: true
}))

const countClass = computed(() => ({
  'count-hidden': props.count === 0
}))

const displayCount = computed(() => {
  if (props.count === undefined) return ''
  if (props.count === 0) return ''
  if (props.count > props.max) return `${props.max}+`
  return props.count.toString()
})
</script>

<style scoped>
.hanfu-badge {
  position: relative;
  display: inline-block;
}

.badge-count,
.badge-dot {
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(50%, -50%);
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  text-align: center;
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.badge-count {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  padding: 0;
}

.count-hidden {
  display: none;
}

/* 变体样式 */
.badge-primary .badge-count,
.badge-primary .badge-dot {
  background: var(--hanfu-primary);
  color: white;
}

.badge-secondary .badge-count,
.badge-secondary .badge-dot {
  background: var(--hanfu-secondary);
  color: white;
}

.badge-success .badge-count,
.badge-success .badge-dot {
  background: var(--hanfu-success);
  color: white;
}

.badge-warning .badge-count,
.badge-warning .badge-dot {
  background: var(--hanfu-warning);
  color: white;
}

.badge-error .badge-count,
.badge-error .badge-dot {
  background: var(--hanfu-error);
  color: white;
}

/* 尺寸样式 */
.badge-small .badge-count {
  min-width: 16px;
  height: 16px;
  font-size: 10px;
  padding: 0 4px;
}

.badge-small .badge-dot {
  width: 6px;
  height: 6px;
}

.badge-large .badge-count {
  min-width: 24px;
  height: 24px;
  font-size: 14px;
  padding: 0 8px;
}

.badge-large .badge-dot {
  width: 10px;
  height: 10px;
}
</style>