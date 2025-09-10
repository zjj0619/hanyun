<template>
  <div class="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50">
    <!-- 页面头部 -->
    <div class="bg-gradient-to-r from-red-600 to-orange-600 text-white py-16">
      <div class="max-w-6xl mx-auto px-4 text-center">
        <h1 class="text-4xl font-bold mb-4">汉服VIP会员</h1>
        <p class="text-xl opacity-90">解锁更多汉服AI功能，享受专属服务</p>
      </div>
    </div>

    <!-- VIP套餐选择 -->
    <div class="max-w-6xl mx-auto px-4 py-16">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div
          v-for="(pkg, key) in VIP_PACKAGES"
          :key="key"
          class="bg-white rounded-2xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300"
          :class="{ 'ring-4 ring-red-500 ring-opacity-50': selectedPackage === key }"
        >
          <!-- 套餐头部 -->
          <div class="bg-gradient-to-r from-red-500 to-orange-500 text-white p-6 text-center">
            <h3 class="text-2xl font-bold mb-2">{{ pkg.name }}</h3>
            <div class="text-3xl font-bold mb-1">
              ¥{{ formatPrice(pkg.price) }}
            </div>
            <div class="text-sm opacity-80 line-through">
              原价 ¥{{ formatPrice(pkg.originalPrice) }}
            </div>
            <div class="text-sm mt-2 bg-white bg-opacity-20 rounded-full px-3 py-1 inline-block">
              {{ pkg.duration }}
            </div>
          </div>

          <!-- 套餐功能 -->
          <div class="p-6">
            <ul class="space-y-3 mb-6">
              <li
                v-for="feature in pkg.features"
                :key="feature"
                class="flex items-center text-gray-700"
              >
                <Check class="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                <span>{{ feature }}</span>
              </li>
            </ul>

            <!-- 选择按钮 -->
            <button
              @click="selectPackage(key)"
              class="w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300"
              :class="selectedPackage === key 
                ? 'bg-red-500 text-white shadow-lg' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
            >
              {{ selectedPackage === key ? '已选择' : '选择套餐' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 购买按钮 -->
      <div class="text-center mt-12">
        <button
          @click="handlePurchase"
          :disabled="!selectedPackage || isProcessing"
          class="bg-gradient-to-r from-red-500 to-orange-500 text-white px-12 py-4 rounded-full text-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          <div v-if="isProcessing" class="flex items-center">
            <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
            处理中...
          </div>
          <div v-else class="flex items-center">
            <CreditCard class="w-6 h-6 mr-3" />
            立即购买
          </div>
        </button>
      </div>
    </div>

    <!-- VIP特权展示 -->
    <div class="bg-white py-16">
      <div class="max-w-6xl mx-auto px-4">
        <h2 class="text-3xl font-bold text-center mb-12 text-gray-800">VIP专属特权</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div
            v-for="privilege in vipPrivileges"
            :key="privilege.title"
            class="text-center group"
          >
            <div class="bg-gradient-to-br from-red-100 to-orange-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
              <component :is="privilege.icon" class="w-10 h-10 text-red-500" />
            </div>
            <h3 class="text-xl font-semibold mb-2 text-gray-800">{{ privilege.title }}</h3>
            <p class="text-gray-600">{{ privilege.description }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 支付结果弹窗 -->
    <div
      v-if="showPaymentResult"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click="closePaymentResult"
    >
      <div class="bg-white rounded-2xl p-8 max-w-md mx-4" @click.stop>
        <div class="text-center">
          <div v-if="paymentSuccess" class="text-green-500 mb-4">
            <CheckCircle class="w-16 h-16 mx-auto" />
          </div>
          <div v-else class="text-red-500 mb-4">
            <XCircle class="w-16 h-16 mx-auto" />
          </div>
          
          <h3 class="text-2xl font-bold mb-4">
            {{ paymentSuccess ? '支付成功' : '支付失败' }}
          </h3>
          
          <p class="text-gray-600 mb-6">
            {{ paymentMessage }}
          </p>
          
          <button
            @click="closePaymentResult"
            class="bg-red-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-600 transition-colors duration-300"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { paymentService, VIP_PACKAGES, formatPrice } from '@/utils/payment'
import { wechatAuth } from '@/utils/wechat'
import { 
  Check, 
  CreditCard, 
  CheckCircle, 
  XCircle,
  Sparkles,
  Crown,
  Star,
  Gift
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

// 响应式数据
const selectedPackage = ref<string>('')
const isProcessing = ref(false)
const showPaymentResult = ref(false)
const paymentSuccess = ref(false)
const paymentMessage = ref('')

// VIP特权数据
const vipPrivileges = [
  {
    icon: Sparkles,
    title: '无限AI试衣',
    description: '不限次数使用AI试衣功能，随心搭配汉服'
  },
  {
    icon: Crown,
    title: '专属素材库',
    description: '访问高品质汉服素材，打造独特风格'
  },
  {
    icon: Star,
    title: '高清下载',
    description: '支持高清图片下载，保存精美作品'
  },
  {
    icon: Gift,
    title: '专属客服',
    description: '享受VIP专属客服，优先解决问题'
  }
]

// 选择套餐
const selectPackage = (packageKey: string) => {
  selectedPackage.value = packageKey
}

// 处理购买
const handlePurchase = async () => {
  if (!selectedPackage.value) {
    return
  }

  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }

  try {
    isProcessing.value = true

    // 获取微信用户信息
    const wechatUserInfo = await wechatAuth.getUserInfo()
    if (!wechatUserInfo.success) {
      throw new Error('获取微信用户信息失败')
    }

    const selectedPkg = VIP_PACKAGES[selectedPackage.value as keyof typeof VIP_PACKAGES]
    
    // 调用支付服务
    const paymentResult = await paymentService.pay({
      userId: authStore.user?.id || '',
      productType: 'vip',
      productId: selectedPackage.value,
      amount: selectedPkg.price,
      description: `购买${selectedPkg.name}`,
      openid: wechatUserInfo.openid
    })

    if (paymentResult.success) {
      paymentSuccess.value = true
      paymentMessage.value = `恭喜您成功购买${selectedPkg.name}！现在可以享受VIP专属功能了。`
    } else {
      paymentSuccess.value = false
      paymentMessage.value = paymentResult.error || '支付失败，请重试'
    }

    showPaymentResult.value = true
  } catch (error: any) {
    console.error('购买失败:', error)
    paymentSuccess.value = false
    paymentMessage.value = error.message || '购买失败，请重试'
    showPaymentResult.value = true
  } finally {
    isProcessing.value = false
  }
}

// 关闭支付结果弹窗
const closePaymentResult = () => {
  showPaymentResult.value = false
  if (paymentSuccess.value) {
    // 支付成功后刷新用户信息或跳转到其他页面
    router.push('/profile')
  }
}

// 页面加载时的初始化
onMounted(() => {
  // 默认选择月度套餐
  selectedPackage.value = 'monthly'
})
</script>

<style scoped>
/* 自定义样式 */
.gradient-text {
  background: linear-gradient(135deg, #ef4444, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 动画效果 */
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

.float-animation {
  animation: float 3s ease-in-out infinite;
}
</style>