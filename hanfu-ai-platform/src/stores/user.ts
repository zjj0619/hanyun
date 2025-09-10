import { defineStore } from 'pinia'
import { ref } from 'vue'

interface User {
  id: string
  nickname: string
  avatar: string
  email?: string
  level: number
  experience: number
  achievements: string[]
  created_at: string
}

export const useUserStore = defineStore('user', () => {
  const currentUser = ref<User | null>(null)
  const isLoggedIn = ref(false)

  // 登录
  const login = async (credentials: { email: string; password: string }) => {
    // 模拟登录逻辑
    const user: User = {
      id: '1',
      nickname: '汉服爱好者',
      avatar: 'https://placehold.co/100x100/8b4513/white?text=汉',
      email: credentials.email,
      level: 3,
      experience: 450,
      achievements: ['初入汉门', '试衣达人', '古风大师'],
      created_at: '2024-01-01'
    }
    
    currentUser.value = user
    isLoggedIn.value = true
    return user
  }

  // 注册
  const register = async (userData: { 
    nickname: string; 
    email: string; 
    password: string 
  }) => {
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      nickname: userData.nickname,
      avatar: 'https://placehold.co/100x100/8b4513/white?text=新',
      email: userData.email,
      level: 1,
      experience: 0,
      achievements: ['初入汉门'],
      created_at: new Date().toISOString()
    }
    
    currentUser.value = user
    isLoggedIn.value = true
    return user
  }

  // 退出登录
  const logout = () => {
    currentUser.value = null
    isLoggedIn.value = false
  }

  // 更新用户信息
  const updateProfile = async (updates: Partial<User>) => {
    if (currentUser.value) {
      currentUser.value = { ...currentUser.value, ...updates }
    }
  }

  // 添加成就
  const addAchievement = (achievement: string) => {
    if (currentUser.value && !currentUser.value.achievements.includes(achievement)) {
      currentUser.value.achievements.push(achievement)
    }
  }

  // 增加经验
  const addExperience = (points: number) => {
    if (currentUser.value) {
      currentUser.value.experience += points
      // 简单的升级逻辑：每100经验升1级
      const newLevel = Math.floor(currentUser.value.experience / 100) + 1
      if (newLevel > currentUser.value.level) {
        currentUser.value.level = newLevel
        addAchievement(`达到${newLevel}级`)
      }
    }
  }

  return {
    currentUser,
    isLoggedIn,
    login,
    register,
    logout,
    updateProfile,
    addAchievement,
    addExperience
  }
})