<template>
  <MainLayout>
    <div class="home-container">
      <!-- 英雄区域 -->
      <section class="hero-section">
        <div class="hero-content">
          <div class="hero-text">
            <h1 class="hero-title">
              <span class="title-main">汉服AI平台</span>
              <span class="title-sub">传承千年之美，融合现代科技</span>
            </h1>
            <p class="hero-description">
              体验AI驱动的汉服试穿、设计与文化传承，让传统服饰在数字时代焕发新的生命力
            </p>
            <div class="hero-actions">
              <HanfuButton 
                variant="primary" 
                size="large"
                @click="startExperience"
              >
                <template #icon>
                  <Sparkles />
                </template>
                开始体验
              </HanfuButton>
              <HanfuButton 
                variant="outline" 
                size="large"
                @click="learnMore"
              >
                <template #icon>
                  <BookOpen />
                </template>
                了解更多
              </HanfuButton>
            </div>
          </div>
          
          <div class="hero-visual">
            <div class="visual-container">
              <img 
                src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=800&fit=crop" 
                alt="汉服展示"
                class="hero-image"
              />
              <div class="visual-decoration">
                <div class="decoration-circle circle-1"></div>
                <div class="decoration-circle circle-2"></div>
                <div class="decoration-circle circle-3"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 功能特色 -->
      <section class="features-section">
        <div class="section-header">
          <h2 class="section-title">核心功能</h2>
          <p class="section-subtitle">AI技术赋能传统文化，打造全新汉服体验</p>
        </div>
        
        <div class="features-grid">
          <HanfuCard
            v-for="feature in features"
            :key="feature.id"
            :title="feature.title"
            :description="feature.description"
            :image="feature.image"
            variant="elegant"
            class="feature-card"
            @click="navigateToFeature(feature.path)"
          >
            <template #actions>
              <HanfuButton variant="text" size="small">
                <template #icon>
                  <component :is="feature.icon" />
                </template>
                立即体验
              </HanfuButton>
            </template>
          </HanfuCard>
        </div>
      </section>

      <!-- 数据统计 */
      <section class="stats-section">
        <div class="stats-container">
          <div class="stats-grid">
            <div v-for="stat in stats" :key="stat.label" class="stat-item">
              <div class="stat-number">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- 用户作品展示 -->
      <section class="showcase-section">
        <div class="section-header">
          <h2 class="section-title">精彩作品</h2>
          <p class="section-subtitle">用户创作的优秀汉服作品展示</p>
        </div>
        
        <div class="showcase-grid">
          <div 
            v-for="work in showcaseWorks" 
            :key="work.id"
            class="showcase-item"
            @click="viewWork(work)"
          >
            <div class="work-image">
              <img :src="work.image" :alt="work.title" />
              <div class="work-overlay">
                <div class="work-info">
                  <h4>{{ work.title }}</h4>
                  <p>{{ work.author }}</p>
                </div>
                <div class="work-stats">
                  <span><Heart /> {{ work.likes }}</span>
                  <span><Eye /> {{ work.views }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="showcase-actions">
          <HanfuButton variant="outline" @click="viewAllWorks">
            查看更多作品
          </HanfuButton>
        </div>
      </section>

      <!-- 文化传承 -->
      <section class="culture-section">
        <div class="culture-content">
          <div class="culture-text">
            <h2 class="culture-title">传承汉服文化</h2>
            <p class="culture-description">
              汉服承载着中华民族深厚的文化底蕴，每一件汉服都诉说着历史的故事。
              我们致力于通过现代科技手段，让更多人了解、体验和传承这一珍贵的文化遗产。
            </p>
            <div class="culture-features">
              <div class="culture-feature">
                <BookOpen class="feature-icon" />
                <div>
                  <h4>历史传承</h4>
                  <p>深入了解各朝代汉服的历史背景和文化内涵</p>
                </div>
              </div>
              <div class="culture-feature">
                <Palette class="feature-icon" />
                <div>
                  <h4>工艺传承</h4>
                  <p>学习传统汉服的制作工艺和设计理念</p>
                </div>
              </div>
              <div class="culture-feature">
                <Users class="feature-icon" />
                <div>
                  <h4>社区传承</h4>
                  <p>与汉服爱好者交流分享，共同传承文化</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="culture-visual">
            <img 
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&h=600&fit=crop" 
              alt="汉服文化"
              class="culture-image"
            />
          </div>
        </div>
      </section>

      <!-- 开始使用 -->
      <section class="cta-section">
        <div class="cta-content">
          <h2 class="cta-title">开启您的汉服之旅</h2>
          <p class="cta-description">
            立即注册，体验AI汉服试穿、设计和文化学习的全新方式
          </p>
          <div class="cta-actions">
            <HanfuButton 
              variant="primary" 
              size="large"
              @click="register"
            >
              立即注册
            </HanfuButton>
            <HanfuButton 
              variant="text" 
              size="large"
              @click="login"
            >
              已有账号？立即登录
            </HanfuButton>
          </div>
        </div>
      </section>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import { 
  Sparkles, BookOpen, Camera, Users, Palette, Image, 
  Heart, Eye, Trophy
} from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { HanfuCard, HanfuButton } from '@/components/ui'

const router = useRouter()

// 功能特色数据
const features = ref([
  {
    id: 1,
    title: 'AI试衣间',
    description: '上传照片，AI智能试穿各种汉服款式，实时预览效果',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop',
    icon: Camera,
    path: '/tryon'
  },
  {
    id: 2,
    title: 'AI焕活馆',
    description: '将现代照片转换为古风画像，体验穿越时空的魅力',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=200&fit=crop',
    icon: Sparkles,
    path: '/revive'
  },
  {
    id: 3,
    title: '汉服社区',
    description: '与汉服爱好者交流分享，展示作品，参与文化讨论',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=200&fit=crop',
    icon: Users,
    path: '/community'
  },
  {
    id: 4,
    title: 'AI汉服设计',
    description: '基于AI技术设计个性化汉服，创造独特的传统美学',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop',
    icon: Palette,
    path: '/ai/design'
  },
  {
    id: 5,
    title: 'AI海报坊',
    description: '制作精美的汉服主题海报，记录美好时光',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=200&fit=crop',
    icon: Image,
    path: '/ai/poster'
  },
  {
    id: 6,
    title: '成就系统',
    description: '完成任务获得成就，解锁更多汉服款式和功能',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=200&fit=crop',
    icon: Trophy,
    path: '/achievements'
  }
])

// 统计数据
const stats = ref([
  { label: '注册用户', value: '10万+' },
  { label: '汉服款式', value: '500+' },
  { label: '用户作品', value: '50万+' },
  { label: '文化传承', value: '千年' }
])

// 作品展示
const showcaseWorks = ref([
  {
    id: 1,
    title: '唐代仕女风',
    author: '汉服小仙女',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=250&h=350&fit=crop',
    likes: 1234,
    views: 5678
  },
  {
    id: 2,
    title: '宋代文人雅士',
    author: '古风摄影师',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=250&h=350&fit=crop',
    likes: 987,
    views: 3456
  },
  {
    id: 3,
    title: '明代华贵风范',
    author: '传统文化爱好者',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=250&h=350&fit=crop',
    likes: 2345,
    views: 7890
  },
  {
    id: 4,
    title: '清代优雅气质',
    author: '汉服设计师',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=250&h=350&fit=crop',
    likes: 1567,
    views: 4321
  }
])

const startExperience = () => {
  router.push('/tryon')
}

const learnMore = () => {
  router.push('/ai/history')
}

const navigateToFeature = (path: string) => {
  router.push(path)
}

const viewWork = (work: any) => {
  MessagePlugin.info(`查看作品：${work.title}`)
}

const viewAllWorks = () => {
  router.push('/community?tab=gallery')
}

const register = () => {
  router.push('/auth/register')
}

const login = () => {
  router.push('/auth/login')
}
</script>

<style scoped>
.home-container {
  min-height: 100vh;
}

/* 英雄区域 */
.hero-section {
  padding: 120px 40px 80px;
  background: linear-gradient(135deg, var(--hanfu-bg-primary) 0%, var(--hanfu-bg-secondary) 100%);
  position: relative;
  overflow: hidden;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="%23daa520" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="%238b4513" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>');
  opacity: 0.3;
}

.hero-content {
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80px;
  align-items: center;
  position: relative;
  z-index: 1;
}

.hero-text {
  max-width: 600px;
}

.hero-title {
  margin-bottom: 32px;
}

.title-main {
  display: block;
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 64px;
  font-weight: bold;
  color: var(--hanfu-primary);
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(139, 69, 19, 0.1);
}

.title-sub {
  display: block;
  font-size: 24px;
  color: var(--hanfu-text-secondary);
  font-weight: 300;
}

.hero-description {
  font-size: 18px;
  line-height: 1.8;
  color: var(--hanfu-text-secondary);
  margin-bottom: 48px;
}

.hero-actions {
  display: flex;
  gap: 24px;
}

.hero-visual {
  display: flex;
  justify-content: center;
  align-items: center;
}

.visual-container {
  position: relative;
  width: 400px;
  height: 500px;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 24px;
  box-shadow: 0 20px 40px rgba(139, 69, 19, 0.2);
  position: relative;
  z-index: 2;
}

.visual-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.6;
}

.circle-1 {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, var(--hanfu-accent), transparent);
  top: -20px;
  right: -20px;
  animation: float 6s ease-in-out infinite;
}

.circle-2 {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, var(--hanfu-secondary), transparent);
  bottom: 50px;
  left: -40px;
  animation: float 8s ease-in-out infinite reverse;
}

.circle-3 {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, var(--hanfu-primary), transparent);
  top: 100px;
  left: -30px;
  animation: float 10s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

/* 功能特色 */
.features-section {
  padding: 120px 40px;
  background: white;
}

.section-header {
  text-align: center;
  margin-bottom: 80px;
}

.section-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 48px;
  color: var(--hanfu-text-primary);
  margin-bottom: 16px;
}

.section-subtitle {
  font-size: 18px;
  color: var(--hanfu-text-secondary);
  max-width: 600px;
  margin: 0 auto;
}

.features-grid {
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
}

.feature-card {
  cursor: pointer;
}

/* 数据统计 */
.stats-section {
  padding: 80px 40px;
  background: var(--hanfu-primary);
  color: white;
}

.stats-container {
  max-width: 1400px;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 48px;
  font-weight: bold;
  margin-bottom: 8px;
  color: var(--hanfu-accent);
}

.stat-label {
  font-size: 16px;
  opacity: 0.9;
}

/* 作品展示 */
.showcase-section {
  padding: 120px 40px;
  background: var(--hanfu-bg-secondary);
}

.showcase-grid {
  max-width: 1400px;
  margin: 0 auto 60px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.showcase-item {
  cursor: pointer;
  border-radius: 16px;
  overflow: hidden;
  transition: transform 0.3s ease;
}

.showcase-item:hover {
  transform: translateY(-8px);
}

.work-image {
  position: relative;
  aspect-ratio: 3/4;
  overflow: hidden;
}

.work-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.showcase-item:hover .work-image img {
  transform: scale(1.1);
}

.work-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  color: white;
  padding: 24px 16px 16px;
  transform: translateY(100%);
  transition: transform 0.3s ease;
}

.showcase-item:hover .work-overlay {
  transform: translateY(0);
}

.work-info h4 {
  font-size: 16px;
  margin-bottom: 4px;
}

.work-info p {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 12px;
}

.work-stats {
  display: flex;
  gap: 16px;
  font-size: 12px;
}

.work-stats span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.showcase-actions {
  text-align: center;
}

/* 文化传承 */
.culture-section {
  padding: 120px 40px;
  background: white;
}

.culture-content {
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 80px;
  align-items: center;
}

.culture-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 42px;
  color: var(--hanfu-text-primary);
  margin-bottom: 24px;
}

.culture-description {
  font-size: 18px;
  line-height: 1.8;
  color: var(--hanfu-text-secondary);
  margin-bottom: 40px;
}

.culture-features {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.culture-feature {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.feature-icon {
  width: 24px;
  height: 24px;
  color: var(--hanfu-primary);
  flex-shrink: 0;
  margin-top: 4px;
}

.culture-feature h4 {
  font-size: 18px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.culture-feature p {
  color: var(--hanfu-text-secondary);
  line-height: 1.6;
}

.culture-image {
  width: 100%;
  height: 600px;
  object-fit: cover;
  border-radius: 24px;
  box-shadow: 0 20px 40px rgba(139, 69, 19, 0.15);
}

/* 开始使用 */
.cta-section {
  padding: 120px 40px;
  background: linear-gradient(135deg, var(--hanfu-primary) 0%, var(--hanfu-secondary) 100%);
  color: white;
  text-align: center;
}

.cta-content {
  max-width: 800px;
  margin: 0 auto;
}

.cta-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 48px;
  margin-bottom: 24px;
}

.cta-description {
  font-size: 20px;
  line-height: 1.6;
  margin-bottom: 48px;
  opacity: 0.9;
}

.cta-actions {
  display: flex;
  gap: 24px;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .showcase-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .hero-content {
    grid-template-columns: 1fr;
    gap: 40px;
    text-align: center;
  }
  
  .title-main {
    font-size: 48px;
  }
  
  .title-sub {
    font-size: 20px;
  }
  
  .hero-actions {
    justify-content: center;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .showcase-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .culture-content {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  
  .cta-actions {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 480px) {
  .hero-section,
  .features-section,
  .showcase-section,
  .culture-section,
  .cta-section {
    padding-left: 20px;
    padding-right: 20px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .showcase-grid {
    grid-template-columns: 1fr;
  }
}
</style>