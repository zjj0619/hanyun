// 用户管理相关类型定义

export interface User {
  id: string
  openid?: string
  nickname: string
  avatar?: string
  email?: string
  phone?: string
  gender?: 'male' | 'female' | 'unknown'
  birthday?: string
  level: number
  exp: number
  points: number
  vipLevel: number
  vipExpireAt?: string
  status: 'active' | 'banned' | 'inactive'
  lastLoginAt?: string
  loginCount: number
  achievements: Achievement[]
  createdAt: string
  updatedAt: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt: string
}

export interface UserStats {
  totalUsers: number
  activeUsers: number
  newUsersToday: number
  bannedUsers: number
  vipUsers: number
}

export interface UserSearchForm {
  keyword?: string
  status?: string
  vipLevel?: number
  level?: number
  dateRange?: [string, string]
  hasEmail?: boolean
  hasPhone?: boolean
}

export interface UserUpdateForm {
  nickname?: string
  email?: string
  phone?: string
  status?: 'active' | 'banned' | 'inactive'
  points?: number
  vipLevel?: number
  vipExpireAt?: string
  banReason?: string
}

// 用户操作记录
export interface UserOperation {
  id: string
  userId: string
  adminId: string
  adminName: string
  action: 'ban' | 'unban' | 'add_points' | 'deduct_points' | 'set_vip' | 'update_info'
  details: string
  reason?: string
  createdAt: string
}

// 用户登录记录
export interface UserLoginLog {
  id: string
  userId: string
  ip: string
  location?: string
  device: string
  userAgent: string
  loginAt: string
  logoutAt?: string
}

// 用户发帖统计
export interface UserPostStats {
  userId: string
  totalPosts: number
  totalLikes: number
  totalComments: number
  totalShares: number
  lastPostAt?: string
}