<template>
  <div class="init-container">
    <el-card class="init-card">
      <template #header>
        <div class="card-header">
          <h2>汉服AI平台系统初始化</h2>
          <p>请完成系统初始化配置</p>
        </div>
      </template>

      <!-- 系统状态检查 -->
      <div class="init-step" v-if="currentStep === 'check'">
        <h3>系统状态检查</h3>
        <el-button type="primary" @click="checkSystemStatus" :loading="loading">
          检查系统状态
        </el-button>
        
        <div v-if="systemStatus" class="status-info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="系统状态">
              <el-tag :type="systemStatus.systemInitialized ? 'success' : 'warning'">
                {{ systemStatus.systemInitialized ? '已初始化' : '未初始化' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="管理员数量">{{ systemStatus.adminCount }}</el-descriptions-item>
            <el-descriptions-item label="配置数量">{{ systemStatus.configCount }}</el-descriptions-item>
            <el-descriptions-item label="用户总数">{{ systemStatus.userCount }}</el-descriptions-item>
          </el-descriptions>
          
          <div v-if="systemStatus.admins && systemStatus.admins.length > 0" class="admin-list">
            <h4>现有管理员：</h4>
            <el-table :data="systemStatus.admins" size="small">
              <el-table-column prop="username" label="用户名" />
              <el-table-column prop="nickname" label="昵称" />
              <el-table-column prop="email" label="邮箱" />
              <el-table-column prop="createTime" label="创建时间" />
            </el-table>
          </div>
          
          <div class="step-actions">
            <el-button v-if="!systemStatus.systemInitialized" type="primary" @click="currentStep = 'init'">
              开始初始化
            </el-button>
            <el-button v-else type="success" @click="currentStep = 'admin'">
              添加管理员
            </el-button>
          </div>
        </div>
      </div>

      <!-- 系统初始化 -->
      <div class="init-step" v-if="currentStep === 'init'">
        <h3>系统初始化</h3>
        <p>将创建默认管理员账号和系统配置</p>
        
        <el-alert type="info" :closable="false">
          <p>将会创建以下内容：</p>
          <ul>
            <li>默认管理员账号 (用户名: admin, 密码: admin123)</li>
            <li>AI模型配置 (默认使用ModelScope接口)</li>
            <li>基础系统设置</li>
          </ul>
        </el-alert>
        
        <div class="step-actions">
          <el-button @click="currentStep = 'check'">返回</el-button>
          <el-button type="primary" @click="initializeSystem" :loading="loading">
            确认初始化
          </el-button>
        </div>
      </div>

      <!-- 管理员创建 -->
      <div class="init-step" v-if="currentStep === 'admin'">
        <h3>创建管理员账号</h3>
        
        <el-form :model="adminForm" label-width="100px" ref="adminFormRef">
          <el-form-item label="用户名" required>
            <el-input v-model="adminForm.username" placeholder="请输入管理员用户名" />
          </el-form-item>
          <el-form-item label="密码" required>
            <el-input v-model="adminForm.password" type="password" placeholder="请输入管理员密码" />
          </el-form-item>
          <el-form-item label="昵称">
            <el-input v-model="adminForm.nickname" placeholder="请输入管理员昵称" />
          </el-form-item>
          <el-form-item label="邮箱">
            <el-input v-model="adminForm.email" type="email" placeholder="请输入管理员邮箱" />
          </el-form-item>
        </el-form>
        
        <div class="step-actions">
          <el-button @click="currentStep = 'check'">返回</el-button>
          <el-button type="primary" @click="createAdmin" :loading="loading">
            创建管理员
          </el-button>
        </div>
      </div>

      <!-- 完成 -->
      <div class="init-step" v-if="currentStep === 'complete'">
        <div class="complete-info">
          <el-result icon="success" title="初始化完成！" sub-title="系统已成功初始化，您可以开始使用">
            <template #extra>
              <el-button type="primary" @click="goToLogin">前往登录</el-button>
              <el-button @click="currentStep = 'check'">重新检查</el-button>
            </template>
          </el-result>
          
          <div v-if="initResult" class="init-result">
            <h4>初始化结果：</h4>
            <el-alert type="success" :closable="false">
              <p><strong>管理员信息：</strong></p>
              <p>用户名: {{ initResult.admin?.username || 'admin' }}</p>
              <p>密码: admin123</p>
              <p>昵称: {{ initResult.admin?.nickname || '系统管理员' }}</p>
              <p class="warning-text">⚠️ 请登录后立即修改密码！</p>
            </el-alert>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import { request } from '@/utils/request'

const router = useRouter()

const currentStep = ref('check') // check, init, admin, complete
const loading = ref(false)
const systemStatus = ref<any>(null)
const initResult = ref<any>(null)

const adminForm = reactive({
  username: '',
  password: '',
  nickname: '系统管理员',
  email: 'admin@hanfu.ai'
})

// 检查系统状态
const checkSystemStatus = async () => {
  loading.value = true
  try {
    const response = await request.get('/admin/system/check')
    systemStatus.value = response.data
    ElMessage.success('系统状态检查完成')
  } catch (error) {
    ElMessage.error('检查系统状态失败')
    console.error('检查系统状态失败:', error)
  } finally {
    loading.value = false
  }
}

// 初始化系统
const initializeSystem = async () => {
  loading.value = true
  try {
    const response = await request.post('/admin/system/init', {
      forceInit: false
    })
    
    if (response.success) {
      initResult.value = {
        admin: {
          username: 'admin',
          nickname: '系统管理员'
        }
      }
      currentStep.value = 'complete'
      ElMessage.success('系统初始化成功！')
    } else {
      ElMessage.error(response.message || '系统初始化失败')
    }
  } catch (error) {
    ElMessage.error('系统初始化失败')
    console.error('系统初始化失败:', error)
  } finally {
    loading.value = false
  }
}

// 创建管理员
const createAdmin = async () => {
  if (!adminForm.username || !adminForm.password) {
    ElMessage.warning('请填写用户名和密码')
    return
  }
  
  loading.value = true
  try {
    const response = await request.post('/admin/system/create-admin', adminForm)
    
    if (response.success) {
      initResult.value = {
        admin: response.data
      }
      currentStep.value = 'complete'
      ElMessage.success('管理员创建成功！')
    } else {
      ElMessage.error(response.message || '创建管理员失败')
    }
  } catch (error) {
    ElMessage.error('创建管理员失败')
    console.error('创建管理员失败:', error)
  } finally {
    loading.value = false
  }
}

// 前往登录
const goToLogin = () => {
  router.push('/login')
}

// 页面加载时自动检查系统状态
checkSystemStatus()
</script>

<style scoped>
.init-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.init-card {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
}

.card-header {
  text-align: center;
}

.card-header h2 {
  margin: 0 0 8px 0;
  color: #303133;
}

.card-header p {
  margin: 0;
  color: #909399;
}

.init-step {
  padding: 20px 0;
}

.init-step h3 {
  margin-bottom: 20px;
  color: #303133;
}

.status-info {
  margin-top: 20px;
}

.admin-list {
  margin: 20px 0;
}

.admin-list h4 {
  margin-bottom: 10px;
}

.step-actions {
  margin-top: 30px;
  text-align: center;
}

.step-actions .el-button + .el-button {
  margin-left: 12px;
}

.complete-info {
  text-align: center;
}

.init-result {
  margin-top: 20px;
  text-align: left;
}

.warning-text {
  color: #e6a23c;
  font-weight: bold;
}

.el-alert ul {
  margin: 10px 0;
  padding-left: 20px;
}

.el-alert li {
  margin: 5px 0;
}
</style>