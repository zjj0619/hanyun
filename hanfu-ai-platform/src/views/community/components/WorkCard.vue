<script setup lang="ts">
import { ref } from 'vue'
import { CommunityWork } from '../types'
import { Heart, MessageSquare, Bookmark, Share2, MoreHorizontal } from 'lucide-vue-next'

interface Props {
  work: CommunityWork
}

const props = defineProps<Props>()
const isLiked = ref(false)
const isFavorited = ref(false)

const handleLike = () => {
  isLiked.value = !isLiked.value
  // TODO: 调用点赞API
}

const handleFavorite = () => {
  isFavorited.value = !isFavorited.value
  // TODO: 调用收藏API
}

const handleShare = () => {
  // TODO: 实现分享功能
  console.log('分享作品:', props.work.id)
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}
</script>

<template>
  <div class="work-card group bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl border border-gray-100">
    <!-- 作品图片 -->
    <div class="relative overflow-hidden aspect-square">
      <img
        :src="work.imageUrl"
        :alt="work.title"
        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      
      <!-- 作品类型标签 -->
      <div class="absolute top-4 left-4">
        <span class="px-3 py-1 rounded-full text-xs font-medium bg-white/90 backdrop-blur-sm text-gray-800 border border-gray-200">
          {{ 
            work.type === 'tryon' ? '试衣间' :
            work.type === 'revive' ? '焕活馆' :
            work.type === 'poster' ? '海报坊' : '设计'
          }}
        </span>
      </div>

      <!-- 互动按钮悬浮层 -->
      <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
        <div class="flex gap-4">
          <button
            @click.stop="handleLike"
            class="p-3 bg-white/90 rounded-full backdrop-blur-sm hover:bg-white transition-colors"
            :class="{ 'text-red-500': isLiked }"
          >
            <Heart :size="20" :fill="isLiked ? 'currentColor' : 'none'" />
          </button>
          <button
            @click.stop="handleFavorite"
            class="p-3 bg-white/90 rounded-full backdrop-blur-sm hover:bg-white transition-colors"
            :class="{ 'text-yellow-500': isFavorited }"
          >
            <Bookmark :size="20" :fill="isFavorited ? 'currentColor' : 'none'" />
          </button>
          <button
            @click.stop="handleShare"
            class="p-3 bg-white/90 rounded-full backdrop-blur-sm hover:bg-white transition-colors"
          >
            <Share2 :size="20" />
          </button>
        </div>
      </div>
    </div>

    <!-- 作品信息 -->
    <div class="p-4">
      <!-- 标题和描述 -->
      <h3 class="font-semibold text-gray-900 line-clamp-1 mb-2 text-lg">
        {{ work.title }}
      </h3>
      <p class="text-gray-600 text-sm line-clamp-2 mb-3 leading-relaxed">
        {{ work.description }}
      </p>

      <!-- 标签 -->
      <div class="flex flex-wrap gap-1 mb-4">
        <span
          v-for="tag in work.tags.slice(0, 3)"
          :key="tag"
          class="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
        >
          {{ tag }}
        </span>
        <span v-if="work.tags.length > 3" class="px-2 py-1 text-gray-400 text-xs">
          +{{ work.tags.length - 3 }}
        </span>
      </div>

      <!-- 作者信息和互动数据 -->
      <div class="flex items-center justify-between">
        <!-- 作者信息 -->
        <div class="flex items-center gap-2">
          <img
            :src="work.author.avatar"
            :alt="work.author.name"
            class="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
          />
          <span class="text-sm font-medium text-gray-700">{{ work.author.name }}</span>
        </div>

        <!-- 互动数据 -->
        <div class="flex items-center gap-4 text-gray-500 text-sm">
          <div class="flex items-center gap-1">
            <Heart :size="14" />
            <span>{{ formatNumber(work.likes) }}</span>
          </div>
          <div class="flex items-center gap-1">
            <MessageSquare :size="14" />
            <span>{{ formatNumber(work.comments) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.work-card {
  transition: all 0.3s ease;
}

.work-card:hover {
  transform: translateY(-2px);
}

.line-clamp-1 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
}

.line-clamp-2 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
</style>