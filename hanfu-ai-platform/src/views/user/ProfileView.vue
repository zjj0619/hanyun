<template>
  <MainLayout>
    <div class="profile-container">
      <!-- 用户信息头部 -->
      <div class="profile-header">
        <div class="header-background">
          <img 
            :src="userProfile.coverImage" 
            alt="封面图片"
            class="cover-image"
          />
          <div class="cover-overlay"></div>
        </div>
        
        <div class="profile-info">
          <div class="avatar-section">
            <HanfuAvatar 
              :src="userProfile.avatar" 
              :name="userProfile.name"
              size="xlarge"
              :badge="userProfile.status"
            />
            <t-button 
              v-if="isOwnProfile"
              variant="outline" 
              size="small"
              class="edit-avatar-btn"
              @click="editAvatar"
            >
              <Camera />
            </t-button>
          </div>
          
          <div class="user-details">
            <h1 class="user-name">{{ userProfile.name }}</h1>
            <p class="user-title">{{ userProfile.title }}</p>
            <p class="user-bio">{{ userProfile.bio }}</p>
            
            <div class="user-stats">
              <div class="stat-item">
                <span class="stat-number">{{ userProfile.stats.works }}</span>
                <span class="stat-label">作品</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{{ userProfile.stats.followers }}</span>
                <span class="stat-label">粉丝</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{{ userProfile.stats.following }}</span>
                <span class="stat-label">关注</span>
              </div>
              <div class="stat-item">
                <span class="stat-number">{{ userProfile.stats.likes }}</span>
                <span class="stat-label">获赞</span>
              </div>
            </div>
            
            <div class="user-actions">
              <t-button 
                v-if="isOwnProfile"
                theme="primary"
                @click="editProfile"
              >
                <Edit />
                编辑资料
              </t-button>
              <template v-else>
                <t-button 
                  :theme="isFollowing ? 'default' : 'primary'"
                  @click="toggleFollow"
                >
                  <UserPlus v-if="!isFollowing" />
                  <UserCheck v-else />
                  {{ isFollowing ? '已关注' : '关注' }}
                </t-button>
                <t-button variant="outline" @click="sendMessage">
                  <MessageCircle />
                  私信
                </t-button>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- 内容标签页 -->
      <div class="profile-content">
        <t-tabs v-model="activeTab" placement="top" class="profile-tabs">
          <t-tab-panel value="works" label="作品">
            <div class="works-section">
              <div class="works-filter">
                <t-radio-group v-model="worksFilter" variant="default-filled">
                  <t-radio value="all">全部作品</t-radio>
                  <t-radio value="tryon">试穿效果</t-radio>
                  <t-radio value="design">设计作品</t-radio>
                  <t-radio value="poster">海报作品</t-radio>
                </t-radio-group>
              </div>
              
              <div class="works-grid">
                <div 
                  v-for="work in filteredWorks" 
                  :key="work.id"
                  class="work-item"
                  @click="viewWork(work)"
                >
                  <div class="work-image">
                    <img :src="work.image" :alt="work.title" />
                    <div class="work-overlay">
                      <div class="work-stats">
                        <span><Heart /> {{ work.likes }}</span>
                        <span><Eye /> {{ work.views }}</span>
                        <span><MessageCircle /> {{ work.comments }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="work-info">
                    <h4 class="work-title">{{ work.title }}</h4>
                    <p class="work-date">{{ formatDate(work.createdAt) }}</p>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="collections" label="收藏">
            <div class="collections-section">
              <div class="collections-grid">
                <div 
                  v-for="collection in collections" 
                  :key="collection.id"
                  class="collection-item"
                  @click="viewCollection(collection)"
                >
                  <div class="collection-preview">
                    <img 
                      v-for="(image, index) in collection.previewImages.slice(0, 4)" 
                      :key="index"
                      :src="image" 
                      :alt="`预览${index + 1}`"
                      class="preview-image"
                    />
                  </div>
                  <div class="collection-info">
                    <h4 class="collection-title">{{ collection.title }}</h4>
                    <p class="collection-count">{{ collection.count }}个作品</p>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="achievements" label="成就">
            <div class="achievements-section">
              <div class="achievements-grid">
                <div 
                  v-for="achievement in achievements" 
                  :key="achievement.id"
                  class="achievement-item"
                  :class="{ unlocked: achievement.unlocked }"
                >
                  <div class="achievement-icon">
                    <component :is="achievement.icon" />
                  </div>
                  <div class="achievement-info">
                    <h4 class="achievement-title">{{ achievement.title }}</h4>
                    <p class="achievement-description">{{ achievement.description }}</p>
                    <div v-if="achievement.progress" class="achievement-progress">
                      <HanfuProgress 
                        :value="achievement.progress.current"
                        :max="achievement.progress.total"
                        :show-label="false"
                        size="small"
                      />
                      <span class="progress-text">
                        {{ achievement.progress.current }}/{{ achievement.progress.total }}
                      </span>
                    </div>
                  </div>
                  <div v-if="achievement.unlocked" class="achievement-badge">
                    <Check />
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="activity" label="动态">
            <div class="activity-section">
              <div class="activity-timeline">
                <div 
                  v-for="activity in activities" 
                  :key="activity.id"
                  class="activity-item"
                >
                  <div class="activity-icon">
                    <component :is="activity.icon" />
                  </div>
                  <div class="activity-content">
                    <p class="activity-text">{{ activity.text }}</p>
                    <span class="activity-time">{{ formatTime(activity.time) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>
        </t-tabs>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import { 
  Camera, Edit, UserPlus, UserCheck, MessageCircle, Heart, Eye, 
  Check, Trophy, Star, Award, Target, Zap
} from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { HanfuAvatar, HanfuProgress } from '@/components/ui'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const authStore = useAuthStore()

const activeTab = ref('works')
const worksFilter = ref('all')
const isFollowing = ref(false)

// 判断是否为当前用户的个人资料
const isOwnProfile = computed(() => {
  return route.params.id === authStore.user?.id || !route.params.id
})

// 用户资料数据
const userProfile = ref({
  id: 'user-123',
  name: '汉服小仙女',
  title: '汉服文化传承者',
  bio: '热爱传统文化，致力于汉服推广和文化传承。每一件汉服都承载着历史的厚重，让我们一起感受千年之美。',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face',
  coverImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1200&h=400&fit=crop',
  status: 'online' as const,
  stats: {
    works: 156,
    followers: 2340,
    following: 567,
    likes: 12450
  }
})

// 作品数据
const works = ref([
  {
    id: '1',
    title: '唐代仕女风试穿',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=400&fit=crop',
    type: 'tryon',
    likes: 234,
    views: 1567,
    comments: 45,
    createdAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    title: '宋代文人雅士设计',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=400&fit=crop',
    type: 'design',
    likes: 189,
    views: 987,
    comments: 23,
    createdAt: '2024-01-14T15:20:00Z'
  },
  {
    id: '3',
    title: '春日汉服海报',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=400&fit=crop',
    type: 'poster',
    likes: 345,
    views: 2134,
    comments: 67,
    createdAt: '2024-01-13T09:15:00Z'
  }
])

// 收藏数据
const collections = ref([
  {
    id: '1',
    title: '唐代汉服精选',
    count: 24,
    previewImages: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=150&h=150&fit=crop',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150&h=150&fit=crop',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=150&h=150&fit=crop'
    ]
  },
  {
    id: '2',
    title: '宋代文化风格',
    count: 18,
    previewImages: [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=150&h=150&fit=crop',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=150&h=150&fit=crop',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop'
    ]
  }
])

// 成就数据
const achievements = ref([
  {
    id: '1',
    title: '汉服新手',
    description: '完成第一次AI试穿',
    icon: Star,
    unlocked: true
  },
  {
    id: '2',
    title: '文化传承者',
    description: '分享10个汉服作品',
    icon: Trophy,
    unlocked: true,
    progress: { current: 10, total: 10 }
  },
  {
    id: '3',
    title: '设计大师',
    description: '创作50个原创设计',
    icon: Award,
    unlocked: false,
    progress: { current: 23, total: 50 }
  },
  {
    id: '4',
    title: '社区达人',
    description: '获得1000个赞',
    icon: Target,
    unlocked: false,
    progress: { current: 456, total: 1000 }
  }
])

// 动态数据
const activities = ref([
  {
    id: '1',
    text: '发布了新作品《唐代仕女风试穿》',
    icon: Camera,
    time: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    text: '获得了"文化传承者"成就',
    icon: Trophy,
    time: '2024-01-14T15:20:00Z'
  },
  {
    id: '3',
    text: '收藏了作品《宋代文人画风》',
    icon: Heart,
    time: '2024-01-13T09:15:00Z'
  }
])

const filteredWorks = computed(() => {
  if (worksFilter.value === 'all') {
    return works.value
  }
  return works.value.filter(work => work.type === worksFilter.value)
})

const editAvatar = () => {
  MessagePlugin.info('头像编辑功能开发中')
}

const editProfile = () => {
  MessagePlugin.info('资料编辑功能开发中')
}

const toggleFollow = () => {
  isFollowing.value = !isFollowing.value
  MessagePlugin.success(isFollowing.value ? '关注成功' : '取消关注')
}

const sendMessage = () => {
  MessagePlugin.info('私信功能开发中')
}

const viewWork = (work: any) => {
  MessagePlugin.info(`查看作品：${work.title}`)
}

const viewCollection = (collection: any) => {
  MessagePlugin.info(`查看收藏：${collection.title}`)
}

const formatDate = (timestamp: string): string => {
  return new Date(timestamp).toLocaleDateString('zh-CN')
}

const formatTime = (timestamp: string): string => {
  const now = new Date()
  const time = new Date(timestamp)
  const diff = now.getTime() - time.getTime()
  
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  
  return time.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.profile-container {
  min-height: 100vh;
  background: var(--hanfu-bg-primary);
}

/* 用户信息头部 */
.profile-header {
  position: relative;
  background: white;
  margin-bottom: 32px;
}

.header-background {
  position: relative;
  height: 300px;
  overflow: hidden;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.3) 100%);
}

.profile-info {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px 40px;
  display: flex;
  gap: 32px;
  align-items: flex-end;
}

.avatar-section {
  position: relative;
  margin-top: -60px;
}

.edit-avatar-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  padding: 0;
  min-width: 32px;
  background: white;
}

.user-details {
  flex: 1;
  padding-top: 20px;
}

.user-name {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 32px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.user-title {
  font-size: 18px;
  color: var(--hanfu-primary);
  margin-bottom: 12px;
}

.user-bio {
  font-size: 16px;
  color: var(--hanfu-text-secondary);
  line-height: 1.6;
  margin-bottom: 24px;
  max-width: 600px;
}

.user-stats {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: var(--hanfu-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.user-actions {
  display: flex;
  gap: 16px;
}

/* 内容标签页 */
.profile-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
}

.profile-tabs {
  background: white;
  border-radius: 16px;
  border: 2px solid var(--hanfu-border-light);
  overflow: hidden;
}

/* 作品部分 */
.works-section {
  padding: 32px;
}

.works-filter {
  margin-bottom: 32px;
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 24px;
}

.work-item {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid var(--hanfu-border-light);
  cursor: pointer;
  transition: all 0.3s ease;
}

.work-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(139, 69, 19, 0.15);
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

.work-item:hover .work-image img {
  transform: scale(1.05);
}

.work-overlay {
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
}

.work-item:hover .work-overlay {
  opacity: 1;
}

.work-stats {
  display: flex;
  gap: 16px;
  color: white;
  font-size: 14px;
}

.work-stats span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.work-info {
  padding: 16px;
}

.work-title {
  font-size: 16px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.work-date {
  font-size: 14px;
  color: var(--hanfu-text-tertiary);
}

/* 收藏部分 */
.collections-section {
  padding: 32px;
}

.collections-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.collection-item {
  background: white;
  border-radius: 16px;
  padding: 20px;
  border: 2px solid var(--hanfu-border-light);
  cursor: pointer;
  transition: all 0.3s ease;
}

.collection-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.15);
}

.collection-preview {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 16px;
  aspect-ratio: 1;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.collection-title {
  font-size: 18px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.collection-count {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

/* 成就部分 */
.achievements-section {
  padding: 32px;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.achievement-item {
  display: flex;
  gap: 16px;
  padding: 24px;
  background: white;
  border-radius: 16px;
  border: 2px solid var(--hanfu-border-light);
  transition: all 0.3s ease;
  opacity: 0.6;
}

.achievement-item.unlocked {
  opacity: 1;
  border-color: var(--hanfu-primary);
}

.achievement-icon {
  width: 48px;
  height: 48px;
  background: var(--hanfu-bg-secondary);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--hanfu-primary);
  flex-shrink: 0;
}

.achievement-item.unlocked .achievement-icon {
  background: var(--hanfu-primary);
  color: white;
}

.achievement-info {
  flex: 1;
}

.achievement-title {
  font-size: 18px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.achievement-description {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
  margin-bottom: 12px;
}

.achievement-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-text {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
  white-space: nowrap;
}

.achievement-badge {
  width: 24px;
  height: 24px;
  background: var(--hanfu-success);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

/* 动态部分 */
.activity-section {
  padding: 32px;
}

.activity-timeline {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.activity-item {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  border: 2px solid var(--hanfu-border-light);
}

.activity-icon {
  width: 40px;
  height: 40px;
  background: var(--hanfu-bg-secondary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--hanfu-primary);
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: 16px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.activity-time {
  font-size: 14px;
  color: var(--hanfu-text-tertiary);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 0 20px 40px;
  }
  
  .avatar-section {
    margin-top: -80px;
  }
  
  .user-stats {
    justify-content: center;
  }
  
  .user-actions {
    justify-content: center;
  }
  
  .profile-content {
    padding: 0 20px;
  }
  
  .works-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .collections-grid {
    grid-template-columns: 1fr;
  }
  
  .achievements-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .works-grid {
    grid-template-columns: 1fr;
  }
  
  .user-stats {
    gap: 16px;
  }
  
  .user-actions {
    flex-direction: column;
    width: 100%;
  }
}
</style>