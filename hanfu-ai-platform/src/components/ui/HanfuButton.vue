<template>
  <button 
    class="hanfu-button" 
    :class="buttonClass"
    :disabled="disabled"
    @click="handleClick"
  >
    <span v-if="$slots.icon || icon" class="button-icon">
      <slot name="icon">
        <component v-if="icon" :is="icon" />
      </slot>
    </span>
    
    <span v-if="$slots.default" class="button-text">
      <slot />
    </span>
    
    <span v-if="loading" class="button-loading">
      <div class="loading-spinner"></div>
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'text' | 'elegant' | 'traditional'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  loading?: boolean
  icon?: any
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'medium',
  disabled: false,
  loading: false,
  block: false
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const buttonClass = computed(() => ({
  [`button-${props.variant}`]: true,
  [`button-${props.size}`]: true,
  'button-block': props.block,
  'button-loading': props.loading,
  'button-disabled': props.disabled
}))

const handleClick = (event: MouseEvent) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}
</script>

<style scoped>
.hanfu-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  font-family: inherit;
}

.hanfu-button:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(139, 69, 19, 0.2);
}

.hanfu-button:active {
  transform: translateY(1px);
}

.button-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.button-text {
  white-space: nowrap;
}

.button-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 变体样式 */
.button-primary {
  background: var(--hanfu-primary);
  color: white;
  border: 2px solid var(--hanfu-primary);
}

.button-primary:hover:not(.button-disabled) {
  background: var(--hanfu-primary-dark);
  border-color: var(--hanfu-primary-dark);
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.3);
}

.button-secondary {
  background: var(--hanfu-secondary);
  color: white;
  border: 2px solid var(--hanfu-secondary);
}

.button-secondary:hover:not(.button-disabled) {
  background: var(--hanfu-secondary-dark);
  border-color: var(--hanfu-secondary-dark);
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(212, 175, 55, 0.3);
}

.button-outline {
  background: transparent;
  color: var(--hanfu-primary);
  border: 2px solid var(--hanfu-primary);
}

.button-outline:hover:not(.button-disabled) {
  background: var(--hanfu-primary);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.3);
}

.button-text {
  background: transparent;
  color: var(--hanfu-primary);
  border: 2px solid transparent;
}

.button-text:hover:not(.button-disabled) {
  background: rgba(139, 69, 19, 0.1);
  color: var(--hanfu-primary-dark);
}

.button-elegant {
  background: linear-gradient(135deg, var(--hanfu-accent), var(--hanfu-accent-light));
  color: var(--hanfu-text-primary);
  border: 2px solid var(--hanfu-accent);
  font-family: 'STXingkai', 'KaiTi', serif;
}

.button-elegant:hover:not(.button-disabled) {
  background: linear-gradient(135deg, var(--hanfu-accent-dark), var(--hanfu-accent));
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(218, 165, 32, 0.3);
}

.button-traditional {
  background: var(--hanfu-bg-secondary);
  color: var(--hanfu-primary);
  border: 2px solid var(--hanfu-primary);
  font-family: 'STXingkai', 'KaiTi', serif;
  position: relative;
}

.button-traditional::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.3) 50%, transparent 70%);
  transform: translateX(-100%);
  transition: transform 0.6s ease;
}

.button-traditional:hover:not(.button-disabled)::before {
  transform: translateX(100%);
}

.button-traditional:hover:not(.button-disabled) {
  background: var(--hanfu-primary);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.3);
}

/* 尺寸样式 */
.button-small {
  padding: 8px 16px;
  font-size: 14px;
  border-radius: 8px;
}

.button-small .button-icon {
  width: 16px;
  height: 16px;
}

.button-medium {
  padding: 12px 24px;
  font-size: 16px;
}

.button-medium .button-icon {
  width: 20px;
  height: 20px;
}

.button-large {
  padding: 16px 32px;
  font-size: 18px;
  border-radius: 16px;
}

.button-large .button-icon {
  width: 24px;
  height: 24px;
}

/* 状态样式 */
.button-block {
  width: 100%;
}

.button-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.button-loading .button-text,
.button-loading .button-icon {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .button-large {
    padding: 14px 28px;
    font-size: 16px;
  }
  
  .button-medium {
    padding: 10px 20px;
    font-size: 14px;
  }
}
</style>