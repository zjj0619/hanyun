<template>
  <MainLayout>
    <div class="history-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">AI历史顾问</h1>
        <p class="page-subtitle">智能解答汉服历史文化问题，深度了解传统服饰</p>
      </div>

      <!-- 对话区域 -->
      <div class="chat-container">
        <div class="chat-content">
          <!-- 消息列表 -->
          <div class="messages-area" ref="messagesArea">
            <div class="welcome-message">
              <div class="avatar-container">
                <div class="ai-avatar">
                  <BookOpen />
                </div>
              </div>
              <div class="message-content">
                <h3>欢迎咨询AI历史顾问</h3>
                <p>我是您的汉服文化专家，可以为您解答关于汉服历史、制式、文化内涵等各种问题。</p>
                <div class="quick-questions">
                  <h4>常见问题：</h4>
                  <div class="question-tags">
                    <t-tag 
                      v-for="question in quickQuestions" 
                      :key="question"
                      theme="primary"
                      variant="outline"
                      class="question-tag"
                      @click="askQuestion(question)"
                    >
                      {{ question }}
                    </t-tag>
                  </div>
                </div>
              </div>
            </div>

            <!-- 对话消息 -->
            <div 
              v-for="message in messages" 
              :key="message.id"
              class="message-item"
              :class="{ 'user-message': message.type === 'user', 'ai-message': message.type === 'ai' }"
            >
              <div class="avatar-container">
                <div v-if="message.type === 'user'" class="user-avatar">
                  <User />
                </div>
                <div v-else class="ai-avatar">
                  <BookOpen />
                </div>
              </div>
              
              <div class="message-content">
                <div class="message-text" v-html="formatMessage(message.content)"></div>
                <div class="message-time">{{ formatTime(message.timestamp) }}</div>
                
                <!-- AI消息的操作按钮 -->
                <div v-if="message.type === 'ai'" class="message-actions">
                  <t-button size="small" variant="text" @click="copyMessage(message.content)">
                    <template #icon>
                      <Copy />
                    </template>
                    复制
                  </t-button>
                  <t-button size="small" variant="text" @click="likeMessage(message.id)">
                    <template #icon>
                      <ThumbsUp />
                    </template>
                    有用
                  </t-button>
                </div>
              </div>
            </div>

            <!-- 正在输入指示器 -->
            <div v-if="isTyping" class="typing-indicator">
              <div class="avatar-container">
                <div class="ai-avatar">
                  <BookOpen />
                </div>
              </div>
              <div class="typing-content">
                <div class="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <p>AI顾问正在思考...</p>
              </div>
            </div>
          </div>

          <!-- 输入区域 -->
          <div class="input-area">
            <div class="input-container">
              <t-textarea
                v-model="currentQuestion"
                placeholder="请输入您想了解的汉服历史文化问题..."
                :rows="3"
                :maxlength="500"
                class="question-input"
                @keydown.ctrl.enter="sendQuestion"
              />
              <div class="input-actions">
                <div class="input-tips">
                  <span class="char-count">{{ currentQuestion.length }}/500</span>
                  <span class="shortcut-tip">Ctrl + Enter 发送</span>
                </div>
                <t-button 
                  theme="primary" 
                  :disabled="!currentQuestion.trim() || isTyping"
                  :loading="isTyping"
                  @click="sendQuestion"
                >
                  <template #icon>
                    <Send />
                  </template>
                  发送
                </t-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 侧边栏 -->
        <div class="sidebar">
          <!-- 知识分类 -->
          <div class="sidebar-card">
            <h3 class="sidebar-title">知识分类</h3>
            <div class="category-list">
              <div 
                v-for="category in knowledgeCategories" 
                :key="category.id"
                class="category-item"
                @click="exploreCategory(category)"
              >
                <div class="category-icon">
                  <component :is="category.icon" />
                </div>
                <div class="category-info">
                  <h4>{{ category.name }}</h4>
                  <p>{{ category.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 历史时间轴 -->
          <div class="sidebar-card">
            <h3 class="sidebar-title">朝代时间轴</h3>
            <div class="timeline">
              <div 
                v-for="dynasty in dynastyTimeline" 
                :key="dynasty.id"
                class="timeline-item"
                @click="learnDynasty(dynasty)"
              >
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <h5>{{ dynasty.name }}</h5>
                  <p>{{ dynasty.period }}</p>
                  <span class="timeline-features">{{ dynasty.features.join('、') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick, onMounted } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { BookOpen, User, Copy, ThumbsUp, Send, Crown, Palette, Shirt, Scroll } from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { aiService } from '@/utils/cloudbase'
import { useUserStore } from '@/stores/user'

interface Message {
  id: string
  type: 'user' | 'ai'
  content: string
  timestamp: string
}

interface KnowledgeCategory {
  id: string
  name: string
  description: string
  icon: any
}

interface Dynasty {
  id: string
  name: string
  period: string
  features: string[]
}

const messagesArea = ref<HTMLElement>()
const currentQuestion = ref('')
const isTyping = ref(false)
const userStore = useUserStore()

const messages = ref<Message[]>([])

const quickQuestions = [
  '汉服的基本构成有哪些？',
  '唐代汉服有什么特点？',
  '如何区分襦裙和褙子？',
  '汉服的色彩有什么寓意？',
  '古代女子的发饰有哪些？',
  '汉服的礼仪规范是什么？'
]

const knowledgeCategories: KnowledgeCategory[] = [
  {
    id: 'structure',
    name: '服装结构',
    description: '汉服的基本构成和制式',
    icon: Shirt
  },
  {
    id: 'dynasty',
    name: '朝代风格',
    description: '各朝代汉服的特色',
    icon: Crown
  },
  {
    id: 'culture',
    name: '文化内涵',
    description: '汉服的文化意义和象征',
    icon: Scroll
  },
  {
    id: 'color',
    name: '色彩搭配',
    description: '传统色彩的运用和寓意',
    icon: Palette
  }
]

const dynastyTimeline: Dynasty[] = [
  {
    id: 'han',
    name: '汉代',
    period: '前206-220年',
    features: ['深衣', '曲裾', '直裾']
  },
  {
    id: 'tang',
    name: '唐代',
    period: '618-907年',
    features: ['齐胸襦裙', '半臂', '帔帛']
  },
  {
    id: 'song',
    name: '宋代',
    period: '960-1279年',
    features: ['褙子', '抹胸', '宋裤']
  },
  {
    id: 'ming',
    name: '明代',
    period: '1368-1644年',
    features: ['马面裙', '比甲', '云肩']
  },
  {
    id: 'qing',
    name: '清代',
    period: '1644-1912年',
    features: ['旗袍', '马褂', '坎肩']
  }
]

const askQuestion = (question: string) => {
  currentQuestion.value = question
  sendQuestion()
}

const sendQuestion = async () => {
  if (!currentQuestion.value.trim() || isTyping.value) return

  const userMessage: Message = {
    id: Date.now().toString(),
    type: 'user',
    content: currentQuestion.value.trim(),
    timestamp: new Date().toISOString()
  }

  messages.value.push(userMessage)
  const question = currentQuestion.value.trim()
  currentQuestion.value = ''
  
  isTyping.value = true
  await nextTick()
  scrollToBottom()

  try {
    // 调用真实的AI对话服务
    const chatMessages = messages.value.slice(-10).map(msg => ({
      role: msg.type === 'user' ? 'user' : 'assistant',
      content: msg.content.replace(/<[^>]*>/g, '') // 移除HTML标签
    }))
    
    const result = await aiService.chat({
      userId: userStore.user?.id || 'anonymous',
      messages: chatMessages,
      temperature: 0.7,
      max_tokens: 1000
    })
    
    if (result.success) {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: formatAIResponse(result.data.response),
        timestamp: new Date().toISOString()
      }
      
      messages.value.push(aiMessage)
    } else {
      throw new Error(result.message || 'AI回答失败')
    }
    
    await nextTick()
    scrollToBottom()
  } catch (error) {
    console.error('获取AI回答失败:', error)
    
    // 如果AI服务失败，使用备用的本地回答
    const aiResponse = generateAIResponse(question)
    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: aiResponse,
      timestamp: new Date().toISOString()
    }
    
    messages.value.push(aiMessage)
    await nextTick()
    scrollToBottom()
    
    MessagePlugin.warning('使用本地知识库回答，可能不够准确')
  } finally {
    isTyping.value = false
  }
}

// 格式AI回答为HTML
const formatAIResponse = (response: string): string => {
  // 将纯文本回答转换为简单的HTML格式
  return response
    .split('\n\n')
    .map(paragraph => {
      if (paragraph.trim()) {
        // 处理列表
        if (paragraph.includes('\n-') || paragraph.includes('\n•')) {
          const lines = paragraph.split('\n')
          const title = lines[0]
          const items = lines.slice(1).filter(line => line.trim().startsWith('-') || line.trim().startsWith('•'))
          const listItems = items.map(item => `<li>${item.replace(/^[-•]\s*/, '')}</li>`).join('')
          return `<p><strong>${title}</strong></p><ul>${listItems}</ul>`
        }
        // 处理段落
        return `<p>${paragraph.trim()}</p>`
      }
      return ''
    })
    .filter(Boolean)
    .join('')
}

const generateAIResponse = (question: string): string => {
  // 简单的关键词匹配生成回答
  const lowerQuestion = question.toLowerCase()
  
  if (lowerQuestion.includes('汉服') && lowerQuestion.includes('构成')) {
    return `
      <h4>汉服的基本构成</h4>
      <p>汉服主要由以下几个部分构成：</p>
      <ul>
        <li><strong>上衣（襦/衫）</strong>：覆盖上半身的服装</li>
        <li><strong>下裳（裙/裤）</strong>：覆盖下半身的服装</li>
        <li><strong>中衣</strong>：贴身穿着的内衣</li>
        <li><strong>外套</strong>：如褙子、比甲等外穿服装</li>
      </ul>
      <p>汉服遵循"交领右衽、宽袍大袖"的基本特征，体现了中华民族的审美理念。</p>
    `
  }
  
  if (lowerQuestion.includes('唐代') || lowerQuestion.includes('唐')) {
    return `
      <h4>唐代汉服特点</h4>
      <p>唐代汉服具有以下显著特点：</p>
      <ul>
        <li><strong>齐胸襦裙</strong>：裙腰提至胸部以上，展现女性优美身姿</li>
        <li><strong>色彩丰富</strong>：喜用鲜艳色彩，如红、黄、绿、蓝等</li>
        <li><strong>装饰华丽</strong>：大量使用金银线、珠宝等装饰</li>
        <li><strong>开放包容</strong>：吸收了胡服元素，如半臂、帔帛等</li>
      </ul>
      <p>唐代是汉服发展的黄金时期，体现了盛唐的繁荣与开放。</p>
    `
  }
  
  if (lowerQuestion.includes('襦裙') && lowerQuestion.includes('褙子')) {
    return `
      <h4>襦裙与褙子的区别</h4>
      <p><strong>襦裙：</strong></p>
      <ul>
        <li>由上襦（短衣）和下裙组成</li>
        <li>襦长度通常在腰部或胸部</li>
        <li>裙子从腰部或胸部开始</li>
        <li>多见于唐代，展现女性柔美</li>
      </ul>
      <p><strong>褙子：</strong></p>
      <ul>
        <li>是一种外套，穿在襦裙外面</li>
        <li>长度通常及膝或更长</li>
        <li>两侧开衩，便于活动</li>
        <li>多见于宋代，体现文雅气质</li>
      </ul>
    `
  }
  
  // 默认回答
  return `
    <p>感谢您的提问！关于"${question}"这个问题，我来为您详细解答：</p>
    <p>汉服文化博大精深，每个细节都蕴含着深厚的历史文化内涵。如果您想了解更多具体信息，建议您：</p>
    <ul>
      <li>查阅相关历史文献和考古资料</li>
      <li>参观博物馆的汉服文物展览</li>
      <li>关注专业的汉服文化研究机构</li>
      <li>与汉服爱好者和专家交流学习</li>
    </ul>
    <p>如果您还有其他问题，请随时向我咨询！</p>
  `
}

const exploreCategory = (category: KnowledgeCategory) => {
  const question = `请介绍一下汉服的${category.name}相关知识`
  askQuestion(question)
}

const learnDynasty = (dynasty: Dynasty) => {
  const question = `请详细介绍${dynasty.name}汉服的特点和代表款式`
  askQuestion(question)
}

const copyMessage = async (content: string) => {
  try {
    // 移除HTML标签
    const textContent = content.replace(/<[^>]*>/g, '')
    await navigator.clipboard.writeText(textContent)
    MessagePlugin.success('内容已复制到剪贴板')
  } catch (error) {
    MessagePlugin.error('复制失败')
  }
}

const likeMessage = (messageId: string) => {
  MessagePlugin.success('感谢您的反馈！')
}

const formatMessage = (content: string): string => {
  return content
}

const formatTime = (timestamp: string): string => {
  return new Date(timestamp).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesArea.value) {
      messagesArea.value.scrollTop = messagesArea.value.scrollHeight
    }
  })
}

onMounted(() => {
  scrollToBottom()
})
</script>

<style scoped>
.history-container {
  padding: 40px;
  max-width: 1400px;
  margin: 0 auto;
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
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

.chat-container {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 32px;
  flex: 1;
  min-height: 0;
}

.chat-content {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 20px;
  border: 2px solid var(--hanfu-border-light);
  overflow: hidden;
}

.messages-area {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
  scroll-behavior: smooth;
}

.welcome-message {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
  padding: 24px;
  background: var(--hanfu-bg-secondary);
  border-radius: 16px;
}

.message-item {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.user-message {
  flex-direction: row-reverse;
}

.user-message .message-content {
  background: var(--hanfu-primary);
  color: white;
  border-radius: 18px 18px 4px 18px;
}

.ai-message .message-content {
  background: var(--hanfu-bg-secondary);
  border-radius: 18px 18px 18px 4px;
}

.avatar-container {
  flex-shrink: 0;
}

.user-avatar, .ai-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.user-avatar {
  background: var(--hanfu-secondary);
}

.ai-avatar {
  background: var(--hanfu-primary);
}

.message-content {
  max-width: 70%;
  padding: 16px 20px;
}

.welcome-message .message-content {
  max-width: 100%;
  padding: 0;
  background: none;
}

.welcome-message h3 {
  font-size: 20px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.welcome-message p {
  color: var(--hanfu-text-secondary);
  margin-bottom: 20px;
}

.quick-questions h4 {
  font-size: 16px;
  color: var(--hanfu-text-primary);
  margin-bottom: 12px;
}

.question-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.question-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.question-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(139, 69, 19, 0.2);
}

.message-text {
  line-height: 1.6;
  word-wrap: break-word;
}

.message-text h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
}

.message-text ul {
  margin: 12px 0;
  padding-left: 20px;
}

.message-text li {
  margin-bottom: 8px;
}

.message-time {
  font-size: 12px;
  opacity: 0.7;
  margin-top: 8px;
}

.message-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.typing-indicator {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.typing-content {
  background: var(--hanfu-bg-secondary);
  padding: 16px 20px;
  border-radius: 18px 18px 18px 4px;
}

.typing-dots {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
}

.typing-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--hanfu-primary);
  animation: typing 1.4s infinite ease-in-out;
}

.typing-dots span:nth-child(1) { animation-delay: -0.32s; }
.typing-dots span:nth-child(2) { animation-delay: -0.16s; }

@keyframes typing {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.input-area {
  border-top: 1px solid var(--hanfu-border-light);
  padding: 24px 32px;
  background: var(--hanfu-bg-card);
}

.input-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.question-input {
  resize: none;
  border-radius: 12px;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.input-tips {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.sidebar-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
}

.sidebar-title {
  font-size: 18px;
  color: var(--hanfu-text-primary);
  margin-bottom: 20px;
  font-weight: 600;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.category-item:hover {
  background: var(--hanfu-bg-secondary);
  transform: translateX(4px);
}

.category-icon {
  width: 32px;
  height: 32px;
  background: var(--hanfu-primary);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.category-info h4 {
  font-size: 14px;
  color: var(--hanfu-text-primary);
  margin-bottom: 4px;
}

.category-info p {
  font-size: 12px;
  color: var(--hanfu-text-secondary);
}

.timeline {
  position: relative;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--hanfu-border-light);
}

.timeline-item {
  position: relative;
  padding-left: 32px;
  margin-bottom: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.timeline-item:hover {
  transform: translateX(4px);
}

.timeline-dot {
  position: absolute;
  left: 0;
  top: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--hanfu-primary);
  border: 3px solid white;
  box-shadow: 0 0 0 2px var(--hanfu-border-light);
}

.timeline-content h5 {
  font-size: 14px;
  color: var(--hanfu-text-primary);
  margin-bottom: 4px;
}

.timeline-content p {
  font-size: 12px;
  color: var(--hanfu-text-secondary);
  margin-bottom: 4px;
}

.timeline-features {
  font-size: 11px;
  color: var(--hanfu-text-tertiary);
}

@media (max-width: 768px) {
  .chat-container {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    order: -1;
  }
  
  .message-content {
    max-width: 85%;
  }
}
</style>