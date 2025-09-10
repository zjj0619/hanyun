const cloudbase = require('@cloudbase/node-sdk')

/**
 * 初始化管理员账号云函数
 * 用于创建默认管理员账号和初始化系统配置
 */
exports.main = async (event, context) => {
  const app = cloudbase.init({
    env: context.TENCENTCLOUD_RUNENV
  })
  
  const db = app.database()
  const { action, data } = event
  
  try {
    switch (action) {
      case 'create_admin':
        return await createDefaultAdmin(db, data)
      case 'init_config':
        return await initSystemConfig(db)
      case 'check_admin':
        return await checkAdminExists(db)
      default:
        return { success: false, message: '无效的操作类型' }
    }
  } catch (error) {
    console.error('初始化云函数错误:', error)
    return { success: false, message: '服务器内部错误', error: error.message }
  }
}

// 创建默认管理员账号
async function createDefaultAdmin(db, data) {
  try {
    const { username = 'admin', password = 'admin123', nickname = '系统管理员', email = 'admin@hanfu.ai' } = data || {}
    
    // 检查管理员是否已存在
    const existingAdmin = await db.collection('users').where({
      username: username,
      isAdmin: true
    }).get()
    
    if (existingAdmin.data && existingAdmin.data.length > 0) {
      return {
        success: false,
        message: '管理员账号已存在',
        data: {
          adminId: existingAdmin.data[0]._id,
          username: existingAdmin.data[0].username
        }
      }
    }
    
    // 创建管理员账号
    const adminData = {
      username: username,
      password: password, // 实际生产环境中应该加密存储
      nickname: nickname,
      email: email,
      phone: '',
      avatar: '',
      isAdmin: true,
      status: 'active',
      permissions: ['*'], // 管理员拥有所有权限
      vipLevel: 'admin',
      points: 0,
      balance: 0,
      createTime: new Date(),
      updateTime: new Date(),
      lastLoginTime: null
    }
    
    const result = await db.collection('users').add(adminData)
    
    return {
      success: true,
      message: '管理员账号创建成功',
      data: {
        adminId: result.id,
        username: username,
        nickname: nickname
      }
    }
  } catch (error) {
    console.error('创建管理员失败:', error)
    return { success: false, message: '创建管理员失败', error: error.message }
  }
}

// 初始化系统配置
async function initSystemConfig(db) {
  try {
    // 检查AI模型配置是否已存在
    const existingConfig = await db.collection('system_config').where({
      key: 'ai_model_config'
    }).get()
    
    if (existingConfig.data && existingConfig.data.length > 0) {
      return {
        success: false,
        message: 'AI模型配置已存在',
        data: existingConfig.data[0].value
      }
    }
    
    // 创建默认AI模型配置
    const defaultAIConfig = {
      key: 'ai_model_config',
      value: {
        apiKey: '',
        baseURL: 'https://api-inference.modelscope.cn',
        models: {
          textToImage: 'Qwen/Qwen-Image',
          imageToImage: 'Qwen/Qwen-Image-Edit',
          chat: 'ZhipuAI/GLM-4.5'
        },
        updatedAt: new Date().toISOString(),
        updatedBy: 'system'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const configResult = await db.collection('system_config').add(defaultAIConfig)
    
    // 创建其他系统配置
    const systemConfigs = [
      {
        key: 'site_settings',
        value: {
          siteName: '汉韵云裳汉服AI平台',
          siteDescription: '传承千年汉服文化，体验智能AI科技',
          logo: '',
          favicon: '',
          contactEmail: 'support@hanfu.ai',
          icp: '',
          footerText: '© 2025 汉韵云裳. All rights reserved.'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        key: 'payment_settings',
        value: {
          wechatPay: {
            enabled: false,
            appId: '',
            mchId: '',
            key: '',
            notifyUrl: ''
          },
          alipay: {
            enabled: false,
            appId: '',
            privateKey: '',
            publicKey: '',
            notifyUrl: ''
          }
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
    
    // 批量插入系统配置
    const insertPromises = systemConfigs.map(config => 
      db.collection('system_config').add(config)
    )
    
    await Promise.all(insertPromises)
    
    return {
      success: true,
      message: '系统配置初始化成功',
      data: {
        aiConfigId: configResult.id,
        totalConfigs: systemConfigs.length + 1
      }
    }
  } catch (error) {
    console.error('初始化系统配置失败:', error)
    return { success: false, message: '初始化系统配置失败', error: error.message }
  }
}

// 检查管理员是否存在
async function checkAdminExists(db) {
  try {
    const admins = await db.collection('users').where({
      isAdmin: true,
      status: 'active'
    }).get()
    
    return {
      success: true,
      message: '查询成功',
      data: {
        adminExists: admins.data.length > 0,
        adminCount: admins.data.length,
        admins: admins.data.map(admin => ({
          id: admin._id,
          username: admin.username,
          nickname: admin.nickname,
          email: admin.email,
          createTime: admin.createTime
        }))
      }
    }
  } catch (error) {
    console.error('检查管理员失败:', error)
    return { success: false, message: '检查管理员失败', error: error.message }
  }
}