const cloudbase = require('@cloudbase/node-sdk')
const axios = require('axios')
const crypto = require('crypto')

// 初始化 CloudBase
const app = cloudbase.init({
  env: cloudbase.SYMBOL_CURRENT_ENV
})
const db = app.database()

// 加密密钥
const ENCRYPT_KEY = 'hanfu-ai-platform-secret-key-2024';

// 加密函数
function encrypt(text) {
  const cipher = crypto.createCipher('aes192', ENCRYPT_KEY);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

// 解密函数
function decrypt(encrypted) {
  const decipher = crypto.createDecipher('aes192', ENCRYPT_KEY);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

// 默认模型配置
const DEFAULT_MODEL_CONFIG = {
  tryOnApiKey: '',
  enhanceApiKey: '',
  generateApiKey: '',
  baseURL: 'https://api-inference.modelscope.cn',
  models: {
    textToImage: 'Qwen/Qwen-Image',
    imageToImage: 'Qwen/Qwen-Image-Edit',
    tryOn: 'damo/cv_unet_person-image-cartoon_compound-models'
  }
}

// 获取模型配置
async function getModelConfig() {
  try {
    const result = await db.collection('ai_config').doc('model_config').get()
    if (result.data.length > 0) {
      const config = result.data[0]
      // 解密API密钥
      if (config.tryOnApiKey) {
        config.tryOnApiKey = decrypt(config.tryOnApiKey)
      }
      if (config.enhanceApiKey) {
        config.enhanceApiKey = decrypt(config.enhanceApiKey)
      }
      if (config.generateApiKey) {
        config.generateApiKey = decrypt(config.generateApiKey)
      }
      return config
    }
    return DEFAULT_MODEL_CONFIG
  } catch (error) {
    console.log('获取模型配置失败，使用默认配置:', error)
    return DEFAULT_MODEL_CONFIG
  }
}

// 初始化AI配置
async function initAIConfig() {
  try {
    const defaultApiKey = 'ms-bb4bb335-0137-4107-9af6-af4ffc707d8a'
    const config = {
      tryOnApiKey: encrypt(defaultApiKey),
      enhanceApiKey: encrypt(defaultApiKey),
      generateApiKey: encrypt(defaultApiKey),
      baseURL: 'https://api-inference.modelscope.cn',
      models: {
        textToImage: 'Qwen/Qwen-Image',
        imageToImage: 'Qwen/Qwen-Image-Edit',
        tryOn: 'damo/cv_unet_person-image-cartoon_compound-models'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    await db.collection('ai_config').doc('model_config').set(config)
    return { success: true, message: 'AI配置初始化成功' }
  } catch (error) {
    console.error('初始化AI配置失败:', error)
    return { success: false, message: '初始化AI配置失败' }
  }
}

// 更新API密钥
async function updateApiKeys(data) {
  try {
    const { tryOnApiKey, enhanceApiKey, generateApiKey } = data
    const updateData = {
      updatedAt: new Date()
    }
    
    if (tryOnApiKey) {
      updateData.tryOnApiKey = encrypt(tryOnApiKey)
    }
    if (enhanceApiKey) {
      updateData.enhanceApiKey = encrypt(enhanceApiKey)
    }
    if (generateApiKey) {
      updateData.generateApiKey = encrypt(generateApiKey)
    }
    
    await db.collection('ai_config').doc('model_config').update(updateData)
    return { success: true, message: 'API密钥更新成功' }
  } catch (error) {
    console.error('更新API密钥失败:', error)
    return { success: false, message: '更新API密钥失败' }
  }
}

// 获取API配置（不包含密钥）
async function getApiConfig() {
  try {
    const result = await db.collection('ai_config').doc('model_config').get()
    if (result.data.length > 0) {
      const config = result.data[0]
      return {
        success: true,
        data: {
          baseURL: config.baseURL,
          models: config.models,
          hasApiKeys: {
            tryOn: !!config.tryOnApiKey,
            enhance: !!config.enhanceApiKey,
            generate: !!config.generateApiKey
          },
          updatedAt: config.updatedAt
        }
      }
    }
    return { success: false, message: '配置不存在' }
  } catch (error) {
    console.error('获取API配置失败:', error)
    return { success: false, message: '获取API配置失败' }
  }
}

// AI试穿功能
async function handleTryOn(data) {
  try {
    const { userId, modelImage, clothesImage } = data
    
    if (!userId || !modelImage || !clothesImage) {
      return {
        success: false,
        code: 400,
        message: '缺少必要参数: userId, modelImage, clothesImage'
      }
    }

    const config = await getModelConfig()
    const apiKey = config.tryOnApiKey || 'ms-bb4bb335-0137-4107-9af6-af4ffc707d8a'

    // 模拟AI试穿处理
    const startTime = Date.now()
    
    try {
      const response = await axios.post(`${config.baseURL}/images/edit`, {
        model: config.models.tryOn,
        input: {
          image: modelImage,
          mask: clothesImage,
          prompt: "汉服试穿效果"
        }
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      })

      const processingTime = Date.now() - startTime
      const resultImage = response.data?.output?.image || `result_${Date.now()}.jpg`

      // 保存AI处理记录
      const record = {
        userId,
        type: 'tryOn',
        originalImage: modelImage,
        clothesImage,
        resultImage,
        parameters: { model: config.models.tryOn },
        processingTime,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('ai_records').add(record)

      return {
        success: true,
        code: 200,
        data: {
          resultImage,
          processingTime,
          recordId: record._id
        },
        message: 'AI试穿处理成功'
      }

    } catch (apiError) {
      console.log('AI API调用失败，使用模拟结果:', apiError.message)
      
      // 使用模拟结果
      const processingTime = Date.now() - startTime
      const resultImage = `mock_tryon_${Date.now()}.jpg`

      const record = {
        userId,
        type: 'tryOn',
        originalImage: modelImage,
        clothesImage,
        resultImage,
        parameters: { model: config.models.tryOn, mock: true },
        processingTime,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('ai_records').add(record)

      return {
        success: true,
        code: 200,
        data: {
          resultImage,
          processingTime,
          recordId: record._id,
          mock: true
        },
        message: 'AI试穿处理成功（模拟结果）'
      }
    }

  } catch (error) {
    console.error('AI试穿处理失败:', error)
    return {
      success: false,
      code: 500,
      message: '服务器内部错误'
    }
  }
}

// AI焕活功能
async function handleEnhance(data) {
  try {
    const { userId, originalImage, enhanceType = 'quality' } = data
    
    if (!userId || !originalImage) {
      return {
        success: false,
        code: 400,
        message: '缺少必要参数: userId, originalImage'
      }
    }

    const config = await getModelConfig()
    const apiKey = config.enhanceApiKey || 'ms-bb4bb335-0137-4107-9af6-af4ffc707d8a'
    const startTime = Date.now()

    try {
      const response = await axios.post(`${config.baseURL}/images/enhance`, {
        model: config.models.imageToImage,
        input: {
          image: originalImage,
          enhance_type: enhanceType
        }
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      })

      const processingTime = Date.now() - startTime
      const resultImage = response.data?.output?.image || `enhanced_${Date.now()}.jpg`

      const record = {
        userId,
        type: 'enhance',
        originalImage,
        resultImage,
        parameters: { enhanceType, model: config.models.imageToImage },
        processingTime,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('ai_records').add(record)

      return {
        success: true,
        code: 200,
        data: {
          resultImage,
          processingTime,
          recordId: record._id
        },
        message: 'AI焕活处理成功'
      }

    } catch (apiError) {
      console.log('AI API调用失败，使用模拟结果:', apiError.message)
      
      const processingTime = Date.now() - startTime
      const resultImage = `mock_enhanced_${Date.now()}.jpg`

      const record = {
        userId,
        type: 'enhance',
        originalImage,
        resultImage,
        parameters: { enhanceType, model: config.models.imageToImage, mock: true },
        processingTime,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('ai_records').add(record)

      return {
        success: true,
        code: 200,
        data: {
          resultImage,
          processingTime,
          recordId: record._id,
          mock: true
        },
        message: 'AI焕活处理成功（模拟结果）'
      }
    }

  } catch (error) {
    console.error('AI焕活处理失败:', error)
    return {
      success: false,
      code: 500,
      message: '服务器内部错误'
    }
  }
}

// AI生成功能
async function handleGenerate(data) {
  try {
    const { userId, prompt, style = 'hanfu', size = '512x512' } = data
    
    if (!userId || !prompt) {
      return {
        success: false,
        code: 400,
        message: '缺少必要参数: userId, prompt'
      }
    }

    const config = await getModelConfig()
    const apiKey = config.generateApiKey || 'ms-bb4bb335-0137-4107-9af6-af4ffc707d8a'
    const startTime = Date.now()

    try {
      const response = await axios.post(`${config.baseURL}/images/generate`, {
        model: config.models.textToImage,
        input: {
          prompt: `${prompt}, ${style} style, high quality`,
          size
        }
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      })

      const processingTime = Date.now() - startTime
      const resultImage = response.data?.output?.image || `generated_${Date.now()}.jpg`

      const record = {
        userId,
        type: 'generate',
        prompt,
        resultImage,
        parameters: { style, size, model: config.models.textToImage },
        processingTime,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('ai_records').add(record)

      return {
        success: true,
        code: 200,
        data: {
          resultImage,
          processingTime,
          recordId: record._id
        },
        message: 'AI生成处理成功'
      }

    } catch (apiError) {
      console.log('AI API调用失败，使用模拟结果:', apiError.message)
      
      const processingTime = Date.now() - startTime
      const resultImage = `mock_generated_${Date.now()}.jpg`

      const record = {
        userId,
        type: 'generate',
        prompt,
        resultImage,
        parameters: { style, size, model: config.models.textToImage, mock: true },
        processingTime,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('ai_records').add(record)

      return {
        success: true,
        code: 200,
        data: {
          resultImage,
          processingTime,
          recordId: record._id,
          mock: true
        },
        message: 'AI生成处理成功（模拟结果）'
      }
    }

  } catch (error) {
    console.error('AI生成处理失败:', error)
    return {
      success: false,
      code: 500,
      message: '服务器内部错误'
    }
  }
}

// 保存作品
async function handleSaveWork(data) {
  try {
    const { userId, title, description, images, tags = [], category = 'hanfu' } = data
    
    if (!userId || !title || !images || images.length === 0) {
      return {
        success: false,
        code: 400,
        message: '缺少必要参数: userId, title, images'
      }
    }

    const work = {
      userId,
      title,
      description: description || '',
      images,
      tags,
      category,
      dynasty: '',
      likes: 0,
      views: 0,
      comments: 0,
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const result = await db.collection('hanfu_works').add(work)

    return {
      success: true,
      code: 200,
      data: {
        workId: result.id,
        ...work
      },
      message: '作品保存成功'
    }

  } catch (error) {
    console.error('保存作品失败:', error)
    return {
      success: false,
      code: 500,
      message: '服务器内部错误'
    }
  }
}

// AI问答功能
async function handleChat(data) {
  try {
    const { userId, message, context = [] } = data
    
    if (!userId || !message) {
      return {
        success: false,
        code: 400,
        message: '缺少必要参数: userId, message'
      }
    }

    // 模拟AI回复
    const responses = [
      '汉服是中华民族的传统服装，具有深厚的文化内涵。',
      '根据您的描述，我建议选择明制汉服，它的特点是...',
      '这个搭配很不错！您可以考虑添加一些传统配饰。',
      '关于汉服的穿着，需要注意礼仪和场合的搭配。'
    ]
    
    const response = responses[Math.floor(Math.random() * responses.length)]

    const record = {
      userId,
      type: 'chat',
      prompt: message,
      response,
      context,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    await db.collection('ai_records').add(record)

    return {
      success: true,
      code: 200,
      data: {
        response,
        recordId: record._id
      },
      message: 'AI问答成功'
    }

  } catch (error) {
    console.error('AI问答失败:', error)
    return {
      success: false,
      code: 500,
      message: '服务器内部错误'
    }
  }
}

// 主函数
exports.main = async (event, context) => {
  try {
    const { action, data } = event
    let result

    switch (action) {
      case 'try_on':
        result = await handleTryOn(data)
        break
      case 'enhance':
        result = await handleEnhance(data)
        break
      case 'generate':
        result = await handleGenerate(data)
        break
      case 'save_work':
        result = await handleSaveWork(data)
        break
      case 'chat':
        result = await handleChat(data)
        break
      case 'init_config':
        result = await initAIConfig()
        break
      case 'update_api_keys':
        result = await updateApiKeys(data)
        break
      case 'get_api_config':
        result = await getApiConfig()
        break
      default:
        result = {
          success: false,
          code: 400,
          message: '未知的操作类型'
        }
    }

    return {
      success: result.success !== false,
      code: result.code || 200,
      data: result.data || null,
      message: result.message || '操作成功',
      timestamp: new Date().toISOString()
    }

  } catch (error) {
    console.error('云函数执行失败:', error)
    return {
      success: false,
      code: 500,
      data: null,
      message: '服务器内部错误',
      timestamp: new Date().toISOString()
    }
  }
}