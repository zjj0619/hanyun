<template>
  <div class="style-settings">
    <div class="section-header">
      <h3>风格设置</h3>
      <p>调整转换效果的细节参数</p>
    </div>

    <div class="settings-grid">
      <div class="setting-item">
        <div class="setting-header">
          <Sliders class="setting-icon" />
          <span>古风强度</span>
        </div>
        <t-slider
          v-model="params.ancientStrength"
          :min="0"
          :max="100"
          :step="5"
          :marks="{ 0: '弱', 50: '中', 100: '强' }"
          @change="$emit('params-changed', params)"
        />
        <div class="setting-description">
          控制古风效果的强度，值越高古风特征越明显
        </div>
      </div>

      <div class="setting-item">
        <div class="setting-header">
          <ZoomIn class="setting-icon" />
          <span>细节保留</span>
        </div>
        <t-slider
          v-model="params.detailPreservation"
          :min="0"
          :max="100"
          :step="5"
          :marks="{ 0: '少', 50: '中', 100: '多' }"
          @change="$emit('params-changed', params)"
        />
        <div class="setting-description">
          保留原始照片的细节程度，避免过度风格化
        </div>
      </div>

      <div class="setting-item">
        <div class="setting-header">
          <Sparkles class="setting-icon" />
          <span>艺术效果</span>
        </div>
        <t-slider
          v-model="params.artisticEffect"
          :min="0"
          :max="100"
          :step="5"
          :marks="{ 0: '写实', 50: '平衡', 100: '艺术' }"
          @change="$emit('params-changed', params)"
        />
        <div class="setting-description">
          添加艺术化处理效果，如水墨、工笔画风格
        </div>
      </div>

      <div class="setting-item">
        <div class="setting-header">
          <Palette class="setting-icon" />
          <span>色彩饱和度</span>
        </div>
        <t-slider
          v-model="params.colorSaturation"
          :min="0"
          :max="100"
          :step="5"
          :marks="{ 0: '淡雅', 50: '自然', 100: '浓郁' }"
          @change="$emit('params-changed', params)"
        />
        <div class="setting-description">
          调整古风色彩的饱和度，控制整体色调风格
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Sliders, ZoomIn, Sparkles, Palette } from 'lucide-vue-next'
import type { StyleParams } from '../types'

const props = defineProps<{
  initialParams?: StyleParams
}>()

const emit = defineEmits<{
  (e: 'params-changed', params: StyleParams): void
}>()

const params = ref<StyleParams>({
  ancientStrength: 70,
  detailPreservation: 60,
  artisticEffect: 50,
  colorSaturation: 65
})

watch(() => props.initialParams, (newParams) => {
  if (newParams) {
    params.value = { ...newParams }
  }
}, { immediate: true })
</script>

<style scoped>
.style-settings {
  background: var(--hanfu-bg-card);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--hanfu-border-light);
}

.section-header {
  margin-bottom: 20px;
}

.settings-grid {
  display: grid;
  gap: 24px;
}

.setting-item {
  padding: 16px;
  border: 1px solid var(--hanfu-border-light);
  border-radius: 12px;
  background: var(--hanfu-bg-secondary);
}

.setting-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  font-weight: 500;
  color: var(--hanfu-text-primary);
}

.setting-icon {
  width: 18px;
  height: 18px;
  color: var(--hanfu-primary);
}

.setting-description {
  font-size: 12px;
  color: var(--hanfu-text-secondary);
  margin-top: 8px;
  line-height: 1.4;
}
</style>