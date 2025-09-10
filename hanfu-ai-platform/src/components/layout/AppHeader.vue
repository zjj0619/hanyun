<template>
  <t-header class="app-header">
    <div class="header-content">
      <!-- Logo区域 -->
      <router-link to="/" class="logo-link">
        <div class="logo">
          <div class="logo-icon">🎎</div>
          <span class="logo-text">汉韵云裳</span>
        </div>
      </router-link>

      <!-- 导航菜单 -->
      <nav class="nav-menu">
        <t-menu 
          theme="light" 
          :value="activeMenu" 
          @change="handleMenuChange"
          class="custom-menu"
        >
          <t-menu-item value="home">首页</t-menu-item>
          <t-menu-item value="ai-dressing">AI试衣间</t-menu-item>
          <t-menu-item value="ai-restore">AI焕活馆</t-menu-item>
          <t-menu-item value="ai-poster">AI海报坊</t-menu-item>
          <t-menu-item value="ai-design">AI汉服设计</t-menu-item>
          <t-menu-item value="ai-history">AI历史顾问</t-menu-item>
          <t-menu-item value="community">作品社区</t-menu-item>
        </t-menu>
      </nav>

      <!-- 用户操作区 -->
      <div class="user-actions">
        <t-space :size="16" align="center">
          <t-button theme="default" variant="text" @click="toggleTheme">
            <palette-icon size="20" />
          </t-button>
          <t-button v-if="!user" theme="primary" variant="outline" @click="handleLogin">
            登录
          </t-button>
          <t-dropdown v-else :options="userMenuOptions" @click="handleUserMenuClick">
            <t-avatar :image="user.avatar" :content="user.nickname" />
          </t-dropdown>
        </t-space>
      </div>
    </div>
  </t-header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { PaletteIcon } from 'lucide-vue-next'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const user = computed(() => userStore.currentUser)
const activeMenu = computed(() => route.name as string)

const userMenuOptions = [
  { content: '个人中心', value: 'profile' },
  { content: '我的作品', value: 'my-works' },
  { content: '退出登录', value: 'logout' }
]

const handleMenuChange = (value: string) => {
  router.push({ name: value })
}

const handleLogin = () => {
  router.push({ name: 'Login' })
}

const handleUserMenuClick = (value: string) => {
  switch (value) {
    case 'profile':
      router.push({ name: 'Profile' })
      break
    case 'my-works':
      router.push({ name: 'MyWorks' })
      break
    case 'logout':
      userStore.logout()
      break
  }
}

const toggleTheme = () => {
  // 主题切换功能
  console.log('切换主题')
}
</script>

<style scoped>
.app-header {
  background: linear-gradient(135deg, var(--hanfu-primary) 0%, var(--hanfu-secondary) 100%);
  border-bottom: 2px solid var(--hanfu-accent);
  box-shadow: 0 4px 20px rgba(139, 69, 19, 0.1);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 64px;
}

.logo-link {
  text-decoration: none;
  color: inherit;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-icon {
  font-size: 24px;
}

.logo-text {
  font-size: 20px;
  font-weight: bold;
  color: var(--hanfu-text-primary);
  font-family: 'STXingkai', 'KaiTi', serif;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.nav-menu {
  flex: 1;
  display: flex;
  justify-content: center;
}

.custom-menu {
  background: transparent;
  border: none;
}

.custom-menu :deep(.t-menu__item) {
  color: var(--hanfu-text-primary);
  font-weight: 500;
  margin: 0 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.custom-menu :deep(.t-menu__item:hover),
.custom-menu :deep(.t-menu__item.t-is-active) {
  background: rgba(255, 255, 255, 0.2);
  color: var(--hanfu-accent);
  transform: translateY(-1px);
}

.user-actions {
  display: flex;
  align-items: center;
}
</style>