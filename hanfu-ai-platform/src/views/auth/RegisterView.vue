<template>
  <MainLayout>
    <div class="register-container">
      <div class="register-content">
        <!-- 左侧艺术装饰 -->
        <div class="register-art">
          <div class="art-background">
            <div class="ink-wash"></div>
            <div class="floating-ribbon"></div>
          </div>
          <div class="art-text">
            <h2>加入汉韵云裳</h2>
            <p>开启您的汉服数字之旅</p>
          </div>
        </div>

        <!-- 右侧注册表单 -->
        <div class="register-form">
          <div class="form-header">
            <h1>创建账号</h1>
            <p>填写基本信息，开始体验AI汉服功能</p>
          </div>

          <t-form 
            ref="formRef" 
            :data="formData" 
            :rules="rules" 
            @submit="handleSubmit"
            class="register-form-content"
          >
            <t-form-item name="displayName">
              <t-input
                v-model="formData.displayName"
                placeholder="请输入昵称"
                size="large"
                clearable
              >
                <template #prefix-icon>
                  <User />
                </template>
              </t-input>
            </t-form-item>

            <t-form-item name="email">
              <t-input
                v-model="formData.email"
                placeholder="请输入邮箱地址"
                size="large"
                clearable
              >
                <template #prefix-icon>
                  <Mail />
                </template>
              </t-input>
            </t-form-item>

            <t-form-item name="password">
              <t-input
                v-model="formData.password"
                type="password"
                placeholder="请设置密码（至少6位）"
                size="large"
                clearable
              >
                <template #prefix-icon>
                  <Lock />
                </template>
              </t-input>
            </t-form-item>

            <t-form-item name="confirmPassword">
              <t-input
                v-model="formData.confirmPassword"
                type="password"
                placeholder="请确认密码"
                size="large"
                clearable
              >
                <template #prefix-icon>
                  <icon-lock />
                </template>
              </t-input>
            </t-form-item>

            <t-form-item name="agreement">
              <t-checkbox v-model="formData.agreement">
                我已阅读并同意
                <t-link theme="primary" href="/agreement" target="_blank">
                  《用户协议》
                </t-link>
                和
                <t-link theme="primary" href="/privacy" target="_blank">
                  《隐私政策》
                </t-link>
              </t-checkbox>
            </t-form-item>

            <t-form-item>
              <t-button
                theme="primary"
                variant="base"
                size="large"
                :loading="authStore.isLoading"
                type="submit"
                block
              >
                注册账号
              </t-button>
            </t-form-item>
          </t-form>

          <div class="form-footer">
            <span>已有账号？</span>
            <t-link theme="primary" @click="gotoLogin">
              立即登录
            </t-link>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import { User, Mail, Lock } from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref()

const formData = reactive({
  displayName: '',
  email: '',
  password: '',
  confirmPassword: '',
  agreement: false
})

const validatePasswordConfirm = (val: string) => {
  return val === formData.password
}

const rules = {
  displayName: [
    { required: true, message: '请输入昵称', type: 'error' },
    { min: 2, message: '昵称长度不能少于2位', type: 'error' },
    { max: 20, message: '昵称长度不能超过20位', type: 'error' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', type: 'error' },
    { email: true, message: '请输入有效的邮箱地址', type: 'error' }
  ],
  password: [
    { required: true, message: '请输入密码', type: 'error' },
    { min: 6, message: '密码长度不能少于6位', type: 'error' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', type: 'error' },
    { validator: validatePasswordConfirm, message: '两次输入的密码不一致', type: 'error' }
  ],
  agreement: [
    { validator: (val: boolean) => val, message: '请阅读并同意用户协议', type: 'error' }
  ]
}

const handleSubmit = async ({ validateResult }: { validateResult: boolean }) => {
  if (validateResult === true) {
    await authStore.registerWithEmail(
      formData.email,
      formData.password,
      formData.displayName
    )
    if (authStore.user) {
      MessagePlugin.success('注册成功！欢迎来到汉韵云裳')
      router.push('/')
    } else if (authStore.error) {
      MessagePlugin.error(authStore.error)
    }
  }
}

const gotoLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.register-container {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--hanfu-bg-primary) 0%, var(--hanfu-bg-secondary) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.register-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 1000px;
  width: 100%;
  background: var(--hanfu-bg-card);
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(139, 69, 19, 0.15);
  border: 2px solid var(--hanfu-border-light);
}

.register-art {
  position: relative;
  background: linear-gradient(135deg, var(--hanfu-accent) 0%, var(--hanfu-primary) 100%);
  padding: 60px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.art-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.1;
}

.ink-wash {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, var(--hanfu-secondary) 0%, transparent 70%);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: float 6s ease-in-out infinite;
}

.floating-ribbon {
  position: absolute;
  top: 40%;
  left: 30%;
  width: 60px;
  height: 100px;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 100"><path d="M30,10 C40,10 50,20 50,30 L50,80 C50,90 40,100 30,100 C20,100 10,90 10,80 L10,30 C10,20 20,10 30,10 Z" fill="%23ffffff" opacity="0.3"/></svg>') no-repeat center;
  animation: float 7s ease-in-out infinite alternate;
}

.art-text {
  position: relative;
  z-index: 2;
  text-align: center;
  color: white;
}

.art-text h2 {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 36px;
  font-weight: bold;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.art-text p {
  font-size: 16px;
  opacity: 0.9;
  font-style: italic;
}

.register-form {
  padding: 60px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.form-header {
  text-align: center;
  margin-bottom: 40px;
}

.form-header h1 {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 28px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
}

.form-header p {
  color: var(--hanfu-text-secondary);
  font-size: 14px;
}

.register-form-content {
  margin-bottom: 30px;
}

.form-footer {
  text-align: center;
}

.form-footer span {
  color: var(--hanfu-text-secondary);
  margin-right: 8px;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

@media (max-width: 768px) {
  .register-content {
    grid-template-columns: 1fr;
  }
  
  .register-art {
    display: none;
  }
  
  .register-form {
    padding: 40px 20px;
  }
}
</style>