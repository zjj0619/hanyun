import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true }
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { requiresAuth: false }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { requiresAuth: false }
    },
    {
      path: '/try-on',
      name: 'try-on',
      component: () => import('@/views/tryon/TryOnView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/revive',
      name: 'revive',
      component: () => import('@/views/revive/ReviveView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/design',
      name: 'design',
      component: () => import('@/views/ai/DesignView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/poster',
      name: 'poster',
      component: () => import('@/views/ai/PosterView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/history',
      name: 'history',
      component: () => import('@/views/ai/HistoryView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/community',
      name: 'community',
      component: () => import('@/views/community/CommunityView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/user/ProfileView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/achievements',
      name: 'achievements',
      component: () => import('@/views/achievement/AchievementView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/vip',
      name: 'vip',
      component: () => import('@/views/vip/VipView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

// 路由守卫 - 认证检查
router.beforeEach(async (to, from, next) => {
  const authStore = await import('@/stores/auth').then(module => module.useAuthStore())
  
  // 初始化认证状态
  if (!authStore.user) {
    await authStore.initAuth()
  }

  // 检查是否需要认证
  if (to.meta.requiresAuth && !authStore.user) {
    next('/login')
  } else {
    next()
  }
})

export default router