<template>
  <div class="hanfu-progress" :class="progressClass">
    <div v-if="showLabel" class="progress-label">
      <span class="progress-text">{{ label }}</span>
      <span v-if="showPercent" class="progress-percent">{{ Math.round(percentage) }}%</span>
    </div>
    
    <div class="progress-track">
      <div 
        class="progress-bar" 
        :style="{ width: `${percentage}%` }"
      >
        <div v-if="striped" class="progress-stripes"></div>
      </div>
    </div>
    
    <div v-if="$slots.default" class="progress-content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  value: number
  max?: number
  label?: string
  showPercent?: boolean
  showLabel?: boolean
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'elegant'
  size?: 'small' | 'medium' | 'large'
  striped?: boolean
  animated?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  max: 100,
  showPercent: true,
  showLabel: true,
  variant: 'primary',
  size: 'medium',
  striped: false,
  animated: false
})

const progressClass = computed(() => ({
  [`progress-${props.variant}`]: true,
  [`progress-${props.size}`]: true,
  'progress-striped': props.striped,
  'progress-animated': props.animated
}))

const percentage = computed(() => {
  const percent = (props.value / props.max) * 100
  return Math.min(Math.max(percent, 0), 100)
})
</script>

<style scoped>
.hanfu-progress {
  width: 100%;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-text {
  font-size: 14px;
  color: var(--hanfu-text-primary);
  font-weight: 500;
}

.progress-percent {
  font-size: 12px;
  color: var(--hanfu-text-secondary);
  font-weight: 600;
}

.progress-track {
  width: 100%;
  background: var(--hanfu-bg-secondary);
  border-radius: 10px;
  overflow: hidden;
  position: relative;
}

.progress-bar {
  height: 100%;
  border-radius: 10px;
  transition: width 0.3s ease;
  position: relative;
  overflow: hidden;
}

.progress-stripes {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.15) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.15) 50%,
    rgba(255, 255, 255, 0.15) 75%,
    transparent 75%,
    transparent
  );
  background-size: 20px 20px;
}

.progress-animated .progress-stripes {
  animation: progress-stripes 1s linear infinite;
}

@keyframes progress-stripes {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: 20px 0;
  }
}

.progress-content {
  margin-top: 12px;
}

/* 变体样式 */
.progress-primary .progress-bar {
  background: linear-gradient(90deg, var(--hanfu-primary), var(--hanfu-primary-light));
}

.progress-secondary .progress-bar {
  background: linear-gradient(90deg, var(--hanfu-secondary), var(--hanfu-secondary-light));
}

.progress-success .progress-bar {
  background: linear-gradient(90deg, var(--hanfu-success), var(--hanfu-success-light));
}

.progress-warning .progress-bar {
  background: linear-gradient(90deg, var(--hanfu-warning), var(--hanfu-warning-light));
}

.progress-error .progress-bar {
  background: linear-gradient(90deg, var(--hanfu-error), var(--hanfu-error-light));
}

.progress-elegant .progress-bar {
  background: linear-gradient(90deg, var(--hanfu-accent), var(--hanfu-accent-light));
}

.progress-elegant .progress-text {
  font-family: 'STXingkai', 'KaiTi', serif;
  color: var(--hanfu-primary);
}

/* 尺寸样式 */
.progress-small .progress-track {
  height: 6px;
}

.progress-small .progress-text {
  font-size: 12px;
}

.progress-small .progress-percent {
  font-size: 10px;
}

.progress-medium .progress-track {
  height: 8px;
}

.progress-large .progress-track {
  height: 12px;
}

.progress-large .progress-text {
  font-size: 16px;
}

.progress-large .progress-percent {
  font-size: 14px;
}
</style>