/**
 * 管理员账号初始化脚本
 * 用于本地测试或部署后的初始化操作
 */

const { main } = require('./index.js')

// 模拟云函数环境
const mockContext = {
  TENCENTCLOUD_RUNENV: 'your-env-id' // 替换为实际的环境ID
}

async function initializeSystem() {
  console.log('🚀 开始初始化汉服AI平台...')
  
  try {
    // 1. 检查是否已有管理员
    console.log('📋 检查现有管理员账号...')
    const checkResult = await main({ action: 'check_admin' }, mockContext)
    
    if (checkResult.success) {
      if (checkResult.data.adminExists) {
        console.log(`✅ 发现 ${checkResult.data.adminCount} 个管理员账号:`)
        checkResult.data.admins.forEach(admin => {
          console.log(`   - ${admin.username} (${admin.nickname})`)
        })
      } else {
        console.log('❌ 未发现管理员账号，将创建默认管理员...')
        
        // 2. 创建默认管理员
        const createAdminResult = await main({
          action: 'create_admin',
          data: {
            username: 'admin',
            password: 'admin123',
            nickname: '系统管理员',
            email: 'admin@hanfu.ai'
          }
        }, mockContext)
        
        if (createAdminResult.success) {
          console.log('✅ 管理员账号创建成功!')
          console.log(`   用户名: ${createAdminResult.data.username}`)
          console.log(`   密码: admin123`)
          console.log(`   昵称: ${createAdminResult.data.nickname}`)
        } else {
          console.error('❌ 创建管理员失败:', createAdminResult.message)
        }
      }
    }
    
    // 3. 初始化系统配置
    console.log('⚙️ 初始化系统配置...')
    const configResult = await main({ action: 'init_config' }, mockContext)
    
    if (configResult.success) {
      console.log('✅ 系统配置初始化成功!')
      console.log(`   AI配置ID: ${configResult.data.aiConfigId}`)
      console.log(`   总配置数: ${configResult.data.totalConfigs}`)
    } else {
      if (configResult.message.includes('已存在')) {
        console.log('ℹ️ 系统配置已存在，跳过初始化')
      } else {
        console.error('❌ 系统配置初始化失败:', configResult.message)
      }
    }
    
    console.log('\n🎉 汉服AI平台初始化完成!')
    console.log('📝 默认管理员信息:')
    console.log('   登录地址: /admin')
    console.log('   用户名: admin')
    console.log('   密码: admin123')
    console.log('\n⚠️  请登录后立即修改管理员密码!')
    
  } catch (error) {
    console.error('💥 初始化过程中发生错误:', error)
  }
}

// 运行初始化
if (require.main === module) {
  initializeSystem()
}

module.exports = { initializeSystem }