<template>
  <div class="main-layout">
    <!-- 顶部导航栏 -->
    <header class="main-header">
      <div class="header-container">
        <!-- Logo和标题 -->
        <div class="header-brand">
          <router-link to="/" class="brand-link">
            <div class="brand-logo">
              <div class="logo-icon">汉</div>
            </div>
            <h1 class="brand-title">汉服AI平台</h1>
          </router-link>
        </div>

        <!-- 主导航菜单 -->
        <nav class="main-nav">
          <router-link 
            v-for="item in navItems" 
            :key="item.path"
            :to="item.path"
            class="nav-item"
            :class="{ active: $route.path === item.path }"
          >
            <component :is="item.icon" class="nav-icon" />
            <span>{{ item.label }}</span>
          </router-link>
        </nav>

        <!-- 用户操作区 -->
        <div class="header-actions">
          <!-- 搜索 -->
          <div class="search-box">
            <t-input
              v-model="searchQuery"
              placeholder="搜索汉服、用户、话题..."
              :style="{ width: '240px' }"
            >
              <template #prefix-icon>
                <Search />
              </template>
            </t-input>
          </div>

          <!-- 通知 -->
          <t-dropdown>
            <t-button variant="text" class="action-btn">
              <Bell />
              <t-badge v-if="unreadCount > 0" :count="unreadCount" class="notification-badge" />
            </t-button>
            <t-dropdown-menu>
              <div class="notification-header">
                <h4>通知</h4>
                <t-button variant="text" size="small" @click="markAllRead">全部已读</t-button>
              </div>
              <div class="notification-list">
                <div 
                  v-for="notification in notifications" 
                  :key="notification.id"
                  class="notification-item"
                  :class="{ unread: !notification.read }"
                >
                  <div class="notification-content">
                    <p>{{ notification.content }}</p>
                    <span class="notification-time">{{ formatTime(notification.time) }}</span>
                  </div>
                </div>
              </div>
            </t-dropdown-menu>
          </t-dropdown>

          <!-- 用户菜单 -->
          <t-dropdown v-if="userStore.isLoggedIn">
            <div class="user-avatar">
              <img :src="userStore.user?.avatar" :alt="userStore.user?.name" />
            </div>
            <t-dropdown-menu>
              <t-dropdown-item @click="goToProfile">
                <User />
                个人中心
              </t-dropdown-item>
              <t-dropdown-item @click="goToSettings">
                <Settings />
                设置
              </t-dropdown-item>
              <t-dropdown-item @click="logout">
                <LogOut />
                退出登录
              </t-dropdown-item>
            </t-dropdown-menu>
          </t-dropdown>

          <!-- 登录按钮 -->
          <t-button v-else theme="primary" @click="goToLogin">
            登录
          </t-button>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <slot />
    </main>

    <!-- 底部 -->
    <footer class="main-footer">
      <div class="footer-container">
        <div class="footer-content">
          <div class="footer-section">
            <h4>关于我们</h4>
            <ul>
              <li><a href="#">平台介绍</a></li>
              <li><a href="#">团队介绍</a></li>
              <li><a href="#">联系我们</a></li>
            </ul>
          </div>
          
          <div class="footer-section">
            <h4>功能服务</h4>
            <ul>
              <li><a href="#">AI试衣间</a></li>
              <li><a href="#">AI焕活馆</a></li>
              <li><a href="#">汉服社区</a></li>
            </ul>
          </div>
          
          <div class="footer-section">
            <h4>帮助支持</h4>
            <ul>
              <li><a href="#">使用指南</a></li>
              <li><a href="#">常见问题</a></li>
              <li><a href="#">意见反馈</a></li>
            </ul>
          </div>
          
          <div class="footer-section">
            <h4>关注我们</h4>
            <div class="social-links">
              <a href="#" class="social-link">微信</a>
              <a href="#" class="social-link">微博</a>
              <a href="#" class="social-link">抖音</a>
            </div>
          </div>
        </div>
        
        <div class="footer-bottom">
          <p>&copy; 2024 汉服AI平台. 保留所有权利.</p>
          <div class="footer-links">
            <a href="#">隐私政策</a>
            <a href="#">服务条款</a>
            <a href="#">版权声明</a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import { 
  Search, Bell, User, Settings, LogOut, 
  Camera, Sparkles, Users, Trophy, BookOpen, Palette, Image
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const userStore = useAuthStore()

const searchQuery = ref('')

// 导航菜单项
const navItems = [
  { path: '/tryon', label: 'AI试衣间', icon: Camera },
  { path: '/revive', label: 'AI焕活馆', icon: Sparkles },
  { path: '/community', label: '汉服社区', icon: Users },
  { path: '/achievements', label: '成就系统', icon: Trophy },
  { path: '/ai/history', label: 'AI历史顾问', icon: BookOpen },
  { path: '/ai/poster', label: 'AI海报坊', icon: Image },
  { path: '/ai/design', label: 'AI汉服设计', icon: Palette }
]

// 通知数据
const notifications = ref([
  {
    id: '1',
    content: '您的AI试穿作品获得了10个赞',
    time: '2024-01-15T10:30:00Z',
    read: false
  },
  {
    id: '2',
    content: '汉服文化节活动即将开始',
    time: '2024-01-15T09:00:00Z',
    read: false
  },
  {
    id: '3',
    content: '您关注的用户发布了新动态',
    time: '2024-01-14T18:20:00Z',
    read: true
  }
])

const unreadCount = computed(() => {
  return notifications.value.filter(n => !n.read).length
})

const markAllRead = () => {
  notifications.value.forEach(n => n.read = true)
  MessagePlugin.success('所有通知已标记为已读')
}

const goToProfile = () => {
  router.push('/profile')
}

const goToSettings = () => {
  router.push('/settings')
}

const goToLogin = () => {
  router.push('/auth/login')
}

const logout = () => {
  userStore.logout()
  MessagePlugin.success('已退出登录')
  router.push('/')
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
.main-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--hanfu-bg-primary);
}

/* 头部样式 */
.main-header {
  background: white;
  border-bottom: 2px solid var(--hanfu-border-light);
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: 0 2px 8px rgba(139, 69, 19, 0.1);
}

.header-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 80px;
}

.header-brand {
  display: flex;
  align-items: center;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 16px;
  text-decoration: none;
  color: inherit;
}

.brand-logo {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, var(--hanfu-primary), var(--hanfu-secondary));
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
}

.logo-icon {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 24px;
  font-weight: bold;
  color: white;
}

.brand-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 28px;
  color: var(--hanfu-text-primary);
  margin: 0;
}

.main-nav {
  display: flex;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 12px;
  text-decoration: none;
  color: var(--hanfu-text-secondary);
  transition: all 0.3s ease;
  font-size: 16px;
}

.nav-item:hover {
  background: var(--hanfu-bg-secondary);
  color: var(--hanfu-primary);
  transform: translateY(-2px);
}

.nav-item.active {
  background: var(--hanfu-primary);
  color: white;
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
}

.nav-icon {
  width: 20px;
  height: 20px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  position: relative;
}

.action-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid var(--hanfu-border-light);
  transition: border-color 0.3s ease;
}

.user-avatar:hover {
  border-color: var(--hanfu-primary);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 通知下拉菜单样式 */
.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--hanfu-border-light);
}

.notification-header h4 {
  margin: 0;
  font-size: 16px;
  color: var(--hanfu-text-primary);
}

.notification-list {
  max-height: 300px;
  overflow-y: auto;
}

.notification-item {
  padding: 12px 16px;
  border-bottom: 1px solid var(--hanfu-border-light);
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.notification-item:hover {
  background: var(--hanfu-bg-secondary);
}

.notification-item.unread {
  background: rgba(139, 69, 19, 0.05);
}

.notification-content p {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: var(--hanfu-text-primary);
}

.notification-time {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
}

/* 主要内容区域 */
.main-content {
  flex: 1;
  padding-top: 0;
}

/* 底部样式 */
.main-footer {
  background: var(--hanfu-text-primary);
  color: white;
  margin-top: 80px;
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 60px 24px 24px;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px;
  margin-bottom: 40px;
}

.footer-section h4 {
  font-size: 18px;
  margin-bottom: 20px;
  color: var(--hanfu-accent);
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-section li {
  margin-bottom: 12px;
}

.footer-section a {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-section a:hover {
  color: var(--hanfu-accent);
}

.social-links {
  display: flex;
  gap: 16px;
}

.social-link {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  text-decoration: none;
  color: white;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: var(--hanfu-accent);
  transform: translateY(-2px);
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.footer-links {
  display: flex;
  gap: 24px;
}

.footer-links a {
  color: rgba(255, 255, 255, 0.6);
  text-decoration: none;
  font-size: 14px;
  transition: color 0.3s ease;
}

.footer-links a:hover {
  color: var(--hanfu-accent);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-nav {
    gap: 4px;
  }
  
  .nav-item {
    padding: 10px 16px;
    font-size: 14px;
  }
  
  .nav-item span {
    display: none;
  }
}

@media (max-width: 768px) {
  .header-container {
    padding: 0 16px;
    height: 64px;
  }
  
  .brand-title {
    font-size: 20px;
  }
  
  .main-nav {
    display: none;
  }
  
  .search-box {
    display: none;
  }
  
  .footer-content {
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }
  
  .footer-bottom {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .footer-content {
    grid-template-columns: 1fr;
  }
}
</style>