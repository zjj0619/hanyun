<template>
  <div class="hanfu-card" :class="cardClass">
    <div v-if="image" class="card-image">
      <img :src="image" :alt="title" />
      <div v-if="badge" class="card-badge">
        {{ badge }}
      </div>
    </div>
    
    <div class="card-content">
      <h3 v-if="title" class="card-title">{{ title }}</h3>
      <p v-if="description" class="card-description">{{ description }}</p>
      
      <slot />
      
      <div v-if="$slots.actions" class="card-actions">
        <slot name="actions" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title?: string
  description?: string
  image?: string
  badge?: string
  variant?: 'default' | 'elegant' | 'traditional'
  size?: 'small' | 'medium' | 'large'
  hoverable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'medium',
  hoverable: true
})

const cardClass = computed(() => ({
  [`card-${props.variant}`]: true,
  [`card-${props.size}`]: true,
  'card-hoverable': props.hoverable
}))
</script>

<style scoped>
.hanfu-card {
  background: white;
  border-radius: 16px;
  border: 2px solid var(--hanfu-border-light);
  overflow: hidden;
  transition: all 0.3s ease;
}

.card-hoverable:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(139, 69, 19, 0.15);
  border-color: var(--hanfu-primary);
}

.card-image {
  position: relative;
  width: 100%;
  aspect-ratio: 4/3;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.card-hoverable:hover .card-image img {
  transform: scale(1.05);
}

.card-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: var(--hanfu-primary);
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.card-content {
  padding: 20px;
}

.card-title {
  font-size: 18px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
  font-weight: 600;
}

.card-description {
  color: var(--hanfu-text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
}

.card-actions {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--hanfu-border-light);
}

/* 变体样式 */
.card-elegant {
  background: linear-gradient(135deg, #faf9f7 0%, #f5f3f0 100%);
  border: 2px solid var(--hanfu-accent);
}

.card-traditional {
  background: var(--hanfu-bg-secondary);
  border: 2px solid var(--hanfu-secondary);
}

.card-traditional .card-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  color: var(--hanfu-primary);
}

/* 尺寸样式 */
.card-small .card-content {
  padding: 16px;
}

.card-small .card-title {
  font-size: 16px;
}

.card-large .card-content {
  padding: 24px;
}

.card-large .card-title {
  font-size: 20px;
}
</style>