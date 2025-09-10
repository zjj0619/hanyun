import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { 
      title: '登录 - 云裳阁',
      requiresAuth: false 
    }
  },
  {
    path: '/',
    redirect: '/dashboard',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { 
          title: '仪表盘 - 云裳阁',
          icon: 'DataBoard',
          requiresAuth: true 
        }
      },
      {
        path: '/ai-config',
        name: 'AIConfig',
        component: () => import('@/views/ai-config/index.vue'),
        meta: { 
          title: 'AI配置管理 - 云裳阁',
          icon: 'Setting',
          requiresAuth: true,
          permissions: ['admin']
        }
      },
      {
        path: '/system/init',
        name: 'SystemInit',
        component: () => import('@/views/system/InitView.vue'),
        meta: { 
          title: '系统初始化 - 云裳阁',
          icon: 'Tools',
          requiresAuth: false
        }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/NotFound.vue'),
    meta: { 
      title: '页面未找到 - 云裳阁',
      requiresAuth: false 
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title as string
  }
  
  // 检查是否需要认证
  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      // 未登录，重定向到登录页
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
      return
    }
    
    // 检查权限
    if (to.meta.permissions && Array.isArray(to.meta.permissions)) {
      const hasPermission = to.meta.permissions.some(permission => 
        authStore.hasPermission(permission as string)
      )
      
      if (!hasPermission) {
        // 无权限，显示错误信息
        console.error('无权限访问该页面')
        next('/dashboard')
        return
      }
    }
  }
  
  // 已登录用户访问登录页，重定向到仪表盘
  if (to.path === '/login' && authStore.isAuthenticated) {
    next('/dashboard')
    return
  }
  
  next()
})

export default router