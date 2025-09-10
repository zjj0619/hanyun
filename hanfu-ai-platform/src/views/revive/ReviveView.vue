<template>
  <div class="revive-view">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>AI焕活馆</h1>
      <p>将现代照片转换为古风画像，体验穿越时空的美学之旅</p>
    </div>

    <div class="revive-container">
      <!-- 左侧：上传和预览区域 -->
      <div class="left-panel">
        <UploadSection
          v-model:image="uploadedImage"
          @image-uploaded="handleImageUploaded"
        />
        
        <div v-if="uploadedImage" class="preview-section">
          <h3>原图预览</h3>
          <div class="image-preview">
            <img :src="uploadedImage" alt="上传的图片" class="preview-image" />
          </div>
        </div>
      </div>

      <!-- 中间：转换控制和结果展示 -->
      <div class="center-panel">
        <div class="control-section">
          <DynastySelection
            :selected-dynasty="selectedDynasty"
            @dynasty-selected="selectedDynasty = $event"
          />
          
          <StyleSettings
            :initial-params="styleParams"
            @params-changed="styleParams = $event"
          />

          <div class="generate-section">
            <t-button
              theme="primary"
              size="large"
              :loading="isGenerating"
              :disabled="!canGenerate"
              @click="handleGenerate"
              class="generate-btn"
            >
              <Sparkles class="btn-icon" />
              生成古风画像
            </t-button>
            
            <div v-if="!canGenerate" class="generate-hint">
              请先上传照片并选择朝代风格
            </div>
          </div>
        </div>

        <div v-if="resultImage" class="result-section">
          <h3>转换结果</h3>
          <div class="result-container">
            <img :src="resultImage" alt="古风画像结果" class="result-image" />
            
            <div class="result-actions">
              <t-button variant="outline" @click="handleDownload">
                <Download class="btn-icon" />
                下载图片
              </t-button>
              <t-button variant="outline" @click="handleSaveToGallery">
                <Heart class="btn-icon" />
                收藏作品
              </t-button>
              <t-button variant="outline" @click="handleShare">
                <Share2 class="btn-icon" />
                分享
              </t-button>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：历史记录和参数信息 -->
      <div class="right-panel">
        <div class="info-section">
          <h3>当前设置</h3>
          <div class="params-info">
            <div class="param-item">
              <span class="param-label">朝代风格：</span>
              <span class="param-value">{{ selectedDynastyName }}</span>
            </div>
            <div class="param-item">
              <span class="param-label">古风强度：</span>
              <span class="param-value">{{ styleParams.ancientStrength }}%</span>
            </div>
            <div class="param-item">
              <span class="param-label">细节保留：</span>
              <span class="param-value">{{ styleParams.detailPreservation }}%</span>
            </div>
            <div class="param-item">
              <span class="param-label">艺术效果：</span>
              <span class="param-value">{{ styleParams.artisticEffect }}%</span>
            </div>
            <div class="param-item">
              <span class="param-label">色彩饱和度：</span>
              <span class="param-value">{{ styleParams.colorSaturation }}%</span>
            </div>
          </div>
        </div>

        <div class="history-section">
          <h3>最近作品</h3>
          <div v-if="recentHistory.length === 0" class="empty-history">
            <p>暂无历史记录</p>
          </div>
          <div v-else class="history-list">
            <div
              v-for="item in recentHistory"
              :key="item.id"
              class="history-item"
              @click="loadHistoryItem(item)"
            >
              <img :src="item.resultImage" alt="历史作品" class="history-thumb" />
              <div class="history-info">
                <span class="dynasty-badge">{{ item.dynasty }}</span>
                <span class="quality-badge">{{ item.quality }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Sparkles, Download, Heart, Share2 } from 'lucide-vue-next'
import UploadSection from './components/UploadSection.vue'
import DynastySelection from './components/DynastySelection.vue'
import StyleSettings from './components/StyleSettings.vue'
import { useReviveStore } from '@/stores/revive'
import type { HistoryItem, StyleParams } from './types'
import { dynasties } from './data/dynasties'

const reviveStore = useReviveStore()

const uploadedImage = ref<string>('')
const selectedDynasty = ref<string>('')
const styleParams = ref<StyleParams>({
  ancientStrength: 70,
  detailPreservation: 60,
  artisticEffect: 50,
  colorSaturation: 65
})
const resultImage = ref<string>('')
const isGenerating = ref<boolean>(false)
const recentHistory = ref<HistoryItem[]>([])

const canGenerate = computed(() => uploadedImage.value && selectedDynasty.value)
const selectedDynastyName = computed(() => {
  const dynasty = dynasties.find(d => d.id === selectedDynasty.value)
  return dynasty ? dynasty.name : '未选择'
})

onMounted(() => {
  loadRecentHistory()
})

const handleImageUploaded = (imageData: string) => {
  uploadedImage.value = imageData
}

const handleGenerate = async () => {
  if (!canGenerate.value) return

  isGenerating.value = true
  try {
    // 模拟AI生成过程
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // 这里应该是调用云函数的实际逻辑
    resultImage.value = uploadedImage.value // 临时用原图代替
    
    // 保存到历史记录
    const newHistory: HistoryItem = {
      id: Date.now().toString(),
      originalImage: uploadedImage.value,
      resultImage: resultImage.value,
      dynasty: selectedDynastyName.value,
      params: { ...styleParams.value },
      quality: '高清',
      generationTime: 2.1,
      createdAt: new Date().toISOString()
    }
    
    reviveStore.addToHistory(newHistory)
    recentHistory.value = [newHistory, ...recentHistory.value.slice(0, 4)]
    
  } catch (error) {
    console.error('生成失败:', error)
  } finally {
    isGenerating.value = false
  }
}

const handleDownload = () => {
  // 下载功能实现
  console.log('下载图片')
}

const handleSaveToGallery = () => {
  // 收藏功能实现
  console.log('收藏作品')
}

const handleShare = () => {
  // 分享功能实现
  console.log('分享作品')
}

const loadHistoryItem = (item: HistoryItem) => {
  uploadedImage.value = item.originalImage
  resultImage.value = item.resultImage
  selectedDynasty.value = dynasties.find(d => d.name === item.dynasty)?.id || ''
  styleParams.value = { ...item.params }
}

const loadRecentHistory = () => {
  recentHistory.value = reviveStore.history.slice(0, 5)
}
</script>

<style scoped>
.revive-view {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--hanfu-bg-gradient-start) 0%, var(--hanfu-bg-gradient-end) 100%);
  padding: 24px;
}

.page-header {
  text-align: center;
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
  background: linear-gradient(135deg, var(--hanfu-primary) 0%, var(--hanfu-secondary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.page-header p {
  font-size: 1.1rem;
  color: var(--hanfu-text-secondary);
}

.revive-container {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr;
  gap: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.left-panel,
.center-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.preview-section,
.result-section {
  background: var(--hanfu-bg-card);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid var(--hanfu-border-light);
}

.preview-section h3,
.result-section h3 {
  margin-bottom: 16px;
  color: var(--hanfu-text-primary);
}

.image-preview,
.result-container {
  text-align: center;
}

.preview-image,
.result-image {
  max-width: 100%;
  max-height: 300px;
  border-radius: 12px;
  border: 2px solid var(--hanfu-border-light);
}

.control-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.generate-section {
  background: var(--hanfu-bg-card);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid var(--hanfu-border-light);
  text-align: center;
}

.generate-btn {
  width: 100%;
  height: 48px;
  font-size: 1.1rem;
}

.btn-icon {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}

.generate-hint {
  margin-top: 8px;
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 16px;
}

.info-section,
.history-section {
  background: var(--hanfu-bg-card);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid var(--hanfu-border-light);
}

.info-section h3,
.history-section h3 {
  margin-bottom: 16px;
  color: var(--hanfu-text-primary);
}

.params-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.param-item {
  display: flex;
  justify-content: between;
}

.param-label {
  font-weight: 500;
  color: var(--hanfu-text-secondary);
}

.param-value {
  color: var(--hanfu-text-primary);
  font-weight: 600;
}

.empty-history {
  text-align: center;
  padding: 40px 0;
  color: var(--hanfu-text-tertiary);
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--hanfu-border-light);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.history-item:hover {
  border-color: var(--hanfu-primary);
  background: var(--hanfu-primary-light);
}

.history-thumb {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  object-fit: cover;
}

.history-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dynasty-badge,
.quality-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.dynasty-badge {
  background: var(--hanfu-primary-light);
  color: var(--hanfu-primary);
}

.quality-badge {
  background: var(--hanfu-success-light);
  color: var(--hanfu-success);
}
</style>