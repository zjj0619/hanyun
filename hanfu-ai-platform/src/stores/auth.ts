import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/utils/cloudbase'
import { wechatAuth } from '@/utils/wechat'

export interface User {
  id: string
  username: string
  email: string
  avatar: string
  phone?: string
  gender?: string
  birthday?: string
  location?: string
  bio?: string
  level: number
  points: number
  achievements: string[]
  preferences: {
    dynasty: string[]
    colors: string[]
    styles: string[]
  }
  createdAt: Date
  updatedAt: Date
}

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const user = ref<User | null>(null)
  const token = ref<string>('')
  const isLoading = ref(false)

  // 计算属性
  const isAuthenticated = computed(() => !!user.value && !!token.value)
  const userLevel = computed(() => user.value?.level || 1)
  const userPoints = computed(() => user.value?.points || 0)

  // 获取用户等级名称
  const getLevelName = computed(() => {
    const level = userLevel.value
    if (level >= 5000) return '汉服大师'
    if (level >= 2000) return '汉服专家'
    if (level >= 500) return '汉服达人'
    if (level >= 100) return '汉服爱好者'
    return '汉服新人'
  })

  // 检查用户权限
  const hasPermission = (permission: string): boolean => {
    if (!user.value) return false
    // 这里可以根据用户等级或其他条件判断权限
    return true
  }

  // 用户注册
  const register = async (userData: {
    username: string
    email: string
    password: string
    phone?: string
  }) => {
    try {
      isLoading.value = true
      const result = await authService.register(userData)
      
      if (result.code === 200) {
        // 注册成功后自动登录
        await login({ email: userData.email, password: userData.password })
        return { success: true, message: result.message }
      } else {
        return { success: false, message: result.message }
      }
    } catch (error: any) {
      console.error('注册失败:', error)
      return { success: false, message: error.message || '注册失败' }
    } finally {
      isLoading.value = false
    }
  }

  // 用户登录
  const login = async (credentials: {
    email: string
    password: string
  }) => {
    try {
      isLoading.value = true
      const result = await authService.login(credentials)
      
      if (result.code === 200) {
        // 设置用户信息
        user.value = {
          id: result.data.userId,
          username: result.data.username,
          email: result.data.email,
          avatar: result.data.avatar || '',
          level: result.data.level || 1,
          points: result.data.points || 0,
          achievements: [],
          preferences: {
            dynasty: [],
            colors: [],
            styles: []
          },
          createdAt: new Date(),
          updatedAt: new Date()
        }
        
        // 设置token（这里简化处理，实际应该从后端获取JWT token）
        token.value = `user_${result.data.userId}_${Date.now()}`
        
        // 保存到本地存储
        localStorage.setItem('hanfu_user', JSON.stringify(user.value))
        localStorage.setItem('hanfu_token', token.value)
        
        return { success: true, message: result.message }
      } else {
        return { success: false, message: result.message }
      }
    } catch (error: any) {
      console.error('登录失败:', error)
      return { success: false, message: error.message || '登录失败' }
    } finally {
      isLoading.value = false
    }
  }

  // 微信登录
  const wechatLogin = async () => {
    try {
      isLoading.value = true
      
      // 调用微信登录
      const wechatResult = await wechatAuth.login()
      if (!wechatResult.success) {
        return { success: false, message: wechatResult.message }
      }
      
      // 使用微信授权码调用后端登录接口
      const result = await authService.wechatLogin({
        code: wechatResult.code,
        userInfo: wechatResult.userInfo
      })
      
      if (result.code === 200) {
        // 设置用户信息
        user.value = {
          id: result.data.userId,
          username: result.data.username || result.data.nickname,
          email: result.data.email || '',
          avatar: result.data.avatar || result.data.headimgurl || '',
          phone: result.data.phone,
          gender: result.data.gender,
          level: result.data.level || 1,
          points: result.data.points || 0,
          achievements: result.data.achievements || [],
          preferences: result.data.preferences || {
            dynasty: [],
            colors: [],
            styles: []
          },
          createdAt: new Date(result.data.createdAt),
          updatedAt: new Date(result.data.updatedAt)
        }
        
        // 设置token
        token.value = result.data.token
        
        // 保存到本地存储
        localStorage.setItem('hanfu_user', JSON.stringify(user.value))
        localStorage.setItem('hanfu_token', token.value)
        
        return { success: true, message: '微信登录成功' }
      } else {
        return { success: false, message: result.message }
      }
    } catch (error: any) {
      console.error('微信登录失败:', error)
      return { success: false, message: error.message || '微信登录失败' }
    } finally {
      isLoading.value = false
    }
  }

  // 更新用户资料
  const updateProfile = async (updateData: Partial<User>) => {
    if (!user.value) return { success: false, message: '用户未登录' }
    
    try {
      isLoading.value = true
      const result = await authService.updateProfile(user.value.id, updateData)
      
      if (result.code === 200) {
        // 更新本地用户信息
        user.value = { ...user.value, ...updateData, updatedAt: new Date() }
        localStorage.setItem('hanfu_user', JSON.stringify(user.value))
        
        return { success: true, message: result.message }
      } else {
        return { success: false, message: result.message }
      }
    } catch (error: any) {
      console.error('更新资料失败:', error)
      return { success: false, message: error.message || '更新资料失败' }
    } finally {
      isLoading.value = false
    }
  }

  // 增加积分
  const addPoints = (points: number) => {
    if (user.value) {
      user.value.points += points
      localStorage.setItem('hanfu_user', JSON.stringify(user.value))
    }
  }

  // 添加成就
  const addAchievement = (achievement: string) => {
    if (user.value && !user.value.achievements.includes(achievement)) {
      user.value.achievements.push(achievement)
      localStorage.setItem('hanfu_user', JSON.stringify(user.value))
    }
  }

  // 用户登出
  const logout = () => {
    user.value = null
    token.value = ''
    localStorage.removeItem('hanfu_user')
    localStorage.removeItem('hanfu_token')
  }

  // 初始化用户状态（从本地存储恢复）
  const initAuth = () => {
    try {
      const savedUser = localStorage.getItem('hanfu_user')
      const savedToken = localStorage.getItem('hanfu_token')
      
      if (savedUser && savedToken) {
        user.value = JSON.parse(savedUser)
        token.value = savedToken
      }
    } catch (error) {
      console.error('初始化认证状态失败:', error)
      logout()
    }
  }

  // 设置用户信息（用于管理后台等场景）
  const setUser = (userData: User) => {
    user.value = userData
    token.value = `admin_${userData.id}_${Date.now()}`
    localStorage.setItem('hanfu_user', JSON.stringify(user.value))
    localStorage.setItem('hanfu_token', token.value)
  }

  return {
    // 状态
    user: readonly(user),
    token: readonly(token),
    isLoading: readonly(isLoading),
    
    // 计算属性
    isAuthenticated,
    userLevel,
    userPoints,
    getLevelName,
    
    // 方法
    hasPermission,
    register,
    login,
    wechatLogin,
    updateProfile,
    addPoints,
    addAchievement,
    logout,
    initAuth,
    setUser
  }
})