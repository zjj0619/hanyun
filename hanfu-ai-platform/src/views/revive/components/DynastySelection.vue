<template>
  <div class="dynasty-selection">
    <div class="section-header">
      <h3>选择朝代风格</h3>
      <p>选择您想要转换的古代朝代风格</p>
    </div>

    <div class="dynasty-grid">
      <div
        v-for="dynasty in dynasties"
        :key="dynasty.id"
        class="dynasty-card"
        :class="{ selected: selectedDynasty === dynasty.id }"
        @click="$emit('dynasty-selected', dynasty.id)"
      >
        <div class="dynasty-icon">
          <component :is="getIconComponent(dynasty.icon)" />
        </div>
        <div class="dynasty-info">
          <h4>{{ dynasty.name }}</h4>
          <p class="period">{{ dynasty.period }}</p>
          <p class="description">{{ dynasty.description }}</p>
        </div>
        <div v-if="selectedDynasty === dynasty.id" class="selected-indicator">
          <CheckCircle class="check-icon" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckCircle } from 'lucide-vue-next'
import { dynasties } from '../data/dynasties'

defineProps<{
  selectedDynasty: string
}>()

defineEmits<{
  (e: 'dynasty-selected', dynastyId: string): void
}>()

const getIconComponent = (iconName: string) => {
  const icons: Record<string, any> = {
    crown: () => import('lucide-vue-next').then(m => m.Crown),
    sword: () => import('lucide-vue-next').then(m => m.Sword),
    book: () => import('lucide-vue-next').then(m => m.BookOpen),
    flower: () => import('lucide-vue-next').then(m => m.Flower),
    mountain: () => import('lucide-vue-next').then(m => m.Mountain),
    scroll: () => import('lucide-vue-next').then(m => m.Scroll),
    building: () => import('lucide-vue-next').then(m => m.Building),
    palette: () => import('lucide-vue-next').then(m => m.Palette)
  }
  return icons[iconName] || icons.book
}
</script>

<style scoped>
.dynasty-selection {
  background: var(--hanfu-bg-card);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--hanfu-border-light);
}

.section-header {
  margin-bottom: 20px;
}

.dynasty-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.dynasty-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 2px solid var(--hanfu-border-light);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: var(--hanfu-bg-secondary);
  position: relative;
}

.dynasty-card:hover {
  border-color: var(--hanfu-primary-light);
  transform: translateY(-2px);
  box-shadow: var(--hanfu-shadow-sm);
}

.dynasty-card.selected {
  border-color: var(--hanfu-primary);
  background: var(--hanfu-primary-light);
}

.dynasty-icon {
  margin-right: 16px;
  color: var(--hanfu-primary);
  font-size: 24px;
}

.dynasty-info {
  flex: 1;
}

.dynasty-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--hanfu-text-primary);
  margin-bottom: 4px;
}

.period {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
  margin-bottom: 4px;
}

.description {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
  line-height: 1.4;
}

.selected-indicator {
  position: absolute;
  top: 8px;
  right: 8px;
  color: var(--hanfu-success);
}

.check-icon {
  width: 20px;
  height: 20px;
}
</style>