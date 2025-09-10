<template>
  <div class="api-key-management">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>API密钥管理</span>
          <el-button type="primary" @click="refreshConfig">刷新配置</el-button>
        </div>
      </template>

      <div class="config-info" v-if="apiConfig">
        <el-descriptions title="当前配置信息" :column="2" border>
          <el-descriptions-item label="API基础URL">
            {{ apiConfig.baseURL }}
          </el-descriptions-item>
          <el-descriptions-item label="最后更新时间">
            {{ formatDate(apiConfig.updatedAt) }}
          </el-descriptions-item>
          <el-descriptions-item label="试穿模型">
            {{ apiConfig.models?.tryOn }}
          </el-descriptions-item>
          <el-descriptions-item label="焕活模型">
            {{ apiConfig.models?.imageToImage }}
          </el-descriptions-item>
          <el-descriptions-item label="生成模型">
            {{ apiConfig.models?.textToImage }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-divider>API密钥配置</el-divider>

      <el-form :model="keyForm" label-width="120px" class="key-form">
        <el-form-item label="试穿API密钥">
          <div class="key-input-group">
            <el-input
              v-model="keyForm.tryOnApiKey"
              type="password"
              placeholder="输入试穿功能的API密钥"
              show-password
              clearable
            />
            <el-tag 
              :type="apiConfig?.hasApiKeys?.tryOn ? 'success' : 'danger'"
              class="key-status"
            >
              {{ apiConfig?.hasApiKeys?.tryOn ? '已配置' : '未配置' }}
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item label="焕活API密钥">
          <div class="key-input-group">
            <el-input
              v-model="keyForm.enhanceApiKey"
              type="password"
              placeholder="输入焕活功能的API密钥"
              show-password
              clearable
            />
            <el-tag 
              :type="apiConfig?.hasApiKeys?.enhance ? 'success' : 'danger'"
              class="key-status"
            >
              {{ apiConfig?.hasApiKeys?.enhance ? '已配置' : '未配置' }}
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item label="生成API密钥">
          <div class="key-input-group">
            <el-input
              v-model="keyForm.generateApiKey"
              type="password"
              placeholder="输入生成功能的API密钥"
              show-password
              clearable
            />
            <el-tag 
              :type="apiConfig?.hasApiKeys?.generate ? 'success' : 'danger'"
              class="key-status"
            >
              {{ apiConfig?.hasApiKeys?.generate ? '已配置' : '未配置' }}
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="updateApiKeys" :loading="updating">
            更新API密钥
          </el-button>
          <el-button @click="resetForm">重置</el-button>
          <el-button type="info" @click="testConnection">测试连接</el-button>
        </el-form-item>
      </el-form>

      <el-divider>安全说明</el-divider>
      <el-alert
        title="安全提示"
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          <ul class="security-tips">
            <li>所有API密钥都会使用AES加密算法进行加密存储</li>
            <li>密钥传输过程中使用HTTPS协议保护</li>
            <li>建议定期更换API密钥以确保安全</li>
            <li>请妥善保管API密钥，不要在公开场所泄露</li>
            <li>当前使用的默认密钥：ms-bb4bb335-0137-4107-9af6-af4ffc707d8a</li>
          </ul>
        </template>
      </el-alert>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { request } from '@/api/request'

const apiConfig = ref(null)
const updating = ref(false)

const keyForm = ref({
  tryOnApiKey: '',
  enhanceApiKey: '',
  generateApiKey: ''
})

// 获取API配置
const getApiConfig = async () => {
  try {
    const response = await request.post('/ai-service', {
      action: 'get_api_config'
    })
    
    if (response.data.success) {
      apiConfig.value = response.data.data
    } else {
      ElMessage.error('获取API配置失败：' + response.data.message)
    }
  } catch (error) {
    console.error('获取API配置失败:', error)
    ElMessage.error('获取API配置失败')
  }
}

// 更新API密钥
const updateApiKeys = async () => {
  // 检查是否有输入
  const hasInput = keyForm.value.tryOnApiKey || 
                   keyForm.value.enhanceApiKey || 
                   keyForm.value.generateApiKey

  if (!hasInput) {
    ElMessage.warning('请至少输入一个API密钥')
    return
  }

  try {
    await ElMessageBox.confirm(
      '确定要更新API密钥吗？更新后将立即生效。',
      '确认更新',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    updating.value = true

    const updateData = {}
    if (keyForm.value.tryOnApiKey) {
      updateData.tryOnApiKey = keyForm.value.tryOnApiKey
    }
    if (keyForm.value.enhanceApiKey) {
      updateData.enhanceApiKey = keyForm.value.enhanceApiKey
    }
    if (keyForm.value.generateApiKey) {
      updateData.generateApiKey = keyForm.value.generateApiKey
    }

    const response = await request.post('/ai-service', {
      action: 'update_api_keys',
      data: updateData
    })

    if (response.data.success) {
      ElMessage.success('API密钥更新成功')
      resetForm()
      await getApiConfig() // 刷新配置
    } else {
      ElMessage.error('更新失败：' + response.data.message)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('更新API密钥失败:', error)
      ElMessage.error('更新API密钥失败')
    }
  } finally {
    updating.value = false
  }
}

// 重置表单
const resetForm = () => {
  keyForm.value = {
    tryOnApiKey: '',
    enhanceApiKey: '',
    generateApiKey: ''
  }
}

// 刷新配置
const refreshConfig = async () => {
  await getApiConfig()
  ElMessage.success('配置已刷新')
}

// 测试连接
const testConnection = async () => {
  try {
    // 这里可以调用一个测试API连接的接口
    ElMessage.info('连接测试功能开发中...')
  } catch (error) {
    console.error('测试连接失败:', error)
    ElMessage.error('测试连接失败')
  }
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知'
  return new Date(dateString).toLocaleString('zh-CN')
}

onMounted(() => {
  getApiConfig()
})
</script>

<style scoped>
.api-key-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.config-info {
  margin-bottom: 20px;
}

.key-form {
  max-width: 600px;
}

.key-input-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.key-input-group .el-input {
  flex: 1;
}

.key-status {
  min-width: 60px;
  text-align: center;
}

.security-tips {
  margin: 0;
  padding-left: 20px;
}

.security-tips li {
  margin-bottom: 5px;
  line-height: 1.5;
}

.el-divider {
  margin: 30px 0 20px 0;
}
</style>