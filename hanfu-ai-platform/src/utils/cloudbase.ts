import cloudbase from '@cloudbase/js-sdk'
import { config } from '@/config/cloudbase'

// 初始化CloudBase
const app = cloudbase.init({
  env: config.env,
  region: config.region
})

// 获取认证实例
export const auth = app.auth({
  persistence: 'local'
})

// 获取数据库实例
export const db = app.database()

// 获取存储实例
export const storage = app.uploadFile

// 获取云函数实例
export const functions = app.callFunction

// 用户认证相关方法
export const authService = {
  // 用户注册
  async register(userData: {
    username: string
    email: string
    password: string
    phone?: string
  }) {
    try {
      const result = await functions({
        name: config.functions.auth,
        data: {
          action: 'register',
          data: userData
        }
      })
      return result.result
    } catch (error) {
      console.error('注册失败:', error)
      throw error
    }
  },

  // 用户登录
  async login(credentials: {
    email: string
    password: string
  }) {
    try {
      const result = await functions({
        name: config.functions.auth,
        data: {
          action: 'login',
          data: credentials
        }
      })
      return result.result
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  },

  // 更新用户资料
  async updateProfile(userId: string, updateData: any) {
    try {
      const result = await functions({
        name: config.functions.auth,
        data: {
          action: 'updateProfile',
          data: { userId, updateData }
        }
      })
      return result.result
    } catch (error) {
      console.error('更新资料失败:', error)
      throw error
    }
  },

  // 微信登录
  async wechatLogin(data: {
    code: string
    userInfo?: any
  }) {
    try {
      const result = await functions({
        name: config.functions.auth,
        data: {
          action: 'wechat_login',
          data
        }
      })
      return result.result
    } catch (error) {
      console.error('微信登录失败:', error)
      throw error
    }
  },

  // 获取用户信息
  async getUserInfo(userId: string) {
    try {
      const result = await functions({
        name: config.functions.auth,
        data: {
          action: 'getUserInfo',
          data: { userId }
        }
      })
      return result.result
    } catch (error) {
      console.error('获取用户信息失败:', error)
      throw error
    }
  }
}

// AI服务相关方法
export const aiService = {
  // AI试衣
  async tryOn(data: {
    userId: string
    imageUrl: string
    hanfuStyle: string
    parameters: any
  }) {
    try {
      const result = await functions({
        name: config.functions.aiService,
        data: {
          action: 'try_on',
          data
        }
      })
      return result.result
    } catch (error) {
      console.error('AI试衣失败:', error)
      throw error
    }
  },

  // AI焕活
  async enhance(data: {
    userId: string
    imageUrl: string
    enhanceType: string
    parameters: any
  }) {
    try {
      const result = await functions({
        name: config.functions.aiService,
        data: {
          action: 'enhance',
          data
        }
      })
      return result.result
    } catch (error) {
      console.error('AI焕活失败:', error)
      throw error
    }
  },

  // AI生成
  async generate(data: {
    userId: string
    prompt: string
    style: string
    parameters: any
  }) {
    try {
      const result = await functions({
        name: config.functions.aiService,
        data: {
          action: 'generate',
          data
        }
      })
      return result.result
    } catch (error) {
      console.error('AI生成失败:', error)
      throw error
    }
  },

  // AI问答
  async chat(data: {
    userId: string
    messages: any[]
    temperature?: number
    max_tokens?: number
  }) {
    try {
      const result = await functions({
        name: config.functions.aiService,
        data: {
          action: 'chat',
          data
        }
      })
      return result.result
    } catch (error) {
      console.error('AI问答失败:', error)
      throw error
    }
  },

  // 保存作品
  async saveWork(data: {
    userId: string
    title: string
    description: string
    images: string[]
    tags: string[]
    category: string
    dynasty: string
  }) {
    try {
      const result = await functions({
        name: config.functions.aiService,
        data: {
          action: 'save_work',
          data
        }
      })
      return result.result
    } catch (error) {
      console.error('保存作品失败:', error)
      throw error
    }
  }
}

// 文件上传方法
export const uploadService = {
  // 上传头像
  async uploadAvatar(file: File, userId: string) {
    try {
      const fileName = `${config.storage.uploadPath.avatars}${userId}_${Date.now()}.${file.name.split('.').pop()}`
      const result = await storage({
        cloudPath: fileName,
        filePath: file
      })
      return result.fileID
    } catch (error) {
      console.error('头像上传失败:', error)
      throw error
    }
  },

  // 上传汉服图片
  async uploadHanfuImage(file: File, userId: string) {
    try {
      const fileName = `${config.storage.uploadPath.hanfuImages}${userId}_${Date.now()}.${file.name.split('.').pop()}`
      const result = await storage({
        cloudPath: fileName,
        filePath: file
      })
      return result.fileID
    } catch (error) {
      console.error('汉服图片上传失败:', error)
      throw error
    }
  },

  // 上传用户文件
  async uploadUserFile(file: File, userId: string) {
    try {
      const fileName = `${config.storage.uploadPath.userUploads}${userId}_${Date.now()}.${file.name.split('.').pop()}`
      const result = await storage({
        cloudPath: fileName,
        filePath: file
      })
      return result.fileID
    } catch (error) {
      console.error('文件上传失败:', error)
      throw error
    }
  }
}

// 数据库操作方法
export const dbService = {
  // 获取汉服作品列表
  async getHanfuWorks(limit = 20, offset = 0) {
    try {
      const result = await db.collection(config.collections.hanfuWorks)
        .where({ isPublic: true })
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .skip(offset)
        .get()
      return result.data
    } catch (error) {
      console.error('获取汉服作品失败:', error)
      throw error
    }
  },

  // 获取社区帖子
  async getPosts(limit = 20, offset = 0) {
    try {
      const result = await db.collection(config.collections.posts)
        .where({ status: 'published' })
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .skip(offset)
        .get()
      return result.data
    } catch (error) {
      console.error('获取帖子失败:', error)
      throw error
    }
  },

  // 创建帖子
  async createPost(postData: {
    userId: string
    title: string
    content: string
    images?: string[]
    type: string
    tags?: string[]
  }) {
    try {
      const result = await db.collection(config.collections.posts).add({
        ...postData,
        likes: 0,
        comments: 0,
        views: 0,
        isTop: false,
        status: 'published',
        createdAt: new Date(),
        updatedAt: new Date()
      })
      return result
    } catch (error) {
      console.error('创建帖子失败:', error)
      throw error
    }
  },

  // 点赞帖子
  async likePost(postId: string, userId: string) {
    try {
      // 这里应该实现防重复点赞逻辑
      const result = await db.collection(config.collections.posts)
        .doc(postId)
        .update({
          likes: db.command.inc(1)
        })
      return result
    } catch (error) {
      console.error('点赞失败:', error)
      throw error
    }
  }
}

export default app