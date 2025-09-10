<template>
  <MainLayout>
    <div class="login-container">
      <div class="login-content">
        <!-- 左侧艺术装饰 -->
        <div class="login-art">
          <div class="art-background">
            <div class="ink-wash"></div>
            <div class="floating-hanfu"></div>
          </div>
          <div class="art-text">
            <h2>汉韵云裳</h2>
            <p>穿越千年，遇见最美的自己</p>
          </div>
        </div>

        <!-- 右侧登录表单 -->
        <div class="login-form">
          <div class="form-header">
            <h1>欢迎回来</h1>
            <p>请登录您的账号继续体验汉服之美</p>
          </div>

          <!-- 微信登录 -->
          <div class="login-methods">
            <t-button 
              theme="primary" 
              variant="outline" 
              size="large" 
              class="wechat-btn"
              @click="handleWechatLogin"
            >
              <template #icon>
                <MessageCircle />
              </template>
              微信一键登录
            </t-button>
          </div>

          <div class="divider">
            <span>或</span>
          </div>

          <!-- 邮箱登录 -->
          <t-form 
            ref="formRef" 
            :data="formData" 
            :rules="rules" 
            @submit="handleSubmit"
            class="email-form"
          >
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
                placeholder="请输入密码"
                size="large"
                clearable
              >
                <template #prefix-icon>
                  <Lock />
                </template>
              </t-input>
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
                登录
              </t-button>
            </t-form-item>
          </t-form>

          <div class="form-footer">
            <t-link theme="primary" @click="gotoRegister">
              还没有账号？立即注册
            </t-link>
            <t-link theme="primary" @click="gotoForgotPassword">
              忘记密码？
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
import { MessageCircle, Mail, Lock } from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const formRef = ref()

const formData = reactive({
  email: '',
  password: ''
})

const rules = {
  email: [
    { required: true, message: '请输入邮箱地址', type: 'error' },
    { email: true, message: '请输入有效的邮箱地址', type: 'error' }
  ],
  password: [
    { required: true, message: '请输入密码', type: 'error' },
    { min: 6, message: '密码长度不能少于6位', type: 'error' }
  ]
}

const handleWechatLogin = async () => {
  await authStore.loginWithWechat()
  if (authStore.user) {
    MessagePlugin.success('登录成功')
    router.push('/')
  }
}

const handleSubmit = async ({ validateResult }: { validateResult: boolean }) => {
  if (validateResult === true) {
    await authStore.loginWithEmail(formData.email, formData.password)
    if (authStore.user) {
      MessagePlugin.success('登录成功')
      router.push('/')
    } else if (authStore.error) {
      MessagePlugin.error(authStore.error)
    }
  }
}

const gotoRegister = () => {
  router.push('/register')
}

const gotoForgotPassword = () => {
  router.push('/forgot-password')
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, var(--hanfu-bg-primary) 0%, var(--hanfu-bg-secondary) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.login-content {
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

.login-art {
  position: relative;
  background: linear-gradient(135deg, var(--hanfu-primary) 0%, var(--hanfu-secondary) 100%);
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
  background: radial-gradient(circle, var(--hanfu-accent) 0%, transparent 70%);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: float 6s ease-in-out infinite;
}

.floating-hanfu {
  position: absolute;
  top: 30%;
  right: 20%;
  width: 80px;
  height: 120px;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 150"><path d="M50,20 C60,20 70,25 75,35 L80,100 C80,110 70,120 60,120 L40,120 C30,120 20,110 20,100 L25,35 C30,25 40,20 50,20 Z" fill="%23ffffff" opacity="0.3"/></svg>') no-repeat center;
  animation: float 8s ease-in-out infinite alternate;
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

.login-form {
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

.login-methods {
  margin-bottom: 30px;
}

.wechat-btn {
  width: 100%;
  border-color: var(--hanfu-success);
  color: var(--hanfu-success);
}

.wechat-btn:hover {
  background: var(--hanfu-success);
  color: white;
}

.divider {
  position: relative;
  text-align: center;
  margin: 30px 0;
  color: var(--hanfu-text-tertiary);
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--hanfu-border-light);
  z-index: 1;
}

.divider span {
  position: relative;
  z-index: 2;
  background: var(--hanfu-bg-card);
  padding: 0 16px;
}

.email-form {
  margin-bottom: 30px;
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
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
  .login-content {
    grid-template-columns: 1fr;
  }
  
  .login-art {
    display: none;
  }
  
  .login-form {
    padding: 40px 20px;
  }
}
</style>