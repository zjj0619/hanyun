const tcb = require('@cloudbase/node-sdk');
const crypto = require('crypto');

const app = tcb.init({
  env: tcb.SYMBOL_CURRENT_ENV
});

const db = app.database();

// 统一的响应格式
function createResponse(success, data, message, code = 200) {
  return {
    success,
    code,
    data,
    message,
    timestamp: new Date().toISOString()
  }
}

// 微信支付配置（实际使用时需要配置真实的商户信息）
const WECHAT_PAY_CONFIG = {
  appId: process.env.WECHAT_APP_ID || 'your_app_id',
  mchId: process.env.WECHAT_MCH_ID || 'your_mch_id',
  key: process.env.WECHAT_PAY_KEY || 'your_pay_key',
  notifyUrl: process.env.WECHAT_NOTIFY_URL || 'https://your-domain.com/api/payment/notify'
};

exports.main = async (event, context) => {
  const { action, data } = event;

  try {
    switch (action) {
      case 'create_order':
        return await createOrder(data);
      case 'query_order':
        return await queryOrder(data);
      case 'handle_notify':
        return await handleNotify(data);
      case 'refund_order':
        return await refundOrder(data);
      default:
        return createResponse(false, null, '无效的操作类型', 400);
    }
  } catch (error) {
    console.error('Payment function error:', error);
    return createResponse(false, null, '支付处理失败: ' + error.message, 500);
  }
};

// 创建订单
async function createOrder(data) {
  const { userId, productType, productId, amount, description, openid } = data;
  
  if (!userId || !productType || !amount || !openid) {
    return createResponse(false, null, '缺少必要的参数', 400);
  }
  
  try {
    // 生成订单号
    const orderNo = generateOrderNo();
    
    // 创建订单记录
    const orderData = {
      orderNo: orderNo,
      userId: userId,
      openid: openid,
      productType: productType, // 'vip', 'points', 'hanfu_design'
      productId: productId || '',
      amount: amount, // 分为单位
      description: description || `订单 ${orderNo}`,
      status: 'pending', // pending, paid, cancelled, refunded
      paymentMethod: 'wechat',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const orderResult = await db.collection('orders').add(orderData);
    const orderId = orderResult.id;
    
    // 调用微信支付统一下单接口
    const paymentParams = await createWechatPayOrder({
      orderNo: orderNo,
      amount: amount,
      description: orderData.description,
      openid: openid,
      orderId: orderId
    });
    
    if (paymentParams.success) {
      // 更新订单状态
      await db.collection('orders').doc(orderId).update({
        prepayId: paymentParams.prepay_id,
        updatedAt: new Date()
      });
      
      return createResponse(true, {
        orderId: orderId,
        orderNo: orderNo,
        paymentParams: paymentParams.paymentParams
      }, '订单创建成功');
    } else {
      return createResponse(false, null, paymentParams.error || '创建支付订单失败', 500);
    }
  } catch (error) {
    console.error('Create order error:', error);
    return createResponse(false, null, '创建订单失败: ' + error.message, 500);
  }
}

// 查询订单
async function queryOrder(data) {
  const { orderId, orderNo } = data;
  
  if (!orderId && !orderNo) {
    return createResponse(false, null, '缺少订单标识（orderId或orderNo）', 400);
  }
  
  try {
    let query = {};
    if (orderId) {
      query._id = orderId;
    } else if (orderNo) {
      query.orderNo = orderNo;
    }
    
    const orderQuery = await db.collection('orders').where(query).get();
    
    if (orderQuery.data.length === 0) {
      return createResponse(false, null, '订单不存在', 404);
    }
    
    const order = orderQuery.data[0];
    
    // 如果订单状态为pending，查询微信支付状态
    if (order.status === 'pending' && order.prepayId) {
      const paymentStatus = await queryWechatPayOrder(order.orderNo);
      if (paymentStatus.success && paymentStatus.trade_state === 'SUCCESS') {
        // 更新订单状态
        await db.collection('orders').doc(order._id).update({
          status: 'paid',
          paidAt: new Date(),
          updatedAt: new Date(),
          transactionId: paymentStatus.transaction_id
        });
        order.status = 'paid';
        order.paidAt = new Date();
        order.transactionId = paymentStatus.transaction_id;
      }
    }
    
    return createResponse(true, { order: order }, '查询订单成功');
  } catch (error) {
    console.error('Query order error:', error);
    return createResponse(false, null, '查询订单失败: ' + error.message, 500);
  }
}

// 处理支付回调
async function handleNotify(data) {
  try {
    // 验证微信支付回调签名
    const isValid = verifyWechatPayNotify(data);
    if (!isValid) {
      return createResponse(false, null, '签名验证失败', 400);
    }
    
    const { out_trade_no, transaction_id, trade_state } = data;
    
    if (!out_trade_no) {
      return createResponse(false, null, '缺少订单号参数', 400);
    }
    
    // 查询订单
    const orderQuery = await db.collection('orders').where({
      orderNo: out_trade_no
    }).get();
    
    if (orderQuery.data.length === 0) {
      return createResponse(false, null, '订单不存在', 404);
    }
    
    const order = orderQuery.data[0];
    
    if (trade_state === 'SUCCESS') {
      // 支付成功，更新订单状态
      await db.collection('orders').doc(order._id).update({
        status: 'paid',
        paidAt: new Date(),
        updatedAt: new Date(),
        transactionId: transaction_id
      });
      
      // 处理业务逻辑
      await processOrderSuccess(order);
      
      return createResponse(true, null, '支付成功');
    } else {
      // 支付失败或其他状态
      await db.collection('orders').doc(order._id).update({
        status: 'cancelled',
        updatedAt: new Date(),
        failReason: trade_state
      });
      
      return createResponse(true, null, '订单已取消');
    }
  } catch (error) {
    console.error('Handle notify error:', error);
    return createResponse(false, null, '处理回调失败: ' + error.message, 500);
  }
}

// 订单退款
async function refundOrder(data) {
  const { orderId, refundAmount, refundReason } = data;
  
  try {
    // 查询订单
    const orderQuery = await db.collection('orders').doc(orderId).get();
    if (!orderQuery.data) {
      return createResponse(false, null, '订单不存在', 404);
    }
    
    const order = orderQuery.data;
    
    if (order.status !== 'paid') {
      return createResponse(false, null, '订单状态不允许退款', 400);
    }
    
    // 调用微信退款接口
    const refundResult = await createWechatRefund({
      orderNo: order.orderNo,
      transactionId: order.transactionId,
      totalAmount: order.amount,
      refundAmount: refundAmount || order.amount,
      refundReason: refundReason || '用户申请退款'
    });
    
    if (refundResult.success) {
      // 更新订单状态
      await db.collection('orders').doc(orderId).update({
        status: 'refunded',
        refundedAt: new Date(),
        updatedAt: new Date(),
        refundId: refundResult.refund_id,
        refundAmount: refundAmount || order.amount
      });
      
      return createResponse(true, null, '退款成功');
    } else {
      return createResponse(false, null, refundResult.error || '退款失败', 500);
    }
  } catch (error) {
    console.error('Refund order error:', error);
    return createResponse(false, null, '退款失败: ' + error.message, 500);
  }
}

// 生成订单号
function generateOrderNo() {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8);
  return `HF${timestamp}${random}`.toUpperCase();
}

// 创建微信支付订单
async function createWechatPayOrder(params) {
  const { orderNo, amount, description, openid, orderId } = params;
  
  try {
    // 构建微信支付参数
    const payParams = {
      appid: WECHAT_PAY_CONFIG.appId,
      mch_id: WECHAT_PAY_CONFIG.mchId,
      nonce_str: generateNonceStr(),
      body: description,
      out_trade_no: orderNo,
      total_fee: amount,
      spbill_create_ip: '127.0.0.1',
      notify_url: WECHAT_PAY_CONFIG.notifyUrl,
      trade_type: 'JSAPI',
      openid: openid
    };
    
    // 生成签名
    payParams.sign = generateWechatPaySign(payParams);
    
    // 这里应该调用微信支付API
    // 由于是示例代码，这里模拟返回成功结果
    const prepay_id = `wx${Date.now()}${Math.random().toString(36).substring(2, 8)}`;
    
    // 生成前端调用支付的参数
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const nonceStr = generateNonceStr();
    const paymentParams = {
      appId: WECHAT_PAY_CONFIG.appId,
      timeStamp: timestamp,
      nonceStr: nonceStr,
      package: `prepay_id=${prepay_id}`,
      signType: 'MD5'
    };
    
    // 生成支付签名
    paymentParams.paySign = generateWechatPaySign(paymentParams);
    
    return {
      success: true,
      prepay_id: prepay_id,
      paymentParams: paymentParams
    };
  } catch (error) {
    console.error('Create wechat pay order error:', error);
    return { success: false, error: '创建微信支付订单失败' };
  }
}

// 查询微信支付订单状态
async function queryWechatPayOrder(orderNo) {
  try {
    // 这里应该调用微信支付查询接口
    // 模拟返回成功状态
    return {
      success: true,
      trade_state: 'SUCCESS',
      transaction_id: `wx_trans_${Date.now()}`
    };
  } catch (error) {
    console.error('Query wechat pay order error:', error);
    return { success: false, error: '查询微信支付订单失败' };
  }
}

// 创建微信退款
async function createWechatRefund(params) {
  try {
    // 这里应该调用微信退款接口
    // 模拟返回成功结果
    return {
      success: true,
      refund_id: `refund_${Date.now()}`
    };
  } catch (error) {
    console.error('Create wechat refund error:', error);
    return { success: false, error: '创建微信退款失败' };
  }
}

// 验证微信支付回调签名
function verifyWechatPayNotify(data) {
  // 这里应该实现微信支付回调签名验证
  // 简化处理，返回true
  return true;
}

// 生成随机字符串
function generateNonceStr() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// 生成微信支付签名
function generateWechatPaySign(params) {
  // 排序参数
  const sortedKeys = Object.keys(params).sort();
  const stringA = sortedKeys.map(key => `${key}=${params[key]}`).join('&');
  const stringSignTemp = `${stringA}&key=${WECHAT_PAY_CONFIG.key}`;
  
  // MD5加密并转大写
  return crypto.createHash('md5').update(stringSignTemp, 'utf8').digest('hex').toUpperCase();
}

// 处理订单支付成功后的业务逻辑
async function processOrderSuccess(order) {
  try {
    const { userId, productType, productId, amount } = order;
    
    switch (productType) {
      case 'vip':
        // 开通VIP
        await upgradeUserVip(userId, productId);
        break;
      case 'points':
        // 充值积分
        await addUserPoints(userId, amount / 100); // 假设1元=1积分
        break;
      case 'hanfu_design':
        // 购买汉服设计
        await purchaseHanfuDesign(userId, productId);
        break;
      default:
        console.log('Unknown product type:', productType);
    }
    
    // 记录支付成功日志
    await db.collection('payments').add({
      orderId: order._id,
      userId: userId,
      amount: amount,
      productType: productType,
      productId: productId,
      status: 'success',
      createdAt: new Date()
    });
  } catch (error) {
    console.error('Process order success error:', error);
  }
}

// 升级用户VIP
async function upgradeUserVip(userId, vipType) {
  const vipConfig = {
    'monthly': { duration: 30, level: 'vip' },
    'yearly': { duration: 365, level: 'vip_plus' },
    'lifetime': { duration: -1, level: 'vip_premium' }
  };
  
  const config = vipConfig[vipType];
  if (!config) return;
  
  const expireDate = config.duration === -1 ? null : new Date(Date.now() + config.duration * 24 * 60 * 60 * 1000);
  
  await db.collection('users').where({ _id: userId }).update({
    vipLevel: config.level,
    vipExpireAt: expireDate,
    updatedAt: new Date()
  });
}

// 增加用户积分
async function addUserPoints(userId, points) {
  await db.collection('users').where({ _id: userId }).update({
    points: db.command.inc(points),
    updatedAt: new Date()
  });
}

// 购买汉服设计
async function purchaseHanfuDesign(userId, designId) {
  // 将设计添加到用户的购买记录中
  await db.collection('user_purchases').add({
    userId: userId,
    productType: 'hanfu_design',
    productId: designId,
    purchasedAt: new Date()
  });
}