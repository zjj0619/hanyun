import { functions } from '@/utils/cloudbase'
import { config } from '@/config/cloudbase'

// 微信支付相关接口
declare global {
  interface Window {
    WeixinJSBridge: any
    wx: any
  }
}

export interface PaymentOrder {
  _id: string
  orderNo: string
  userId: string
  productType: 'vip' | 'points' | 'hanfu_design'
  productId: string
  amount: number
  description: string
  status: 'pending' | 'paid' | 'cancelled' | 'refunded'
  createdAt: Date
  paidAt?: Date
}

export interface PaymentParams {
  appId: string
  timeStamp: string
  nonceStr: string
  package: string
  signType: string
  paySign: string
}

export const paymentService = {
  // 创建订单
  async createOrder(orderData: {
    userId: string
    productType: 'vip' | 'points' | 'hanfu_design'
    productId: string
    amount: number
    description: string
    openid: string
  }): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const result = await functions({
        name: config.functions.payment,
        data: {
          action: 'create_order',
          data: orderData
        }
      })
      return result.result
    } catch (error: any) {
      console.error('创建订单失败:', error)
      return { success: false, error: error.message || '创建订单失败' }
    }
  },

  // 查询订单状态
  async queryOrder(params: {
    orderId?: string
    orderNo?: string
  }): Promise<{ success: boolean; data?: { order: PaymentOrder }; error?: string }> {
    try {
      const result = await functions({
        name: config.functions.payment,
        data: {
          action: 'query_order',
          data: params
        }
      })
      return result.result
    } catch (error: any) {
      console.error('查询订单失败:', error)
      return { success: false, error: error.message || '查询订单失败' }
    }
  },

  // 申请退款
  async refundOrder(params: {
    orderId: string
    refundAmount?: number
    refundReason?: string
  }): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const result = await functions({
        name: config.functions.payment,
        data: {
          action: 'refund_order',
          data: params
        }
      })
      return result.result
    } catch (error: any) {
      console.error('申请退款失败:', error)
      return { success: false, error: error.message || '申请退款失败' }
    }
  },

  // 调用微信支付
  async callWechatPay(paymentParams: PaymentParams): Promise<{ success: boolean; error?: string }> {
    return new Promise((resolve) => {
      if (typeof window.WeixinJSBridge === 'undefined') {
        document.addEventListener('WeixinJSBridgeReady', () => {
          this.onBridgeReady(paymentParams, resolve)
        }, { once: true })
      } else {
        this.onBridgeReady(paymentParams, resolve)
      }
    })
  },

  // 微信支付桥接准备就绪
  onBridgeReady(paymentParams: PaymentParams, resolve: (result: { success: boolean; error?: string }) => void) {
    window.WeixinJSBridge.invoke(
      'getBrandWCPayRequest',
      {
        appId: paymentParams.appId,
        timeStamp: paymentParams.timeStamp,
        nonceStr: paymentParams.nonceStr,
        package: paymentParams.package,
        signType: paymentParams.signType,
        paySign: paymentParams.paySign
      },
      (res: any) => {
        if (res.err_msg === 'get_brand_wcpay_request:ok') {
          resolve({ success: true })
        } else if (res.err_msg === 'get_brand_wcpay_request:cancel') {
          resolve({ success: false, error: '用户取消支付' })
        } else {
          resolve({ success: false, error: '支付失败' })
        }
      }
    )
  },

  // 完整的支付流程
  async pay(orderData: {
    userId: string
    productType: 'vip' | 'points' | 'hanfu_design'
    productId: string
    amount: number
    description: string
    openid: string
  }): Promise<{ success: boolean; orderId?: string; error?: string }> {
    try {
      // 1. 创建订单
      const createResult = await this.createOrder(orderData)
      if (!createResult.success) {
        return { success: false, error: createResult.error }
      }

      const { orderId, paymentParams } = createResult.data

      // 2. 调用微信支付
      const payResult = await this.callWechatPay(paymentParams)
      if (!payResult.success) {
        return { success: false, error: payResult.error }
      }

      // 3. 支付成功，等待一段时间后查询订单状态确认
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const queryResult = await this.queryOrder({ orderId })
      if (queryResult.success && queryResult.data?.order.status === 'paid') {
        return { success: true, orderId }
      } else {
        return { success: false, error: '支付状态确认失败，请稍后查询订单状态' }
      }
    } catch (error: any) {
      console.error('支付流程失败:', error)
      return { success: false, error: error.message || '支付失败' }
    }
  }
}

// VIP套餐配置
export const VIP_PACKAGES = {
  monthly: {
    id: 'monthly',
    name: '月度VIP',
    price: 2980, // 分为单位
    originalPrice: 3980,
    duration: '30天',
    features: [
      '无限次AI试衣',
      '高清图片下载',
      '专属汉服素材库',
      '优先客服支持'
    ]
  },
  yearly: {
    id: 'yearly',
    name: '年度VIP',
    price: 19800,
    originalPrice: 35760,
    duration: '365天',
    features: [
      '包含月度VIP所有功能',
      'AI焕活高级功能',
      '专属定制服务',
      '线下活动优先参与权'
    ]
  },
  lifetime: {
    id: 'lifetime',
    name: '终身VIP',
    price: 59800,
    originalPrice: 99800,
    duration: '永久',
    features: [
      '包含年度VIP所有功能',
      '终身免费更新',
      '专属设计师咨询',
      '汉服文化课程'
    ]
  }
}

// 积分套餐配置
export const POINTS_PACKAGES = {
  small: {
    id: 'small',
    name: '100积分',
    price: 1000,
    points: 100,
    bonus: 0
  },
  medium: {
    id: 'medium',
    name: '500积分',
    price: 4500,
    points: 500,
    bonus: 50
  },
  large: {
    id: 'large',
    name: '1000积分',
    price: 8000,
    points: 1000,
    bonus: 200
  },
  huge: {
    id: 'huge',
    name: '2000积分',
    price: 15000,
    points: 2000,
    bonus: 500
  }
}

// 格式化价格显示
export const formatPrice = (price: number): string => {
  return (price / 100).toFixed(2)
}

// 获取产品信息
export const getProductInfo = (productType: string, productId: string) => {
  switch (productType) {
    case 'vip':
      return VIP_PACKAGES[productId as keyof typeof VIP_PACKAGES]
    case 'points':
      return POINTS_PACKAGES[productId as keyof typeof POINTS_PACKAGES]
    default:
      return null
  }
}