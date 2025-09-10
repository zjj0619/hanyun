// AI模型配置类型定义
export interface AIModelConfig {
  apiKey: string
  baseURL: string
  models: {
    textToImage: string
    imageToImage: string
    chat: string
  }
  updatedAt?: string
  updatedBy?: string
}

// AI处理记录类型
export interface AIRecord {
  id?: string
  userId: string
  type: 'tryOn' | 'enhance' | 'generate' | 'chat'
  modelImage?: string
  clothesImage?: string
  originalImage?: string
  resultImage?: string
  prompt?: string
  style?: string
  enhanceType?: string
  messages?: any[]
  response?: string
  parameters?: Record<string, any>
  processingTime: number
  costPoints: number
  createdAt: string
  updatedAt: string
}

// AI处理请求参数
export interface AITryOnParams {
  modelImage: string
  clothesImage: string
  parameters?: {
    prompt?: string
    size?: string
    style?: string
  }
}

export interface AIEnhanceParams {
  image: string
  type: string
  parameters?: {
    prompt?: string
    size?: string
  }
}

export interface AIGenerateParams {
  prompt: string
  style?: string
  parameters?: {
    size?: string
    style?: string
  }
}

export interface AIChatParams {
  messages: any[]
  temperature?: number
  max_tokens?: number
}

// AI处理结果
export interface AIProcessResult {
  success: boolean
  resultUrl?: string
  response?: string
  processingTime: number
  error?: string
}