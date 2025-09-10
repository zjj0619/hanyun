// 微信SDK工具类
export class WeChatSDK {
  private static instance: WeChatSDK;
  private appId: string;
  private isReady: boolean = false;

  constructor(appId: string) {
    this.appId = appId;
  }

  static getInstance(appId: string = 'your_wechat_app_id'): WeChatSDK {
    if (!WeChatSDK.instance) {
      WeChatSDK.instance = new WeChatSDK(appId);
    }
    return WeChatSDK.instance;
  }

  // 初始化微信SDK
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isReady) {
        resolve();
        return;
      }

      // 动态加载微信JS-SDK
      const script = document.createElement('script');
      script.src = 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js';
      script.onload = () => {
        this.isReady = true;
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // 微信登录
  async login(): Promise<{ code: string; state: string }> {
    await this.init();
    
    return new Promise((resolve, reject) => {
      const state = Math.random().toString(36).substring(2);
      const redirectUri = encodeURIComponent(window.location.origin + '/auth/callback');
      
      const loginUrl = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${this.appId}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_userinfo&state=${state}#wechat_redirect`;
      
      // 保存state到localStorage用于验证
      localStorage.setItem('wechat_login_state', state);
      
      // 跳转到微信授权页面
      window.location.href = loginUrl;
    });
  }

  // 处理微信登录回调
  handleLoginCallback(): { code: string; state: string } | null {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    const savedState = localStorage.getItem('wechat_login_state');

    if (!code || !state || state !== savedState) {
      return null;
    }

    localStorage.removeItem('wechat_login_state');
    return { code, state };
  }

  // 微信支付
  async pay(orderInfo: {
    orderId: string;
    amount: number;
    description: string;
  }): Promise<void> {
    await this.init();

    try {
      // 调用云函数创建支付订单
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(orderInfo)
      });

      const paymentData = await response.json();

      if (!paymentData.success) {
        throw new Error(paymentData.message || '创建支付订单失败');
      }

      // 调用微信支付
      return new Promise((resolve, reject) => {
        (window as any).wx.chooseWXPay({
          timestamp: paymentData.data.timeStamp,
          nonceStr: paymentData.data.nonceStr,
          package: paymentData.data.package,
          signType: paymentData.data.signType,
          paySign: paymentData.data.paySign,
          success: () => {
            resolve();
          },
          fail: (error: any) => {
            reject(new Error(error.errMsg || '支付失败'));
          }
        });
      });
    } catch (error) {
      throw error;
    }
  }

  // 分享到微信
  async share(shareData: {
    title: string;
    desc: string;
    link: string;
    imgUrl: string;
  }): Promise<void> {
    await this.init();

    return new Promise((resolve, reject) => {
      (window as any).wx.updateAppMessageShareData({
        title: shareData.title,
        desc: shareData.desc,
        link: shareData.link,
        imgUrl: shareData.imgUrl,
        success: resolve,
        fail: reject
      });

      (window as any).wx.updateTimelineShareData({
        title: shareData.title,
        link: shareData.link,
        imgUrl: shareData.imgUrl,
        success: resolve,
        fail: reject
      });
    });
  }
}

// 导出单例实例
export const wechatSDK = WeChatSDK.getInstance();

// 微信认证工具（兼容现有代码）
export const wechatAuth = {
  // 微信登录
  async login(): Promise<{ success: boolean; code?: string; message?: string; userInfo?: any }> {
    try {
      await wechatSDK.init();
      const { code, state } = await wechatSDK.login();
      return { success: true, code, message: '微信登录成功' };
    } catch (error: any) {
      return { success: false, message: error.message || '微信登录失败' };
    }
  },

  // 获取用户信息
  async getUserInfo(): Promise<{ success: boolean; userInfo?: any; message?: string }> {
    try {
      await wechatSDK.init();
      // 模拟获取用户信息，实际应该通过微信API获取
      return {
        success: true,
        userInfo: {
          nickName: '微信用户',
          avatarUrl: '',
          gender: 0,
          city: '',
          province: '',
          country: ''
        },
        message: '获取用户信息成功'
      };
    } catch (error: any) {
      return { success: false, message: error.message || '获取用户信息失败' };
    }
  },

  // 检查微信登录状态
  async checkLogin(): Promise<{ success: boolean; isLoggedIn: boolean; message?: string }> {
    try {
      const token = localStorage.getItem('hanfu_token');
      return { success: true, isLoggedIn: !!token, message: '检查登录状态成功' };
    } catch (error: any) {
      return { success: false, isLoggedIn: false, message: error.message || '检查登录状态失败' };
    }
  }
};