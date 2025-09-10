<script setup lang="ts">
interface Props {
  modelValue: {
    category: string;
    search: string;
  };
  categories: Array<{
    value: string;
    label: string;
    count: number;
  }>;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'update:modelValue': [value: Props['modelValue']];
  'update:category': [category: string];
  'update:search': [search: string];
}>();

const localValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
});

const category = computed({
  get: () => props.modelValue.category,
  set: (value) => emit('update:category', value)
});

const search = computed({
  get: () => props.modelValue.search,
  set: (value) => emit('update:search', value)
});

// 清空搜索
const clearSearch = () => {
  search.value = '';
};
</script>

<template>
  <div class="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-amber-100">
    <div class="flex flex-col md:flex-row gap-4 items-center">
      <!-- 分类筛选 -->
      <div class="flex-1">
        <label class="block text-sm font-medium text-amber-800 mb-2">分类筛选</label>
        <select 
          v-model="category"
          class="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-amber-900 bg-amber-50"
        >
          <option 
            v-for="cat in categories" 
            :key="cat.value" 
            :value="cat.value"
            class="text-amber-900"
          >
            {{ cat.label }} ({{ cat.count }})
          </option>
        </select>
      </div>

      <!-- 搜索框 -->
      <div class="flex-1 relative">
        <label class="block text-sm font-medium text-amber-800 mb-2">搜索成就</label>
        <div class="relative">
          <input
            v-model="search"
            type="text"
            placeholder="搜索成就名称或描述..."
            class="w-full px-4 py-2 pl-10 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-amber-900 bg-amber-50"
          />
          <div class="absolute left-3 top-1/2 transform -translate-y-1/2 text-amber-400">
            🔍
          </div>
          <button
            v-if="search"
            @click="clearSearch"
            class="absolute right-3 top-1/2 transform -translate-y-1/2 text-amber-400 hover:text-amber-600"
          >
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- 快速筛选标签 -->
    <div class="mt-4">
      <label class="block text-sm font-medium text-amber-800 mb-2">快速筛选</label>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in categories"
          :key="cat.value"
          @click="category = cat.value"
          class="px-3 py-1 rounded-full text-sm transition-colors"
          :class="[
            category === cat.value
              ? 'bg-amber-500 text-white'
              : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
          ]"
        >
          {{ cat.label }}
          <span class="ml-1 text-xs opacity-80">({{ cat.count }})</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
select, input {
  outline: none;
}

select:focus, input:focus {
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}
</style>