<template>
  <div class="hanfu-avatar" :class="avatarClass">
    <img v-if="src" :src="src" :alt="alt" @error="handleError" />
    <div v-else-if="name" class="avatar-text">
      {{ getInitials(name) }}
    </div>
    <div v-else class="avatar-placeholder">
      <User />
    </div>
    
    <div v-if="badge" class="avatar-badge" :class="`badge-${badge}`">
      <div class="badge-dot"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { User } from 'lucide-vue-next'

interface Props {
  src?: string
  alt?: string
  name?: string
  size?: 'small' | 'medium' | 'large' | 'xlarge'
  shape?: 'circle' | 'square'
  badge?: 'online' | 'offline' | 'away' | 'busy'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  shape: 'circle',
  alt: 'Avatar'
})

const imageError = ref(false)

const avatarClass = computed(() => ({
  [`avatar-${props.size}`]: true,
  [`avatar-${props.shape}`]: true,
  'avatar-error': imageError.value
}))

const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const handleError = () => {
  imageError.value = true
}
</script>

<style scoped>
.hanfu-avatar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: var(--hanfu-bg-secondary);
  border: 2px solid var(--hanfu-border-light);
  transition: all 0.3s ease;
}

.hanfu-avatar:hover {
  border-color: var(--hanfu-primary);
  transform: scale(1.05);
}

.hanfu-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-text {
  font-weight: 600;
  color: var(--hanfu-primary);
  font-family: 'STXingkai', 'KaiTi', serif;
}

.avatar-placeholder {
  color: var(--hanfu-text-tertiary);
}

/* 形状样式 */
.avatar-circle {
  border-radius: 50%;
}

.avatar-square {
  border-radius: 12px;
}

/* 尺寸样式 */
.avatar-small {
  width: 32px;
  height: 32px;
}

.avatar-small .avatar-text {
  font-size: 12px;
}

.avatar-small .avatar-placeholder {
  width: 16px;
  height: 16px;
}

.avatar-medium {
  width: 48px;
  height: 48px;
}

.avatar-medium .avatar-text {
  font-size: 16px;
}

.avatar-medium .avatar-placeholder {
  width: 24px;
  height: 24px;
}

.avatar-large {
  width: 64px;
  height: 64px;
}

.avatar-large .avatar-text {
  font-size: 20px;
}

.avatar-large .avatar-placeholder {
  width: 32px;
  height: 32px;
}

.avatar-xlarge {
  width: 96px;
  height: 96px;
}

.avatar-xlarge .avatar-text {
  font-size: 28px;
}

.avatar-xlarge .avatar-placeholder {
  width: 48px;
  height: 48px;
}

/* 徽章样式 */
.avatar-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-small .avatar-badge {
  width: 12px;
  height: 12px;
}

.avatar-large .avatar-badge,
.avatar-xlarge .avatar-badge {
  width: 20px;
  height: 20px;
}

.badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.avatar-small .badge-dot {
  width: 6px;
  height: 6px;
}

.avatar-large .badge-dot,
.avatar-xlarge .badge-dot {
  width: 10px;
  height: 10px;
}

.badge-online {
  background: var(--hanfu-success);
}

.badge-online .badge-dot {
  background: white;
}

.badge-offline {
  background: var(--hanfu-text-tertiary);
}

.badge-offline .badge-dot {
  background: white;
}

.badge-away {
  background: var(--hanfu-warning);
}

.badge-away .badge-dot {
  background: white;
}

.badge-busy {
  background: var(--hanfu-error);
}

.badge-busy .badge-dot {
  background: white;
}
</style>