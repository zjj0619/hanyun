import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Admin, LoginForm, Role } from '@/types/auth'
import { adminApi } from '@/api/admin'
import { ElMessage } from 'element-plus'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const admin = ref<Admin | null>(null)
  const token = ref<string>('')
  const roles = ref<Role[]>([])
  const permissions = ref<string[]>([])

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!admin.value)
  const currentAdmin = computed(() => admin.value)
  const adminRoles = computed(() => roles.value)
  const adminPermissions = computed(() => permissions.value)

  // 初始化认证状态
  const initAuth = () => {
    const savedToken = localStorage.getItem('admin_token')
    const savedAdmin = localStorage.getItem('admin_info')
    const savedPermissions = localStorage.getItem('admin_permissions')

    if (savedToken && savedAdmin) {
      token.value = savedToken
      admin.value = JSON.parse(savedAdmin)
      permissions.value = savedPermissions ? JSON.parse(savedPermissions) : []
    }
  }

  // 登录
  const login = async (loginForm: LoginForm) => {
    try {
      const response = await adminApi.login(loginForm)
      const { token: authToken, admin: adminInfo, permissions: adminPermissions } = response.data

      // 保存认证信息
      token.value = authToken
      admin.value = adminInfo
      permissions.value = adminPermissions

      // 持久化存储
      localStorage.setItem('admin_token', authToken)
      localStorage.setItem('admin_info', JSON.stringify(adminInfo))
      localStorage.setItem('admin_permissions', JSON.stringify(adminPermissions))

      ElMessage.success('登录成功')
      return true
    } catch (error: any) {
      ElMessage.error(error.message || '登录失败')
      return false
    }
  }

  // 登出
  const logout = async () => {
    try {
      await adminApi.logout()
    } catch (error) {
      console.error('登出请求失败:', error)
    } finally {
      // 清除本地状态
      token.value = ''
      admin.value = null
      roles.value = []
      permissions.value = []

      // 清除本地存储
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_info')
      localStorage.removeItem('admin_permissions')

      ElMessage.success('已退出登录')
    }
  }

  // 检查权限
  const hasPermission = (permission: string): boolean => {
    if (!permissions.value.length) return false
    return permissions.value.includes(permission) || permissions.value.includes('*')
  }

  // 检查多个权限（需要全部拥有）
  const hasPermissions = (requiredPermissions: string[]): boolean => {
    if (!requiredPermissions.length) return true
    return requiredPermissions.every(permission => hasPermission(permission))
  }

  // 检查任一权限（拥有其中一个即可）
  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    if (!requiredPermissions.length) return true
    return requiredPermissions.some(permission => hasPermission(permission))
  }

  // 检查角色
  const hasRole = (roleName: string): boolean => {
    if (!admin.value?.roles) return false
    return admin.value.roles.some(role => role.name === roleName)
  }

  // 更新管理员信息
  const updateAdminInfo = (newAdminInfo: Partial<Admin>) => {
    if (admin.value) {
      admin.value = { ...admin.value, ...newAdminInfo }
      localStorage.setItem('admin_info', JSON.stringify(admin.value))
    }
  }

  // 刷新权限
  const refreshPermissions = async () => {
    try {
      const response = await adminApi.getPermissions()
      permissions.value = response.data
      localStorage.setItem('admin_permissions', JSON.stringify(permissions.value))
    } catch (error) {
      console.error('刷新权限失败:', error)
    }
  }

  return {
    // 状态
    admin: readonly(admin),
    token: readonly(token),
    roles: readonly(roles),
    permissions: readonly(permissions),

    // 计算属性
    isAuthenticated,
    currentAdmin,
    adminRoles,
    adminPermissions,

    // 方法
    initAuth,
    login,
    logout,
    hasPermission,
    hasPermissions,
    hasAnyPermission,
    hasRole,
    updateAdminInfo,
    refreshPermissions
  }
})