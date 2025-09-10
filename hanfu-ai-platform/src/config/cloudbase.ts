// CloudBase 配置文件
export const cloudbaseConfig = {
  // 环境ID
  env: 'hanyun-1-2g8wxzk34eba8d6a',
  
  // 地域
  region: 'ap-shanghai',
  
  // 静态托管域名
  staticDomain: 'hanyun-1-2g8wxzk34eba8d6a-1370828368.tcloudbaseapp.com',
  
  // CDN域名
  cdnDomain: '6861-hanyun-1-2g8wxzk34eba8d6a-1370828368.tcb.qcloud.la',
  
  // 云函数配置
  functions: {
    auth: 'auth',
    aiService: 'ai-service',
    payment: 'payment'
  },
  
  // 数据库集合配置
  collections: {
    users: 'users',
    hanfuWorks: 'hanfu_works',
    posts: 'posts',
    comments: 'comments',
    aiRecords: 'ai_records',
    orders: 'orders',
    payments: 'payments',
    userPurchases: 'user_purchases'
  },
  
  // 存储配置
  storage: {
    bucket: '6861-hanyun-1-2g8wxzk34eba8d6a-1370828368',
    uploadPath: {
      avatars: 'avatars/',
      hanfuImages: 'hanfu-images/',
      userUploads: 'user-uploads/',
      aiResults: 'ai-results/'
    }
  }
}

// 开发环境配置
export const devConfig = {
  ...cloudbaseConfig,
  debug: true,
  timeout: 30000
}

// 生产环境配置
export const prodConfig = {
  ...cloudbaseConfig,
  debug: false,
  timeout: 10000
}

// 根据环境选择配置
export const config = process.env.NODE_ENV === 'production' ? prodConfig : devConfig