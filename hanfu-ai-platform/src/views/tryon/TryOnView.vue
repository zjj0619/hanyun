
<template>
  <MainLayout>
    <div class="tryon-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">AI试衣间</h1>
        <p class="page-subtitle">上传照片，一键试穿精美汉服，体验传统服饰的魅力</p>
      </div>

      <!-- 主要内容区域 -->
      <div class="tryon-content">
        <!-- 左侧上传区域 -->
        <div class="upload-section">
          <div class="upload-card">
            <h3 class="section-title">上传照片</h3>
            <div class="upload-area" @click="triggerFileInput">
              <div v-if="!originalImage" class="upload-placeholder">
                <Camera class="upload-icon" />
                <p>点击上传人物照片</p>
                <span class="upload-hint">支持 JPG、PNG 格式，建议正面半身照</span>
              </div>
              <div v-else class="image-preview">
                <img :src="originalImage" alt="原始照片" class="preview-image" />
                <div class="preview-overlay">
                  <t-button variant="outline" size="small" @click.stop="reuploadImage">
                    <template #icon>
                      <RotateCcw />
                    </template>
                    重新上传
                  </t-button>
                </div>
              </div>
            </div>
            <input
              ref="fileInput"
              type="file"
              accept="image/*"
              @change="handleFileUpload"
              class="file-input"
            />

            <!-- 照片要求提示 -->
            <div class="upload-tips">
              <h4>照片要求：</h4>
              <ul>
                <li>人物正面或侧面清晰照片</li>
                <li>背景简洁，光线充足</li>
                <li>建议半身照，展现上半身轮廓</li>
                <li>文件大小不超过5MB</li>
              </ul>
            </div>
          </div>

          <!-- 汉服选择区域 -->
          <div class="hanfu-selection" v-if="originalImage">
            <h3 class="section-title">选择汉服款式</h3>
            <div class="hanfu-categories">
              <t-radio-group v-model="selectedCategory" variant="default-filled">
                <t-radio value="all">全部</t-radio>
                <t-radio value="tang">唐制</t-radio>
                <t-radio value="song">宋制</t-radio>
                <t-radio value="ming">明制</t-radio>
                <t-radio value="han">汉制</t-radio>
              </t-radio-group>
            </div>

            <div class="hanfu-grid">
              <div
                v-for="(outfit, index) in filteredOutfits"
                :key="index"
                class="hanfu-item"
                :class="{ selected: selectedOutfit === outfit.id }"
                @click="selectOutfit(outfit)"
              >
                <div class="hanfu-image">
                  <img :src="outfit.thumbnail" :alt="outfit.name" />
                  <div class="hanfu-overlay">
                    <t-button size="small" @click.stop="previewOutfit(outfit)">
                      预览
                    </t-button>
                  </div>
                </div>
                <div class="hanfu-info">
                  <h4>{{ outfit.name }}</h4>
                  <p class="hanfu-dynasty">{{ outfit.dynasty }}</p>
                  <div class="hanfu-tags">
                    <t-tag v-for="tag in outfit.tags" :key="tag" size="small" theme="primary">
                      {{ tag }}
                    </t-tag>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧预览区域 -->
        <div class="preview-section" v-if="originalImage">
          <div class="preview-card">
            <h3 class="section-title">试穿效果预览</h3>
            <div class="result-container">
              <div v-if="!resultImage" class="result-placeholder">
                <Image class="placeholder-icon" />
                <p>选择汉服款式后生成试穿效果</p>
                <t-button
                  theme="primary"
                  :loading="isGenerating"
                  :disabled="!selectedOutfit"
                  @click="generateTryOn"
                  class="generate-btn"
                >
                  <template #icon>
                    <Sparkles />
                  </template>
                  生成试穿效果
                </t-button>
              </div>
              <div v-else class="result-preview">
                <img :src="resultImage" alt="试穿效果" class="result-image" />
                <div class="result-actions">
                  <t-button variant="outline" @click="downloadResult">
                    <template #icon>
                      <Download />
                    </template>
                    下载图片
                  </t-button>
                  <t-button @click="saveToGallery">
                    <template #icon>
                      <Heart />
                    </template>
                    保存到作品集
                  </t-button>
                  <t-button variant="outline" @click="shareResult">
                    <template #icon>
                      <Share2 />
                    </template>
                    分享
                  </t-button>
                </div>
              </div>
            </div>

            <!-- 生成参数设置 -->
            <div class="generation-settings" v-if="selectedOutfit">
              <h4>生成参数</h4>
              <div class="settings-grid">
                <t-form-item label="融合程度">
                  <t-slider
                    v-model="generationParams.blendStrength"
                    :min="0.1"
                    :max="1"
                    :step="0.1"
                    show-value
                  />
                </t-form-item>
                <t-form-item label="风格强度">
                  <t-slider
                    v-model="generationParams.styleStrength"
                    :min="0.1"
                    :max="1"
                    :step="0.1"
                    show-value
                  />
                </t-form-item>
                <t-form-item label="细节保留">
                  <t-slider
                    v-model="generationParams.detailPreservation"
                    :min="0.1"
                    :max="1"
                    :step="0.1"
                    show-value
                  />
                </t-form-item>
              </div>
            </div>
          </div>

          <!-- 历史记录 -->
          <div class="history-section" v-if="historyItems.length > 0">
            <h3 class="section-title">最近试穿</h3>
            <div class="history-grid">
              <div
                v-for="item in historyItems"
                :key="item.id"
                class="history-item"
                @click="loadHistoryItem(item)"
              >
                <img :src="item.resultImage" :alt="item.outfitName" />
                <div class="history-overlay">
                  <p>{{ item.outfitName }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 初始引导 -->
        <div class="welcome-guide" v-if="!originalImage">
          <div class="guide-content">
            <Sparkles class="guide-icon" />
            <h2>开始您的汉服试穿之旅</h2>
            <p>上传照片，选择心仪的汉服款式，AI将为您生成精美的试穿效果</p>
            <div class="guide-features">
              <div class="feature-item">
                <Camera />
                <h4>智能识别人像</h4>
                <p>精准识别面部和身体轮廓</p>
              </div>
              <div class="feature-item">
                <Shirt />
                <h4>丰富汉服库</h4>
                <p>涵盖各朝代经典款式</p>
              </div>
              <div class="feature-item">
                <Wand2 />
                <h4>高清生成</h4>
                <p>4K分辨率逼真效果</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 汉服预览弹窗 -->
      <t-dialog
        v-model:visible="showOutfitPreview"
        :header="previewOutfitData?.name"
        width="800px"
      >
        <div class="outfit-preview-content" v-if="previewOutfitData">
          <img :src="previewOutfitData.previewImage" :alt="previewOutfitData.name" class="preview-large" />
          <div class="outfit-details">
            <h3>{{ previewOutfitData.name }}</h3>
            <p class="outfit-dynasty">{{ previewOutfitData.dynasty }}</p>
            <p class="outfit-description">{{ previewOutfitData.description }}</p>
            <div class="outfit-specs">
              <div class="spec-item">
                <span class="spec-label">材质：</span>
                <span>{{ previewOutfitData.material }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">适合场合：</span>
                <span>{{ previewOutfitData.occasion }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">历史背景：</span>
                <span>{{ previewOutfitData.history }}</span>
              </div>
            </div>
          </div>
        </div>
      </t-dialog>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { Camera, RotateCcw, Image, Sparkles, Download, Heart, Share2, Shirt, Wand2 } from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { cloud } from '@/cloudbase'

interface HanfuOutfit {
  id: string
  name: string
  dynasty: string
  thumbnail: string
  previewImage: string
  description: string
  material: string
  occasion: string
  history: string
  tags: string[]
  category: string
}

interface GenerationParams {
  blendStrength: number
  styleStrength: number
  detailPreservation: number
}

interface HistoryItem {
  id: string
  originalImage: string
  resultImage: string
  outfitId: string
  outfitName: string
  createdAt: string
  params: GenerationParams
}

const authStore = useAuthStore()
const fileInput = ref<HTMLInputElement>()
const originalImage = ref('')
const resultImage = ref('')
const selectedCategory = ref('all')
const selectedOutfit = ref<string>('')
const isGenerating = ref(false)
const showOutfitPreview = ref(false)
const previewOutfitData = ref<HanfuOutfit | null>(null)

const generationParams = reactive<GenerationParams>({
  blendStrength: 0.7,
  styleStrength: 0.8,
  detailPreservation: 0.6
})

const historyItems = ref<HistoryItem[]>([])

// 模拟汉服数据
const hanfuOutfits = ref<HanfuOutfit[]>([
  {
    id: 'tang-001',
    name: '唐制齐胸襦裙',
    dynasty: '唐代',
    thumbnail: 'https://placehold.co/300x400/ffebee/ff5722?text=唐制襦裙',
    previewImage: 'https://placehold.co/600x800/ffebee/ff5722?text=唐制齐胸襦裙',
    description: '唐代贵族女性经典服饰，以华丽的色彩和精美的刺绣著称',
    material: '丝绸、锦缎',
    occasion: '宴会、庆典',
    history: '盛行于唐代，是当时贵族女性的标志性服饰',
    tags: ['华丽', '刺绣', '贵族'],
    category: 'tang'
  },
  {
    id: 'song-001',
    name: '宋制褙子',
    dynasty: '宋代',
    thumbnail: 'https://placehold.co/300x400/e8f5e8/388e3c?text=宋制褙子',
    previewImage: 'https://placehold.co/600x800/e8f5e8/388e3c?text=宋制褙子',
    description: '宋代文人雅士喜爱的简约风格服饰',
    material: '棉麻、丝绸',
    occasion: '日常、雅集',
    history: '宋代文人文化的代表服饰',
    tags: ['简约', '文人', '雅致'],
    category: 'song'
  },
  {
    id: 'ming-001',
    name: '明制马面裙',
    dynasty: '明代',
    thumbnail: 'https://placehold.co/300x400/fff3e0/f57c00?text=明制马面',
    previewImage: 'https://placehold.co/600x800/fff3e0/f57c00?text=明制马面裙',
    description: '明代女性经典裙装，以独特的裙门设计为特色',
    material: '织锦、缎面',
    occasion: '正式场合',
    history: '明代宫廷和民间都广泛穿着的服饰',
    tags: ['端庄', '织锦', '传统'],
    category: 'ming'
  },
  {
    id: 'han-001',
    name: '汉制曲裾深衣',
    dynasty: '汉代',
    thumbnail: 'https://placehold.co/300x400/e3f2fd/1976d2?text=汉制曲裾',
    previewImage: 'https://placehold.co/600x800/e3f2fd/1976d2?text=汉制曲裾深衣',
    description: '汉代传统服饰，以交领右衽和曲裾为特征',
    material: '麻布、丝绸',
    occasion: '礼仪场合',
    history: '汉代士大夫和贵族的正式礼服',
    tags: ['古典', '礼仪', '正统'],
    category: 'han'
  }
])

// 过滤汉服款式
const filteredOutfits = computed(() => {
  if (selectedCategory.value === 'all') {
    return hanfuOutfits.value
  }
  return hanfuOutfits.value.filter(outfit => outfit.category === selectedCategory.value)
})

// 触发文件选择
const triggerFileInput = () => {
  fileInput.value?.click()
}

// 处理文件上传
const handleFileUpload = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  
  if (file) {
    // 检查文件类型和大小
    const isImage = file.type.startsWith('image/')
    const isLt5M = file.size / 1024 / 1024 < 5

    if (!isImage) {
      MessagePlugin.error('请上传图片文件')
      return
    }

    if (!isLt5M) {
      MessagePlugin.error('图片大小不能超过5MB')
      return
    }

    // 创建预览
    const reader = new FileReader()
    reader.onload = (e) => {
      originalImage.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

// 重新上传图片
const reuploadImage = () => {
  originalImage.value = ''
  resultImage.value = ''
  selectedOutfit.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// 选择汉服款式
const selectOutfit = (outfit: HanfuOutfit) => {
  selectedOutfit.value = outfit.id
}

// 预览汉服详情
const previewOutfit = (outfit: HanfuOutfit) => {
  previewOutfitData.value = outfit
  showOutfitPreview.value = true
}

// 生成试穿效果
const generateTryOn = async () => {
  if (!selectedOutfit.value) {
    MessagePlugin.error('请选择汉服款式')
    return
  }

  isGenerating.value = true
  try {
    // 调用云函数生成试穿效果
    const result = await aiService.tryOn({
      userId: userStore.userInfo?.id || '',
      imageUrl: originalImage.value,
      hanfuStyle: selectedOutfit.value,
      parameters: generationParams
    })

    if (result && result.resultUrl) {
      resultImage.value = result.resultUrl
      
      // 保存到历史记录
      const outfit = hanfuOutfits.value.find(o => o.id === selectedOutfit.value)
      if (outfit) {
        const historyItem: HistoryItem = {
          id: Date.now().toString(),
          originalImage: originalImage.value,
          resultImage: resultImage.value,
          outfitId: outfit.id,
          outfitName: outfit.name,
          createdAt: new Date().toISOString(),
          params: { ...generationParams }
        }
        historyItems.value.unshift(historyItem)
        
        // 保存到CloudBase
        await saveToHistory(historyItem)
      }

      MessagePlugin.success('试穿效果生成成功！')
    }
  } catch (error) {
    console.error('生成试穿效果失败:', error)
    MessagePlugin.error('生成失败，请稍后重试')
  } finally {
    isGenerating.value = false
  }
}

// 保存到历史记录
const saveToHistory = async (item: HistoryItem) => {
  try {
    const db = cloud.database()
    await db.collection('tryon_history').add({
      ...item,
      userId: authStore.user?.uid
    })
  } catch (error) {
    console.error('保存历史记录失败:', error)
  }
}

// 下载结果图片
const downloadResult = () => {
  if (!resultImage.value) return

  const link = document.createElement('a')
  link.href = resultImage.value
  link.download = `hanfu-tryon-${Date.now()}.jpg`
  link.click()
}

// 保存到作品集
const saveToGallery = async () => {
  if (!resultImage.value || !selectedOutfit.value) return

  try {
    const outfit = hanfuOutfits.value.find(o => o.id === selectedOutfit.value)
    if (outfit) {
      const db = cloud.database()
      await db.collection('user_gallery').add({
        userId: authStore.user?.uid,
        originalImage: originalImage.value,
        resultImage: resultImage.value,
        outfitId: outfit.id,
        outfitName: outfit.name,
        createdAt: new Date().toISOString(),
        params: generationParams
      })
      MessagePlugin.success('已保存到作品集')
    }
  } catch (error) {
    console.error('保存到作品集失败:', error)
    MessagePlugin.error('保存失败')
  }
}

// 分享结果
const shareResult = () => {
  if (!resultImage.value) return

  // 实现分享逻辑
  MessagePlugin.info('分享功能开发中')
}

// 加载历史记录
const loadHistory = async () => {
  if (!authStore.user) return

  try {
    const db = cloud.database()
    const result = await db.collection('tryon_history')
      .where({ userId: authStore.user.uid })
      .orderBy('createdAt', 'desc')
      .limit(6)
      .get()

    if (result.data) {
      historyItems.value = result.data
    }
  } catch (error) {
    console.error('加载历史记录失败:', error)
  }
}

// 加载历史项
const loadHistoryItem = (item: HistoryItem) => {
  originalImage.value = item.originalImage
  resultImage.value = item.resultImage
  selectedOutfit.value = item.outfitId
  Object.assign(generationParams, item.params)
}

onMounted(() => {
  loadHistory()
})
</script>

<style scoped>
.tryon-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 60px;
}

.page-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 48px;
  color: var(--hanfu-text-primary);
  margin-bottom: 16px;
  background: linear-gradient(135deg, var(--hanfu-primary), var(--hanfu-accent));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.page-subtitle {
  font-size: 18px;
  color: var(--hanfu-text-secondary);
  max-width: 600px;
  margin: 0 auto;
}

.tryon-content {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 40px;
  min-height: 600px;
}

.upload-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.upload-card,
.hanfu-selection {
  background: var(--hanfu-bg-card);
  border-radius: 20px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
  box-shadow: 0 8px 32px rgba(139, 69, 19, 0.08);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--hanfu-text-primary);
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--hanfu-border-light);
}

.upload-area {
  border: 3px dashed var(--hanfu-border);
  border-radius: 16px;
  padding: 60px 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: var(--hanfu-bg-secondary);
}

.upload-area:hover {
  border-color: var(--hanfu-primary);
  background: var(--hanfu-bg-secondary-hover);
}

.upload-placeholder {
  color: var(--hanfu-text-tertiary);
}

.upload-icon {
  font-size: 64px;
  margin-bottom: 16px;
  color: var(--hanfu-text-tertiary);
}

.upload-hint {
  font-size: 14px;
  color: var(--hanfu-text-tertiary);
  margin-top: 8px;
}

.image-preview {
  position: relative;
  width: 100%;
  height: 300px;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 12px;
}

.preview-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 12px;
}

.image-preview:hover .preview-overlay {
  opacity: 1;
}

.file-input {
  display: none;
}

.upload-tips {
  margin-top: 20px;
  padding: 16px;
  background: var(--hanfu-bg-secondary);
  border-radius: 12px;
  border-left: 4px solid var(--hanfu-primary);
}

.upload-tips h4 {
  margin: 0 0 12px 0;
  color: var(--hanfu-text-primary);
}

.upload-tips ul {
  margin: 0;
  padding-left: 20px;
  color: var(--hanfu-text-secondary);
}

.upload-tips li {
  margin-bottom: 6px;
  font-size: 14px;
}

.hanfu-categories {
  margin-bottom: 20px;
}

.hanfu-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  max-height: 400px;
  overflow-y: auto;
}

.hanfu-item {
  border: 2px solid var(--hanfu-border-light);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  background: var(--hanfu-bg-secondary);
}

.hanfu-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(139, 69, 19, 0.15);
  border-color: var(--hanfu-primary);
}

.hanfu-item.selected {
  border-color: var(--hanfu-primary);
  box-shadow: 0 0 0 3px rgba(121, 85, 72, 0.2);
}

.hanfu-image {
  position: relative;
  height: 120px;
  overflow: hidden;
}

.hanfu-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hanfu-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.hanfu-item:hover .hanfu-overlay {
  opacity: 1;
}

.hanfu-info {
  padding: 12px;
}

.hanfu-info h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: var(--hanfu-text-primary);
}

.hanfu-dynasty {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: var(--hanfu-text-secondary);
}

.hanfu-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.preview-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.preview-card {
  background: var(--hanfu-bg-card);
  border-radius: 20px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
  box-shadow: 0 8px 32px rgba(139, 69, 19, 0.08);
}

.result-container {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.result-placeholder {
  text-align: center;
  color: var(--hanfu-text-tertiary);
}

.placeholder-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.generate-btn {
  margin-top: 20px;
}

.result-preview {
  text-align: center;
}

.result-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 20px;
}

.generation-settings {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 2px solid var(--hanfu-border-light);
}

.generation-settings h4 {
  margin: 0 0 16px 0;
  color: var(--hanfu-text-primary);
}

.settings-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.history-section {
  background: var(--hanfu-bg-card);
  border-radius: 20px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
}

.history-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.history-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.history-item:hover {
  transform: scale(1.05);
}

.history-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.history-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  padding: 12px;
  color: white;
  font-size: 12px;
}

.welcome-guide {
  grid-column: 1 / -1;
  text-align: center;
  padding: 80px 40px;
  background: var(--hanfu-bg-secondary);
  border-radius: 24px;
  border: 2px dashed var(--hanfu-border);
}

.guide-icon {
  font-size: 80px;
  color: var(--hanfu-primary);
  margin-bottom: 24px;
}

.guide-content h2 {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 36px;
  color: var(--hanfu-text-primary);
  margin-bottom: 16px;
}

.guide-content p {
  font-size: 18px;
  color: var(--hanfu-text-secondary);
  margin-bottom: 40px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.guide-features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px;
  max-width: 800px;
  margin: 0 auto;
}

.feature-item {
  text-align: center;
}

.feature-item svg {
  font-size: 40px;
  color: var(--hanfu-primary);
  margin-bottom: 16px;
}

.feature-item h4 {
  margin: 0 0 8px 0;
  color: var(--hanfu-text-primary);
}

.feature-item p {
  margin: 0;
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.outfit-preview-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.preview-large {
  width: 100%;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.outfit-details h3 {
  margin: 0 0 8px 0;
  color: var(--hanfu-text-primary);
  font-size: 24px;
}

.outfit-dynasty {
  color: var(--hanfu-text-secondary);
  margin-bottom: 16px;
}

.outfit-description {
  color: var(--hanfu-text-primary);
  line-height: 1.6;
  margin-bottom: 20px;
}

.outfit-specs {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.spec-item {
  display: flex;
  align-items: center;
}

.spec-label {
  font-weight: 600;
  color: var(--hanfu-text-primary);
  min-width: 80px;
}

@media (max-width: 1024px) {
  .tryon-content {
    grid-template-columns: 1fr;
  }

  .hanfu-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .guide-features {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}

@media (max-width: 768px) {
  .tryon-container {
    padding: 20px 16px;
  }

  .page-title {
    font-size: 36px;
  }

  .hanfu-grid {
    grid-template-columns: 1fr 1fr;
  }

  .history-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .result-actions {
    flex-direction: column;
  }

  .outfit-preview-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .hanfu-grid {
    grid-template-columns: 1fr;
  }

  .history-grid {
    grid-template-columns: 1fr;
  }

  .guide-features {
    grid-template-columns: 1fr;
  }
}
</style>