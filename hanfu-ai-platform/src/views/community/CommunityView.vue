<template>
  <MainLayout>
    <div class="community-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">汉服社区</h1>
        <p class="page-subtitle">与汉服爱好者交流分享，展示您的汉服作品</p>
      </div>

      <!-- 社区导航 -->
      <div class="community-nav">
        <t-tabs v-model="activeTab" placement="top" class="nav-tabs">
          <t-tab-panel value="timeline" label="动态">
            <div class="tab-content">
              <!-- 发布动态 -->
              <div class="post-composer">
                <div class="composer-header">
                  <div class="user-avatar">
                    <User />
                  </div>
                  <div class="composer-input">
                    <t-textarea
                      v-model="newPost.content"
                      placeholder="分享您的汉服心得、穿搭体验或文化感悟..."
                      :rows="3"
                      :maxlength="500"
                    />
                  </div>
                </div>
                
                <div class="composer-actions">
                  <div class="action-buttons">
                    <t-button variant="text" size="small" @click="addImage">
                      <template #icon>
                        <Image />
                      </template>
                      添加图片
                    </t-button>
                    <t-button variant="text" size="small" @click="addTopic">
                      <template #icon>
                        <Hash />
                      </template>
                      添加话题
                    </t-button>
                  </div>
                  
                  <t-button 
                    theme="primary" 
                    size="small"
                    :disabled="!newPost.content.trim()"
                    @click="publishPost"
                  >
                    发布动态
                  </t-button>
                </div>

                <!-- 图片预览 -->
                <div v-if="newPost.images.length > 0" class="image-preview">
                  <div 
                    v-for="(image, index) in newPost.images" 
                    :key="index"
                    class="preview-item"
                  >
                    <img :src="image" alt="预览图" />
                    <t-button 
                      size="small" 
                      variant="text" 
                      class="remove-btn"
                      @click="removeImage(index)"
                    >
                      <X />
                    </t-button>
                  </div>
                </div>
              </div>

              <!-- 动态列表 -->
              <div class="posts-list">
                <div 
                  v-for="post in posts" 
                  :key="post.id"
                  class="post-item"
                >
                  <div class="post-header">
                    <div class="author-info">
                      <div class="author-avatar">
                        <img :src="post.author.avatar" :alt="post.author.name" />
                      </div>
                      <div class="author-details">
                        <h4 class="author-name">{{ post.author.name }}</h4>
                        <p class="post-time">{{ formatTime(post.createdAt) }}</p>
                      </div>
                    </div>
                    
                    <t-dropdown>
                      <t-button variant="text" size="small">
                        <MoreHorizontal />
                      </t-button>
                      <t-dropdown-menu>
                        <t-dropdown-item @click="reportPost(post.id)">举报</t-dropdown-item>
                        <t-dropdown-item v-if="post.author.id === currentUser.id" @click="deletePost(post.id)">删除</t-dropdown-item>
                      </t-dropdown-menu>
                    </t-dropdown>
                  </div>

                  <div class="post-content">
                    <p class="post-text">{{ post.content }}</p>
                    
                    <!-- 话题标签 -->
                    <div v-if="post.topics.length > 0" class="post-topics">
                      <t-tag 
                        v-for="topic in post.topics" 
                        :key="topic"
                        size="small"
                        theme="primary"
                        variant="outline"
                        class="topic-tag"
                      >
                        #{{ topic }}
                      </t-tag>
                    </div>

                    <!-- 图片展示 -->
                    <div v-if="post.images.length > 0" class="post-images">
                      <div 
                        v-for="(image, index) in post.images" 
                        :key="index"
                        class="image-item"
                        @click="previewImage(post.images, index)"
                      >
                        <img :src="image" :alt="`图片${index + 1}`" />
                      </div>
                    </div>
                  </div>

                  <div class="post-actions">
                    <t-button 
                      variant="text" 
                      size="small"
                      :class="{ active: post.isLiked }"
                      @click="toggleLike(post)"
                    >
                      <template #icon>
                        <Heart :fill="post.isLiked ? 'currentColor' : 'none'" />
                      </template>
                      {{ post.likes }}
                    </t-button>
                    
                    <t-button variant="text" size="small" @click="showComments(post)">
                      <template #icon>
                        <MessageCircle />
                      </template>
                      {{ post.comments }}
                    </t-button>
                    
                    <t-button variant="text" size="small" @click="sharePost(post)">
                      <template #icon>
                        <Share2 />
                      </template>
                      分享
                    </t-button>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="gallery" label="作品展示">
            <div class="gallery-content">
              <div class="gallery-filters">
                <t-radio-group v-model="galleryFilter" variant="default-filled">
                  <t-radio value="all">全部作品</t-radio>
                  <t-radio value="tryon">试穿效果</t-radio>
                  <t-radio value="design">设计作品</t-radio>
                  <t-radio value="poster">海报作品</t-radio>
                </t-radio-group>
              </div>

              <div class="gallery-grid">
                <div 
                  v-for="work in filteredWorks" 
                  :key="work.id"
                  class="gallery-item"
                  @click="viewWork(work)"
                >
                  <div class="work-image">
                    <img :src="work.image" :alt="work.title" />
                    <div class="work-overlay">
                      <div class="work-stats">
                        <span><Heart /> {{ work.likes }}</span>
                        <span><Eye /> {{ work.views }}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div class="work-info">
                    <h4 class="work-title">{{ work.title }}</h4>
                    <div class="work-author">
                      <img :src="work.author.avatar" :alt="work.author.name" />
                      <span>{{ work.author.name }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="topics" label="热门话题">
            <div class="topics-content">
              <div class="trending-topics">
                <h3 class="section-title">热门话题</h3>
                <div class="topics-grid">
                  <div 
                    v-for="topic in trendingTopics" 
                    :key="topic.id"
                    class="topic-card"
                    @click="exploreTopic(topic)"
                  >
                    <div class="topic-header">
                      <h4>#{{ topic.name }}</h4>
                      <span class="topic-count">{{ topic.postCount }}条动态</span>
                    </div>
                    <p class="topic-description">{{ topic.description }}</p>
                    <div class="topic-preview">
                      <img 
                        v-for="(image, index) in topic.previewImages.slice(0, 3)" 
                        :key="index"
                        :src="image" 
                        :alt="`预览${index + 1}`"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="events" label="活动">
            <div class="events-content">
              <div class="events-list">
                <div 
                  v-for="event in events" 
                  :key="event.id"
                  class="event-card"
                >
                  <div class="event-image">
                    <img :src="event.banner" :alt="event.title" />
                    <div class="event-status" :class="event.status">
                      {{ getEventStatusText(event.status) }}
                    </div>
                  </div>
                  
                  <div class="event-content">
                    <h3 class="event-title">{{ event.title }}</h3>
                    <p class="event-description">{{ event.description }}</p>
                    
                    <div class="event-meta">
                      <div class="event-time">
                        <Calendar />
                        <span>{{ formatEventTime(event.startTime, event.endTime) }}</span>
                      </div>
                      <div class="event-participants">
                        <Users />
                        <span>{{ event.participants }}人参与</span>
                      </div>
                    </div>
                    
                    <div class="event-actions">
                      <t-button 
                        v-if="event.status === 'active'"
                        theme="primary" 
                        size="small"
                        @click="joinEvent(event)"
                      >
                        参与活动
                      </t-button>
                      <t-button 
                        v-else-if="event.status === 'upcoming'"
                        variant="outline" 
                        size="small"
                        @click="remindEvent(event)"
                      >
                        设置提醒
                      </t-button>
                      <t-button 
                        variant="text" 
                        size="small"
                        @click="viewEventDetails(event)"
                      >
                        查看详情
                      </t-button>
                    </div>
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
import { ref, reactive, computed } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { 
  User, Image, Hash, X, MoreHorizontal, Heart, MessageCircle, Share2, 
  Eye, Calendar, Users
} from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'

interface Post {
  id: string
  author: {
    id: string
    name: string
    avatar: string
  }
  content: string
  images: string[]
  topics: string[]
  likes: number
  comments: number
  isLiked: boolean
  createdAt: string
}

interface Work {
  id: string
  title: string
  image: string
  type: string
  author: {
    name: string
    avatar: string
  }
  likes: number
  views: number
}

interface Topic {
  id: string
  name: string
  description: string
  postCount: number
  previewImages: string[]
}

interface Event {
  id: string
  title: string
  description: string
  banner: string
  status: 'upcoming' | 'active' | 'ended'
  startTime: string
  endTime: string
  participants: number
}

const activeTab = ref('timeline')
const galleryFilter = ref('all')

const currentUser = {
  id: 'current-user',
  name: '当前用户',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face'
}

const newPost = reactive({
  content: '',
  images: [] as string[],
  topics: [] as string[]
})

const posts = ref<Post[]>([
  {
    id: '1',
    author: {
      id: 'user1',
      name: '汉服小仙女',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face'
    },
    content: '今天穿了一套唐制齐胸襦裙，感觉自己像从画中走出来的仙女！汉服真的太美了，每一次穿着都能感受到传统文化的魅力。',
    images: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop'
    ],
    topics: ['唐制', '齐胸襦裙', '日常穿搭'],
    likes: 128,
    comments: 23,
    isLiked: false,
    createdAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    author: {
      id: 'user2',
      name: '古风摄影师',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
    },
    content: '分享一组明制汉服的摄影作品，希望能通过镜头展现汉服的优雅与庄重。每一个细节都体现着古人的智慧和审美。',
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop'
    ],
    topics: ['明制', '汉服摄影', '传统文化'],
    likes: 256,
    comments: 45,
    isLiked: true,
    createdAt: '2024-01-14T15:20:00Z'
  }
])

const works = ref<Work[]>([
  {
    id: '1',
    title: '唐代仕女图风格试穿',
    image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=400&fit=crop',
    type: 'tryon',
    author: {
      name: '汉服爱好者',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=50&h=50&fit=crop&crop=face'
    },
    likes: 89,
    views: 1234
  },
  {
    id: '2',
    title: '宋代文人风格设计',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=400&fit=crop',
    type: 'design',
    author: {
      name: '设计师小王',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face'
    },
    likes: 156,
    views: 2341
  }
])

const trendingTopics = ref<Topic[]>([
  {
    id: '1',
    name: '春节汉服',
    description: '分享春节期间的汉服穿搭和文化体验',
    postCount: 1234,
    previewImages: [
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100&h=100&fit=crop'
    ]
  },
  {
    id: '2',
    name: '汉服日常',
    description: '日常生活中的汉服穿搭分享',
    postCount: 2567,
    previewImages: [
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=100&h=100&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100&h=100&fit=crop'
    ]
  }
])

const events = ref<Event[]>([
  {
    id: '1',
    title: '汉服文化节',
    description: '一年一度的汉服文化盛典，展示传统服饰之美',
    banner: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=300&fit=crop',
    status: 'active',
    startTime: '2024-02-01T09:00:00Z',
    endTime: '2024-02-03T18:00:00Z',
    participants: 5678
  },
  {
    id: '2',
    title: '春季汉服摄影大赛',
    description: '用镜头记录汉服之美，展现传统文化魅力',
    banner: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&h=300&fit=crop',
    status: 'upcoming',
    startTime: '2024-03-01T00:00:00Z',
    endTime: '2024-03-31T23:59:59Z',
    participants: 234
  }
])

const filteredWorks = computed(() => {
  if (galleryFilter.value === 'all') {
    return works.value
  }
  return works.value.filter(work => work.type === galleryFilter.value)
})

const addImage = () => {
  // 模拟添加图片
  const mockImage = 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop'
  newPost.images.push(mockImage)
}

const addTopic = () => {
  // 模拟添加话题
  const topic = prompt('请输入话题名称：')
  if (topic && !newPost.topics.includes(topic)) {
    newPost.topics.push(topic)
  }
}

const removeImage = (index: number) => {
  newPost.images.splice(index, 1)
}

const publishPost = () => {
  if (!newPost.content.trim()) return

  const post: Post = {
    id: Date.now().toString(),
    author: currentUser,
    content: newPost.content,
    images: [...newPost.images],
    topics: [...newPost.topics],
    likes: 0,
    comments: 0,
    isLiked: false,
    createdAt: new Date().toISOString()
  }

  posts.value.unshift(post)
  
  // 重置表单
  newPost.content = ''
  newPost.images = []
  newPost.topics = []
  
  MessagePlugin.success('动态发布成功！')
}

const toggleLike = (post: Post) => {
  post.isLiked = !post.isLiked
  post.likes += post.isLiked ? 1 : -1
}

const showComments = (post: Post) => {
  MessagePlugin.info('评论功能开发中')
}

const sharePost = (post: Post) => {
  MessagePlugin.success('分享成功！')
}

const reportPost = (postId: string) => {
  MessagePlugin.success('举报已提交，我们会尽快处理')
}

const deletePost = (postId: string) => {
  const index = posts.value.findIndex(p => p.id === postId)
  if (index > -1) {
    posts.value.splice(index, 1)
    MessagePlugin.success('动态已删除')
  }
}

const previewImage = (images: string[], index: number) => {
  // 图片预览功能
  console.log('Preview image:', images[index])
}

const viewWork = (work: Work) => {
  MessagePlugin.info('作品详情页面开发中')
}

const exploreTopic = (topic: Topic) => {
  MessagePlugin.info(`探索话题：#${topic.name}`)
}

const joinEvent = (event: Event) => {
  event.participants += 1
  MessagePlugin.success('成功参与活动！')
}

const remindEvent = (event: Event) => {
  MessagePlugin.success('提醒设置成功！')
}

const viewEventDetails = (event: Event) => {
  MessagePlugin.info('活动详情页面开发中')
}

const getEventStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    upcoming: '即将开始',
    active: '进行中',
    ended: '已结束'
  }
  return statusMap[status] || status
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

const formatEventTime = (startTime: string, endTime: string): string => {
  const start = new Date(startTime)
  const end = new Date(endTime)
  
  return `${start.toLocaleDateString('zh-CN')} - ${end.toLocaleDateString('zh-CN')}`
}
</script>

<style scoped>
.community-container {
  padding: 40px;
  max-width: 1200px;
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

.community-nav {
  background: white;
  border-radius: 20px;
  border: 2px solid var(--hanfu-border-light);
  overflow: hidden;
}

.nav-tabs {
  padding: 0;
}

.tab-content {
  padding: 32px;
}

/* 发布动态样式 */
.post-composer {
  background: var(--hanfu-bg-secondary);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 32px;
}

.composer-header {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.user-avatar {
  width: 48px;
  height: 48px;
  background: var(--hanfu-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.composer-input {
  flex: 1;
}

.composer-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-buttons {
  display: flex;
  gap: 16px;
}

.image-preview {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.preview-item {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
}

.preview-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  padding: 0;
  min-width: 24px;
}

/* 动态列表样式 */
.posts-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.post-item {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.author-info {
  display: flex;
  gap: 12px;
  align-items: center;
}

.author-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
}

.author-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.author-name {
  font-size: 16px;
  color: var(--hanfu-text-primary);
  margin-bottom: 4px;
}

.post-time {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
}

.post-content {
  margin-bottom: 16px;
}

.post-text {
  color: var(--hanfu-text-primary);
  line-height: 1.6;
  margin-bottom: 12px;
}

.post-topics {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.topic-tag {
  cursor: pointer;
}

.post-images {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.image-item {
  aspect-ratio: 4/3;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.image-item:hover img {
  transform: scale(1.05);
}

.post-actions {
  display: flex;
  gap: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--hanfu-border-light);
}

.post-actions .t-button.active {
  color: var(--hanfu-primary);
}

/* 作品展示样式 */
.gallery-content {
  padding: 32px;
}

.gallery-filters {
  margin-bottom: 32px;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 24px;
}

.gallery-item {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid var(--hanfu-border-light);
  cursor: pointer;
  transition: all 0.3s ease;
}

.gallery-item:hover {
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

.gallery-item:hover .work-overlay {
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

.work-author {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.work-author img {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

/* 话题样式 */
.topics-content {
  padding: 32px;
}

.section-title {
  font-size: 24px;
  color: var(--hanfu-text-primary);
  margin-bottom: 24px;
}

.topics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.topic-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
  cursor: pointer;
  transition: all 0.3s ease;
}

.topic-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.15);
}

.topic-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.topic-header h4 {
  font-size: 18px;
  color: var(--hanfu-primary);
}

.topic-count {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
}

.topic-description {
  color: var(--hanfu-text-secondary);
  margin-bottom: 16px;
}

.topic-preview {
  display: flex;
  gap: 8px;
}

.topic-preview img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

/* 活动样式 */
.events-content {
  padding: 32px;
}

.events-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.event-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  border: 2px solid var(--hanfu-border-light);
  display: grid;
  grid-template-columns: 300px 1fr;
}

.event-image {
  position: relative;
  height: 200px;
}

.event-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.event-status {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: white;
}

.event-status.upcoming {
  background: var(--hanfu-secondary);
}

.event-status.active {
  background: var(--hanfu-success);
}

.event-status.ended {
  background: var(--hanfu-text-tertiary);
}

.event-content {
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.event-title {
  font-size: 20px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.event-description {
  color: var(--hanfu-text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
}

.event-meta {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}

.event-time, .event-participants {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.event-actions {
  display: flex;
  gap: 12px;
}

@media (max-width: 768px) {
  .community-container {
    padding: 20px;
  }
  
  .post-images {
    grid-template-columns: 1fr;
  }
  
  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .topics-grid {
    grid-template-columns: 1fr;
  }
  
  .event-card {
    grid-template-columns: 1fr;
  }
  
  .event-image {
    height: 150px;
  }
}
</style>