<template>
  <div class="upload-section">
    <div class="section-header">
      <h3>上传照片</h3>
      <p>选择一张清晰的现代人像照片</p>
    </div>

    <div v-if="!originalImage" class="upload-area">
      <t-upload
        action=""
        :auto-upload="false"
        :before-upload="handleBeforeUpload"
        accept="image/jpeg,image/png"
        :max="1"
        :show-file-list="false"
      >
        <template #trigger>
          <div class="upload-card">
            <div class="upload-icon">
              <t-icon name="upload" />
            </div>
            <p class="upload-text">点击或拖拽上传照片</p>
            <p class="upload-hint">支持 JPG、PNG 格式，最大 10MB</p>
          </div>
        </template>
      </t-upload>
    </div>

    <div v-else class="preview-area">
      <div class="image-preview">
        <img :src="originalImage" alt="上传的照片" class="preview-image" />
        <div class="preview-actions">
          <t-button variant="outline" @click="$emit('reupload')">
            <template #icon><t-icon name="refresh" /></template>
            重新上传
          </t-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MessagePlugin } from 'tdesign-vue-next'

defineProps<{
  originalImage: string
}>()

const emit = defineEmits<{
  (e: 'file-uploaded', imageData: string): void
  (e: 'reupload'): void
}>()

const handleBeforeUpload = (file: File) => {
  // 检查文件类型
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    MessagePlugin.error('请上传 JPG 或 PNG 格式的图片')
    return false
  }

  // 检查文件大小
  if (file.size > 10 * 1024 * 1024) {
    MessagePlugin.error('图片大小不能超过 10MB')
    return false
  }

  // 读取文件内容
  const reader = new FileReader()
  reader.onload = (e) => {
    const imageData = e.target?.result as string
    emit('file-uploaded', imageData)
  }
  reader.readAsDataURL(file)

  return false // 阻止自动上传
}
</script>

<style scoped>
.upload-section {
  background: var(--hanfu-bg-card);
  border-radius: 16px;
  padding: 24px;
  border: 1px solid var(--hanfu-border-light);
}

.section-header {
  margin-bottom: 20px;
}

.section-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--hanfu-text-primary);
  margin-bottom: 4px;
}

.section-header p {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.upload-area {
  text-align: center;
}

.upload-card {
  border: 2px dashed var(--hanfu-border-light);
  border-radius: 12px;
  padding: 40px 20px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.upload-card:hover {
  border-color: var(--hanfu-primary);
  background: var(--hanfu-bg-hover);
}

.upload-icon {
  font-size: 48px;
  color: var(--hanfu-text-secondary);
  margin-bottom: 16px;
}

.upload-text {
  font-size: 16px;
  font-weight: 500;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.upload-hint {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.preview-area {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.image-preview {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 12px;
}

.preview-actions {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}
</style>