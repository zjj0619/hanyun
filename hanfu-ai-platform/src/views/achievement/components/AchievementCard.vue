<script setup lang="ts">
import { computed } from 'vue';
import { useUserStore } from '@/stores/user';
import type { AchievementBadge } from '../types';

interface Props {
  badge: AchievementBadge;
}

const props = defineProps<Props>();
const userStore = useUserStore();

// 检查用户是否已获得该徽章
const isUnlocked = computed(() => {
  return userStore.user?.achievements?.some(a => a.id === props.badge.id) || false;
});

// 徽章解锁进度
const progressPercentage = computed(() => {
  if (isUnlocked.value) return 100;
  const progress = userStore.user?.achievementProgress?.[props.badge.id] || 0;
  return Math.min((progress / props.badge.requirement) * 100, 100);
});
</script>

<template>
  <div class="bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all duration-300"
       :class="[
         isUnlocked 
           ? 'border-amber-400 shadow-amber-200' 
           : 'border-gray-200 opacity-70'
       ]">
    <!-- 徽章图标 -->
    <div class="relative p-6 bg-gradient-to-br from-amber-50 to-rose-50 text-center">
      <div class="text-5xl mb-4" :class="isUnlocked ? 'text-amber-500' : 'text-gray-400'">
        {{ badge.icon }}
      </div>
      
      <!-- 解锁状态标记 -->
      <div v-if="isUnlocked" class="absolute top-3 right-3">
        <div class="bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
          已获得
        </div>
      </div>
    </div>

    <!-- 徽章信息 -->
    <div class="p-6">
      <h3 class="text-lg font-semibold text-amber-900 mb-2" :class="{ 'text-gray-600': !isUnlocked }">
        {{ badge.name }}
      </h3>
      
      <p class="text-sm text-amber-700 mb-4" :class="{ 'text-gray-500': !isUnlocked }">
        {{ badge.description }}
      </p>

      <!-- 进度条 -->
      <div class="mb-3">
        <div class="flex justify-between text-xs mb-1">
          <span class="text-amber-600" :class="{ 'text-gray-500': !isUnlocked }">
            {{ isUnlocked ? '已完成' : '进度' }}
          </span>
          <span class="text-amber-600 font-medium" :class="{ 'text-gray-500': !isUnlocked }">
            {{ isUnlocked ? '100%' : `${Math.round(progressPercentage)}%` }}
          </span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div class="h-2 rounded-full transition-all duration-500"
               :class="isUnlocked ? 'bg-amber-500' : 'bg-amber-300'"
               :style="{ width: `${progressPercentage}%` }"></div>
        </div>
      </div>

      <!-- 解锁条件 -->
      <div class="text-xs text-gray-500">
        {{ badge.requirementLabel }}
      </div>

      <!-- 分类标签 -->
      <div class="mt-3">
        <span class="inline-block px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full">
          {{ badge.categoryLabel }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.achievement-card {
  transition: all 0.3s ease;
}

.achievement-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}
</style>