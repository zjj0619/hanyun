<template>
  <div class="ai-config-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>AI模型配置管理</span>
          <el-button type="primary" @click="testConnection">测试连接</el-button>
        </div>
      </template>

      <el-form :model="form" label-width="120px">
        <el-form-item label="API Key">
          <el-input v-model="form.apiKey" type="password" show-password placeholder="请输入魔塔社区API Key" />
        </el-form-item>

        <el-form-item label="API Base URL">
          <el-input v-model="form.baseURL" placeholder="https://api.mofangai.com/v1" />
        </el-form-item>

        <el-divider>模型配置</el-divider>

        <el-form-item label="文生图模型">
          <el-input v-model="form.models.textToImage" placeholder="Qwen/Qwen-Image" />
        </el-form-item>

        <el-form-item label="图生图模型">
          <el-input v-model="form.models.imageToImage" placeholder="Qwen/Qwen-Image-Edit" />
        </el-form-item>

        <el-form-item label="问答模型">
          <el-input v-model="form.models.chat" placeholder="ZhipuAI/GLM-4.5" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="saveConfig">保存配置</el-button>
          <el-button @click="resetConfig">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="mt-4">
      <template #header>
        <span>连接测试结果</span>
      </template>
      <div v-if="testResult">
        <el-alert :type="testResult.connected ? 'success' : 'error'" :title="testResult.message" />
      </div>
      <div v-else>
        <el-alert title="点击测试连接按钮验证配置" type="info" />
      </div>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { aiConfigApi } from '@/api/admin'
import type { AIModelConfig } from '@/types/ai'

const form = ref<AIModelConfig>({
  apiKey: '',
  baseURL: 'https://api-inference.modelscope.cn',
  models: {
    textToImage: 'Qwen/Qwen-Image',
    imageToImage: 'Qwen/Qwen-Image-Edit',
    chat: 'ZhipuAI/GLM-4.5'
  }
})

const testResult = ref<{ connected: boolean; message: string } | null>(null)

// 加载配置
const loadConfig = async () => {
  try {
    const response = await aiConfigApi.getAIModelConfig()
    if (response.data) {
      form.value = response.data
    }
  } catch (error) {
    console.error('加载配置失败:', error)
    ElMessage.error('加载配置失败')
  }
}

// 保存配置
const saveConfig = async () => {
  try {
    await aiConfigApi.updateAIModelConfig(form.value)
    ElMessage.success('配置保存成功')
  } catch (error) {
    console.error('保存配置失败:', error)
    ElMessage.error('保存配置失败')
  }
}

// 测试连接
const testConnection = async () => {
  try {
    const response = await aiConfigApi.testAIConnection()
    testResult.value = response.data
    if (response.data.connected) {
      ElMessage.success('连接测试成功')
    } else {
      ElMessage.error('连接测试失败: ' + response.data.message)
    }
  } catch (error) {
    console.error('测试连接失败:', error)
    ElMessage.error('测试连接失败')
  }
}

// 重置配置
const resetConfig = () => {
  ElMessageBox.confirm('确定要重置为默认配置吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    form.value = {
      apiKey: '',
      baseURL: 'https://api-inference.modelscope.cn',
      models: {
        textToImage: 'Qwen/Qwen-Image',
        imageToImage: 'Qwen/Qwen-Image-Edit',
        chat: 'ZhipuAI/GLM-4.5'
      }
    }
    ElMessage.success('已重置为默认配置')
  })
}

onMounted(() => {
  loadConfig()
})
</script>

<style scoped>
.ai-config-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mt-4 {
  margin-top: 20px;
}
</style>