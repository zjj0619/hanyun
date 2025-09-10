<template>
  <MainLayout>
    <div class="poster-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">AI海报坊</h1>
        <p class="page-subtitle">制作精美的汉服主题海报和宣传图片</p>
      </div>

      <!-- 海报制作区域 -->
      <div class="poster-content">
        <!-- 左侧模板选择 -->
        <div class="template-section">
          <div class="section-card">
            <h3 class="section-title">选择模板</h3>
            
            <!-- 模板分类 -->
            <div class="template-categories">
              <t-radio-group v-model="selectedCategory" variant="default-filled">
                <t-radio value="all">全部</t-radio>
                <t-radio value="festival">节日</t-radio>
                <t-radio value="portrait">人像</t-radio>
                <t-radio value="product">产品</t-radio>
                <t-radio value="event">活动</t-radio>
              </t-radio-group>
            </div>

            <!-- 模板网格 -->
            <div class="template-grid">
              <div 
                v-for="template in filteredTemplates" 
                :key="template.id"
                class="template-item"
                :class="{ selected: selectedTemplate?.id === template.id }"
                @click="selectTemplate(template)"
              >
                <div class="template-preview">
                  <img :src="template.thumbnail" :alt="template.name" />
                  <div class="template-overlay">
                    <Eye class="preview-icon" />
                  </div>
                </div>
                <div class="template-info">
                  <h4>{{ template.name }}</h4>
                  <p>{{ template.description }}</p>
                  <div class="template-tags">
                    <t-tag 
                      v-for="tag in template.tags" 
                      :key="tag"
                      size="small"
                      theme="primary"
                    >
                      {{ tag }}
                    </t-tag>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧编辑区域 -->
        <div class="editor-section">
          <div class="section-card">
            <h3 class="section-title">编辑海报</h3>
            
            <div v-if="!selectedTemplate" class="empty-editor">
              <Image class="empty-icon" />
              <p>请先选择一个模板开始制作</p>
            </div>

            <div v-else class="poster-editor">
              <!-- 预览区域 -->
              <div class="preview-area">
                <div class="poster-canvas" ref="canvasRef">
                  <img :src="selectedTemplate.preview" :alt="selectedTemplate.name" />
                  
                  <!-- 可编辑文本层 -->
                  <div 
                    v-for="textLayer in textLayers" 
                    :key="textLayer.id"
                    class="text-layer"
                    :style="textLayer.style"
                    @click="selectTextLayer(textLayer)"
                  >
                    {{ textLayer.content }}
                  </div>
                </div>
                
                <div class="preview-actions">
                  <t-button size="small" variant="outline" @click="previewPoster">
                    <template #icon>
                      <Eye />
                    </template>
                    预览
                  </t-button>
                  <t-button size="small" variant="outline" @click="downloadPoster">
                    <template #icon>
                      <Download />
                    </template>
                    下载
                  </t-button>
                  <t-button size="small" :loading="isGenerating" @click="generateAIPoster">
                    <template #icon>
                      <Wand2 />
                    </template>
                    AI生成
                  </t-button>
                </div>
              </div>

              <!-- 编辑工具 -->
              <div class="editor-tools">
                <t-tabs v-model="activeTab" placement="top">
                  <t-tab-panel value="text" label="文字">
                    <div class="tool-panel">
                      <div class="tool-group">
                        <label class="tool-label">标题文字</label>
                        <t-input 
                          v-model="currentText.title" 
                          placeholder="输入标题"
                          @input="updateTextLayer('title', $event)"
                        />
                      </div>
                      
                      <div class="tool-group">
                        <label class="tool-label">副标题</label>
                        <t-input 
                          v-model="currentText.subtitle" 
                          placeholder="输入副标题"
                          @input="updateTextLayer('subtitle', $event)"
                        />
                      </div>
                      
                      <div class="tool-group">
                        <label class="tool-label">描述文字</label>
                        <t-textarea 
                          v-model="currentText.description" 
                          placeholder="输入描述"
                          :rows="3"
                          @input="updateTextLayer('description', $event)"
                        />
                      </div>
                    </div>
                  </t-tab-panel>
                  
                  <t-tab-panel value="style" label="样式">
                    <div class="tool-panel">
                      <div class="tool-group">
                        <label class="tool-label">字体大小</label>
                        <t-slider 
                          v-model="textStyle.fontSize" 
                          :min="12" 
                          :max="72"
                          @change="updateTextStyle"
                        />
                      </div>
                      
                      <div class="tool-group">
                        <label class="tool-label">文字颜色</label>
                        <div class="color-picker">
                          <div 
                            v-for="color in colorOptions" 
                            :key="color"
                            class="color-option"
                            :class="{ selected: textStyle.color === color }"
                            :style="{ backgroundColor: color }"
                            @click="textStyle.color = color; updateTextStyle()"
                          ></div>
                        </div>
                      </div>
                      
                      <div class="tool-group">
                        <label class="tool-label">文字效果</label>
                        <t-checkbox-group v-model="textStyle.effects" @change="updateTextStyle">
                          <t-checkbox value="bold">加粗</t-checkbox>
                          <t-checkbox value="italic">斜体</t-checkbox>
                          <t-checkbox value="shadow">阴影</t-checkbox>
                          <t-checkbox value="stroke">描边</t-checkbox>
                        </t-checkbox-group>
                      </div>
                    </div>
                  </t-tab-panel>
                  
                  <t-tab-panel value="background" label="背景">
                    <div class="tool-panel">
                      <div class="tool-group">
                        <label class="tool-label">背景图片</label>
                        <div class="background-options">
                          <div 
                            v-for="bg in backgroundOptions" 
                            :key="bg.id"
                            class="bg-option"
                            :class="{ selected: selectedBackground === bg.id }"
                            @click="changeBackground(bg)"
                          >
                            <img :src="bg.thumbnail" :alt="bg.name" />
                          </div>
                        </div>
                      </div>
                      
                      <div class="tool-group">
                        <label class="tool-label">背景透明度</label>
                        <t-slider 
                          v-model="backgroundStyle.opacity" 
                          :min="0" 
                          :max="100"
                          @change="updateBackground"
                        />
                      </div>
                    </div>
                  </t-tab-panel>
                </t-tabs>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 我的作品 -->
      <div class="my-works" v-if="myPosters.length > 0">
        <h3 class="section-title">我的作品</h3>
        <div class="works-grid">
          <div 
            v-for="poster in myPosters" 
            :key="poster.id"
            class="work-item"
          >
            <div class="work-preview">
              <img :src="poster.thumbnail" :alt="poster.name" />
              <div class="work-overlay">
                <t-button size="small" @click="editPoster(poster)">编辑</t-button>
                <t-button size="small" variant="outline" @click="deletePoster(poster.id)">删除</t-button>
              </div>
            </div>
            <div class="work-info">
              <h5>{{ poster.name }}</h5>
              <p>{{ formatDate(poster.createdAt) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { Image, Eye, Download, Wand2 } from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { aiService } from '@/utils/cloudbase'
import { useUserStore } from '@/stores/user'

interface Template {
  id: string
  name: string
  description: string
  category: string
  thumbnail: string
  preview: string
  tags: string[]
}

interface TextLayer {
  id: string
  type: string
  content: string
  style: Record<string, any>
}

interface Poster {
  id: string
  name: string
  thumbnail: string
  template: string
  createdAt: string
}

const selectedCategory = ref('all')
const selectedTemplate = ref<Template | null>(null)
const activeTab = ref('text')
const canvasRef = ref<HTMLElement>()

const templates: Template[] = [
  {
    id: 'festival-1',
    name: '春节汉服海报',
    description: '传统春节主题，红色喜庆风格',
    category: 'festival',
    thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=400&fit=crop',
    preview: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=800&fit=crop',
    tags: ['春节', '红色', '传统']
  },
  {
    id: 'portrait-1',
    name: '古典人像海报',
    description: '优雅古典风格人像展示',
    category: 'portrait',
    thumbnail: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=400&fit=crop',
    preview: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&h=800&fit=crop',
    tags: ['人像', '古典', '优雅']
  },
  {
    id: 'product-1',
    name: '汉服产品展示',
    description: '商品展示专用模板',
    category: 'product',
    thumbnail: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=400&fit=crop',
    preview: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop',
    tags: ['产品', '展示', '商业']
  }
]

const textLayers = ref<TextLayer[]>([
  {
    id: 'title',
    type: 'title',
    content: '汉韵云裳',
    style: {
      position: 'absolute',
      top: '20%',
      left: '50%',
      transform: 'translateX(-50%)',
      fontSize: '36px',
      color: '#8B4513',
      fontWeight: 'bold',
      textAlign: 'center'
    }
  },
  {
    id: 'subtitle',
    type: 'subtitle',
    content: '传承千年之美',
    style: {
      position: 'absolute',
      top: '30%',
      left: '50%',
      transform: 'translateX(-50%)',
      fontSize: '18px',
      color: '#666',
      textAlign: 'center'
    }
  }
])

const currentText = reactive({
  title: '汉韵云裳',
  subtitle: '传承千年之美',
  description: '体验最美汉服文化'
})

const textStyle = reactive({
  fontSize: 36,
  color: '#8B4513',
  effects: ['bold']
})

const backgroundStyle = reactive({
  opacity: 100
})

const selectedBackground = ref('default')
const myPosters = ref<Poster[]>([])
const userStore = useUserStore()
const isGenerating = ref(false)

const colorOptions = [
  '#8B4513', '#DC2626', '#2563EB', '#059669', 
  '#7C3AED', '#D97706', '#EC4899', '#0D9488'
]

const backgroundOptions = [
  {
    id: 'default',
    name: '默认背景',
    thumbnail: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=100&h=100&fit=crop'
  },
  {
    id: 'pattern-1',
    name: '传统纹样',
    thumbnail: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop'
  }
]

const filteredTemplates = computed(() => {
  if (selectedCategory.value === 'all') {
    return templates
  }
  return templates.filter(t => t.category === selectedCategory.value)
})

const selectTemplate = (template: Template) => {
  selectedTemplate.value = template
  // 重置文本内容
  currentText.title = '汉韵云裳'
  currentText.subtitle = '传承千年之美'
  currentText.description = '体验最美汉服文化'
}

const selectTextLayer = (layer: TextLayer) => {
  // 选中文本层进行编辑
  console.log('Selected text layer:', layer)
}

const updateTextLayer = (type: string, content: string) => {
  const layer = textLayers.value.find(l => l.type === type)
  if (layer) {
    layer.content = content
  }
}

const updateTextStyle = () => {
  // 更新选中文本层的样式
  const titleLayer = textLayers.value.find(l => l.type === 'title')
  if (titleLayer) {
    titleLayer.style.fontSize = `${textStyle.fontSize}px`
    titleLayer.style.color = textStyle.color
    titleLayer.style.fontWeight = textStyle.effects.includes('bold') ? 'bold' : 'normal'
    titleLayer.style.fontStyle = textStyle.effects.includes('italic') ? 'italic' : 'normal'
    titleLayer.style.textShadow = textStyle.effects.includes('shadow') ? '2px 2px 4px rgba(0,0,0,0.3)' : 'none'
  }
}

const changeBackground = (bg: any) => {
  selectedBackground.value = bg.id
  // 更新背景
}

const updateBackground = () => {
  // 更新背景样式
}

const previewPoster = () => {
  MessagePlugin.success('预览功能开发中')
}

// AI生成海报
const generateAIPoster = async () => {
  if (!selectedTemplate.value) {
    MessagePlugin.warning('请先选择一个模板')
    return
  }
  
  isGenerating.value = true
  
  try {
    // 构建描述文本
    const prompt = `创建一张汉服主题的海报，标题是"${currentText.title}"，副标题是"${currentText.subtitle}"。风格：${selectedTemplate.value.description}。要求海报设计精美、传统与现代相结合，体现汉服文化之美。`
    
    const result = await aiService.generate({
      userId: userStore.user?.id || 'anonymous',
      prompt: prompt,
      style: 'poster',
      parameters: {
        type: 'poster',
        template: selectedTemplate.value.category,
        size: '1024x1024',
        style: 'professional'
      }
    })
    
    if (result.success) {
      // 更新模板预览图
      if (selectedTemplate.value) {
        selectedTemplate.value.preview = result.data.resultUrl
      }
      
      // 添加到我的作品
      const newPoster: Poster = {
        id: Date.now().toString(),
        name: `AI生成 - ${currentText.title}`,
        thumbnail: result.data.resultUrl,
        template: selectedTemplate.value.id,
        createdAt: new Date().toISOString()
      }
      
      myPosters.value.unshift(newPoster)
      
      MessagePlugin.success('AI海报生成成功！')
    } else {
      throw new Error(result.message || 'AI生成失败')
    }
  } catch (error) {
    console.error('AI生成海报失败:', error)
    MessagePlugin.error('AI生成失败，请重试')
  } finally {
    isGenerating.value = false
  }
}

const downloadPoster = () => {
  if (!selectedTemplate.value) {
    MessagePlugin.warning('请先选择模板')
    return
  }
  
  // 创建新的海报记录
  const newPoster: Poster = {
    id: Date.now().toString(),
    name: `${selectedTemplate.value.name}_${Date.now()}`,
    thumbnail: selectedTemplate.value.preview,
    template: selectedTemplate.value.id,
    createdAt: new Date().toISOString()
  }
  
  myPosters.value.unshift(newPoster)
  MessagePlugin.success('海报已保存到我的作品')
}

const editPoster = (poster: Poster) => {
  const template = templates.find(t => t.id === poster.template)
  if (template) {
    selectTemplate(template)
  }
}

const deletePoster = (posterId: string) => {
  const index = myPosters.value.findIndex(p => p.id === posterId)
  if (index > -1) {
    myPosters.value.splice(index, 1)
    MessagePlugin.success('作品已删除')
  }
}

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.poster-container {
  padding: 40px;
  max-width: 1600px;
  margin: 0 auto;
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
}

.page-subtitle {
  font-size: 18px;
  color: var(--hanfu-text-secondary);
}

.poster-content {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 40px;
  margin-bottom: 60px;
}

.section-card {
  background: white;
  border-radius: 20px;
  padding: 32px;
  border: 2px solid var(--hanfu-border-light);
  box-shadow: 0 8px 32px rgba(139, 69, 19, 0.1);
}

.section-title {
  font-size: 24px;
  color: var(--hanfu-text-primary);
  margin-bottom: 32px;
  font-weight: 600;
}

.template-categories {
  margin-bottom: 24px;
}

.template-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  max-height: 600px;
  overflow-y: auto;
}

.template-item {
  border: 2px solid var(--hanfu-border-light);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.template-item.selected {
  border-color: var(--hanfu-primary);
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.2);
}

.template-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.15);
}

.template-preview {
  position: relative;
  height: 120px;
  overflow: hidden;
}

.template-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.template-overlay {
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
  color: white;
}

.template-item:hover .template-overlay {
  opacity: 1;
}

.preview-icon {
  width: 24px;
  height: 24px;
}

.template-info {
  padding: 16px;
}

.template-info h4 {
  font-size: 16px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.template-info p {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
  margin-bottom: 12px;
}

.template-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.empty-editor {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  color: var(--hanfu-text-secondary);
}

.empty-icon {
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.poster-editor {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.preview-area {
  position: relative;
}

.poster-canvas {
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.poster-canvas img {
  width: 100%;
  height: auto;
  display: block;
}

.text-layer {
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.text-layer:hover {
  outline: 2px dashed var(--hanfu-primary);
}

.preview-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 16px;
}

.editor-tools {
  background: var(--hanfu-bg-secondary);
  border-radius: 12px;
  padding: 20px;
}

.tool-panel {
  padding: 16px 0;
}

.tool-group {
  margin-bottom: 20px;
}

.tool-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.color-picker {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.color-option {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.color-option.selected {
  border-color: var(--hanfu-primary);
  transform: scale(1.1);
}

.background-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.bg-option {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.bg-option.selected {
  border-color: var(--hanfu-primary);
}

.bg-option img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.my-works {
  margin-top: 60px;
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.work-item {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid var(--hanfu-border-light);
  transition: all 0.3s ease;
}

.work-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(139, 69, 19, 0.15);
}

.work-preview {
  position: relative;
  height: 150px;
  overflow: hidden;
}

.work-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.work-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.work-item:hover .work-overlay {
  opacity: 1;
}

.work-info {
  padding: 16px;
}

.work-info h5 {
  font-size: 14px;
  color: var(--hanfu-text-primary);
  margin-bottom: 4px;
}

.work-info p {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
}

@media (max-width: 768px) {
  .poster-content {
    grid-template-columns: 1fr;
  }
  
  .template-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .works-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>