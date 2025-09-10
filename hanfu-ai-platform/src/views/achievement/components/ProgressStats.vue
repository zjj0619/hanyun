<script setup lang="ts">
import { computed } from 'vue';
import { useUserStore } from '@/stores/user';
import type { UserAchievementProgress } from '../types';

interface Props {
  progress: UserAchievementProgress;
}

const props = defineProps<Props>();
const userStore = useUserStore();

// 计算总体进度
const overallProgress = computed(() => {
  const total = props.progress.totalAchievements;
  const unlocked = props.progress.unlockedAchievements;
  return total > 0 ? Math.round((unlocked / total) * 100) : 0;
});

// 各分类进度
const categoryProgress = computed(() => {
  return Object.entries(props.progress.categoryProgress).map(([category, count]) => ({
    category,
    count,
    total: props.progress.categoryTotals[category] || 0,
    percentage: props.progress.categoryTotals[category] > 0 
      ? Math.round((count / props.progress.categoryTotals[category]) * 100) 
      : 0
  }));
});
</script>

<template>
  <div class="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-amber-100">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <!-- 总体进度 -->
      <div class="text-center">
        <div class="text-3xl font-bold text-amber-600 mb-2">
          {{ overallProgress }}%
        </div>
        <div class="text-sm text-amber-800">总体进度</div>
        <div class="text-xs text-gray-500 mt-1">
          {{ progress.unlockedAchievements }} / {{ progress.totalAchievements }} 成就
        </div>
      </div>

      <!-- 各分类进度 -->
      <div v-for="item in categoryProgress" :key="item.category" class="text-center">
        <div class="text-2xl font-bold text-amber-600 mb-2">
          {{ item.percentage }}%
        </div>
        <div class="text-sm text-amber-800 capitalize">{{ item.category }}</div>
        <div class="text-xs text-gray-500 mt-1">
          {{ item.count }} / {{ item.total }}
        </div>
      </div>
    </div>

    <!-- 进度条 -->
    <div class="mt-6">
      <div class="flex justify-between text-sm text-amber-700 mb-2">
        <span>成就收集进度</span>
        <span>{{ overallProgress }}%</span>
      </div>
      <div class="w-full bg-amber-100 rounded-full h-3">
        <div class="h-3 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-1000"
             :style="{ width: `${overallProgress}%` }"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.progress-bar {
  transition: width 1s ease-in-out;
}
</style>