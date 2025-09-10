<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, Filter, X } from 'lucide-vue-next'

interface FilterOptions {
  dynasty: string[]
  style: string[]
  tags: string[]
  sortBy: 'latest' | 'popular' | 'trending'
}

const props = defineProps<{
  onFilterChange?: (filters: Partial<FilterOptions>) => void
  onSearch?: (keyword: string) => void
}>()

const searchKeyword = ref('')
const showFilters = ref(false)
const selectedFilters = ref<Partial<FilterOptions>>({
  dynasty: [],
  style: [],
  tags: [],
  sortBy: 'latest'
})

// 筛选选项数据
const filterOptions = {
  dynasty: ['唐', '宋', '明', '汉', '魏晋', '清', '现代改良'],
  style: ['宫廷', '民间', '仕女', '文人', '武将', '仙侠', '婚服'],
  tags: ['齐胸襦裙', '交领襦裙', '马面裙', '披风', '大袖衫', '褙子', '曲裾'],
  sortBy: [
    { value: 'latest', label: '最新发布' },
    { value: 'popular', label: '最受欢迎' },
    { value: 'trending', label: '热门趋势' }
  ]
}

const hasActiveFilters = computed(() => {
  return selectedFilters.value.dynasty?.length > 0 ||
         selectedFilters.value.style?.length > 0 ||
         selectedFilters.value.tags?.length > 0 ||
         searchKeyword.value.length > 0
})

const handleSearch = () => {
  props.onSearch?.(searchKeyword.value)
}

const handleFilterChange = () => {
  props.onFilterChange?.(selectedFilters.value)
}

const clearFilters = () => {
  selectedFilters.value = {
    dynasty: [],
    style: [],
    tags: [],
    sortBy: 'latest'
  }
  searchKeyword.value = ''
  handleFilterChange()
  handleSearch()
}

const toggleFilter = (category: keyof FilterOptions, value: string) => {
  const current = selectedFilters.value[category] as string[]
  if (current?.includes(value)) {
    selectedFilters.value[category] = current.filter(v => v !== value)
  } else {
    selectedFilters.value[category] = [...(current || []), value]
  }
  handleFilterChange()
}

const toggleSort = (value: 'latest' | 'popular' | 'trending') => {
  selectedFilters.value.sortBy = value
  handleFilterChange()
}
</script>

<template>
  <div class="filter-bar bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
    <!-- 搜索栏 -->
    <div class="flex items-center gap-4 mb-4">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" :size="18" />
        <input
          v-model="searchKeyword"
          @input="handleSearch"
          placeholder="搜索作品、作者或标签..."
          class="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />
      </div>
      
      <button
        @click="showFilters = !showFilters"
        class="flex items-center gap-2 px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        :class="{ 'bg-blue-50 border-blue-200 text-blue-600': showFilters }"
      >
        <Filter :size="18" />
        <span>筛选</span>
        <span
          v-if="hasActiveFilters"
          class="w-2 h-2 bg-blue-500 rounded-full"
        ></span>
      </button>

      <button
        v-if="hasActiveFilters"
        @click="clearFilters"
        class="flex items-center gap-2 px-4 py-3 text-gray-500 hover:text-gray-700 transition-colors"
      >
        <X :size="18" />
        <span>清除</span>
      </button>
    </div>

    <!-- 筛选面板 -->
    <div v-if="showFilters" class="border-t border-gray-100 pt-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- 朝代筛选 -->
        <div>
          <h4 class="font-medium text-gray-900 mb-3">朝代</h4>
          <div class="space-y-2">
            <button
              v-for="dynasty in filterOptions.dynasty"
              :key="dynasty"
              @click="toggleFilter('dynasty', dynasty)"
              class="block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors"
              :class="{
                'bg-blue-50 text-blue-600 border border-blue-200': selectedFilters.dynasty?.includes(dynasty),
                'bg-gray-50 text-gray-700 hover:bg-gray-100': !selectedFilters.dynasty?.includes(dynasty)
              }"
            >
              {{ dynasty }}
            </button>
          </div>
        </div>

        <!-- 风格筛选 -->
        <div>
          <h4 class="font-medium text-gray-900 mb-3">风格</h4>
          <div class="space-y-2">
            <button
              v-for="style in filterOptions.style"
              :key="style"
              @click="toggleFilter('style', style)"
              class="block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors"
              :class="{
                'bg-blue-50 text-blue-600 border border-blue-200': selectedFilters.style?.includes(style),
                'bg-gray-50 text-gray-700 hover:bg-gray-100': !selectedFilters.style?.includes(style)
              }"
            >
              {{ style }}
            </button>
          </div>
        </div>

        <!-- 标签筛选 -->
        <div>
          <h4 class="font-medium text-gray-900 mb-3">热门标签</h4>
          <div class="space-y-2">
            <button
              v-for="tag in filterOptions.tags"
              :key="tag"
              @click="toggleFilter('tags', tag)"
              class="block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors"
              :class="{
                'bg-blue-50 text-blue-600 border border-blue-200': selectedFilters.tags?.includes(tag),
                'bg-gray-50 text-gray-700 hover:bg-gray-100': !selectedFilters.tags?.includes(tag)
              }"
            >
              {{ tag }}
            </button>
          </div>
        </div>

        <!-- 排序选项 -->
        <div>
          <h4 class="font-medium text-gray-900 mb-3">排序方式</h4>
          <div class="space-y-2">
            <button
              v-for="sort in filterOptions.sortBy"
              :key="sort.value"
              @click="toggleSort(sort.value)"
              class="block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors"
              :class="{
                'bg-blue-50 text-blue-600 border border-blue-200': selectedFilters.sortBy === sort.value,
                'bg-gray-50 text-gray-700 hover:bg-gray-100': selectedFilters.sortBy !== sort.value
              }"
            >
              {{ sort.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- 已选筛选条件 -->
      <div v-if="hasActiveFilters" class="mt-4 pt-4 border-t border-gray-100">
        <h4 class="font-medium text-gray-900 mb-3">已选条件</h4>
        <div class="flex flex-wrap gap-2">
          <!-- 朝代标签 -->
          <span
            v-for="dynasty in selectedFilters.dynasty"
            :key="`dynasty-${dynasty}`"
            class="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
          >
            {{ dynasty }}
            <button @click="toggleFilter('dynasty', dynasty)" class="hover:text-blue-900">
              <X :size="12" />
            </button>
          </span>

          <!-- 风格标签 -->
          <span
            v-for="style in selectedFilters.style"
            :key="`style-${style}`"
            class="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
          >
            {{ style }}
            <button @click="toggleFilter('style', style)" class="hover:text-green-900">
              <X :size="12" />
            </button>
          </span>

          <!-- 标签 -->
          <span
            v-for="tag in selectedFilters.tags"
            :key="`tag-${tag}`"
            class="inline-flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
          >
            {{ tag }}
            <button @click="toggleFilter('tags', tag)" class="hover:text-purple-900">
              <X :size="12" />
            </button>
          </span>

          <!-- 搜索关键词 -->
          <span
            v-if="searchKeyword"
            class="inline-flex items-center gap-2 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm"
          >
            搜索: {{ searchKeyword }}
            <button @click="searchKeyword = ''; handleSearch()" class="hover:text-orange-900">
              <X :size="12" />
            </button>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filter-bar {
  transition: all 0.3s ease;
}

input:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}
</style>