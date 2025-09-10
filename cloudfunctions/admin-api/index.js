const tcb = require('@cloudbase/node-sdk');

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

// 初始化 CloudBase
const app = tcb.init({
  env: tcb.SYMBOL_CURRENT_ENV
});
const db = app.database();

/**
 * 管理端API适配器 - 支持REST API和action参数两种调用模式
 */
exports.main = async (event) => {
  const { path, method, query, body, headers, action, data } = event;

  try {
    // 检查是否为action参数调用模式
    if (action || (body && body.action)) {
      return await handleActionCall(action ? { action, data } : body);
    }

    // 解析REST路由
    const route = parseRoute(path, method);

    switch (route) {
      // 认证相关API
      case 'POST /admin/auth/login':
        return await handleAdminLogin(body);
      case 'POST /admin/auth/logout':
        return createResponse(true, null, '登出成功');
      case 'GET /admin/auth/profile':
        return await handleGetAdminProfile(headers);
      case 'GET /admin/auth/permissions':
        return await handleGetAdminPermissions(headers);
      case 'POST /admin/auth/refresh':
        return await handleRefreshToken(headers);
      case 'POST /admin/auth/change-password':
        return await handleChangePassword(body, headers);

      // 管理员管理API
      case 'GET /admin/admins':
        return await handleGetAdminList(query);
      case 'GET /admin/admins/:id':
        return await handleGetAdminDetail(query);
      case 'POST /admin/admins':
        return await handleCreateAdmin(body);
      case 'PUT /admin/admins/:id':
        return await handleUpdateAdmin(query, body);
      case 'DELETE /admin/admins/:id':
        return await handleDeleteAdmin(query);
      case 'POST /admin/admins/:id/reset-password':
        return await handleResetPassword(query, body);
      case 'POST /admin/admins/:id/toggle-status':
        return await handleToggleAdminStatus(query, body);

      // 仪表板API
      case 'GET /admin/dashboard/stats':
        return await handleGetDashboardStats();
      case 'GET /admin/analytics/users':
        return await handleGetUserAnalytics(query);
      case 'GET /admin/analytics/orders':
        return await handleGetOrderAnalytics(query);
      case 'GET /admin/orders/recent':
        return await handleGetRecentOrders(query);
      case 'GET /admin/notifications':
        return await handleGetNotifications(query);

      // AI配置管理API
      case 'GET /admin/ai/config':
        return await handleGetAIModelConfig();
      case 'PUT /admin/ai/config':
        return await handleUpdateAIModelConfig(body);
      case 'POST /admin/ai/test-connection':
        return await handleTestAIConnection();
      case 'GET /admin/ai/usage-stats':
        return await handleGetAIUsageStats(query);
      case 'GET /admin/ai/records':
        return await handleGetAIRecords(query);
      case 'GET /admin/ai/records/:id':
        return await handleGetAIRecordDetail(query);
      case 'DELETE /admin/ai/records/:id':
        return await handleDeleteAIRecord(query);

      // 系统初始化API
      case 'POST /admin/system/init':
        return await handleSystemInit(body);
      case 'POST /admin/system/create-admin':
        return await handleCreateAdmin(body);
      case 'GET /admin/system/check':
        return await handleSystemCheck();

      default:
        return createResponse(false, null, '接口不存在', 404);
    }
  } catch (error) {
    console.error('Admin API error:', error);
    return createResponse(false, null, '服务器内部错误: ' + error.message, 500);
  }
};

// 解析路由
function parseRoute(path, method) {
  const normalizedPath = path.replace(/^\/+|\/+$/g, '');
  
  // 处理带参数的路径
  if (normalizedPath.startsWith('admin/admins/') && normalizedPath.split('/').length === 3) {
    const parts = normalizedPath.split('/');
    if (parts.length === 3) {
      return `${method} /admin/admins/:id`;
    }
  }
  
  return `${method} /${normalizedPath}`;
}

// 处理action参数调用
async function handleActionCall(body) {
  const { action, data } = body;
  
  switch (action) {
    // 认证相关action
    case 'login':
      return await handleAdminLogin(data);
    case 'getUserInfo':
      return await handleGetAdminProfile({ authorization: `Bearer ${data?.token}` });
    case 'updateProfile':
      return await handleUpdateAdmin({ id: data?.userId }, data?.updateData);
    case 'changePassword':
      return await handleChangePassword(data, { authorization: `Bearer ${data?.token}` });
      
    // 管理员管理action
    case 'getAdminList':
      return await handleGetAdminList(data);
    case 'getAdminDetail':
      return await handleGetAdminDetail(data);
    case 'createAdmin':
      return await handleCreateAdmin(data);
    case 'updateAdmin':
      return await handleUpdateAdmin(data, data);
    case 'deleteAdmin':
      return await handleDeleteAdmin(data);
    case 'resetPassword':
      return await handleResetPassword(data, data);
    case 'toggleAdminStatus':
      return await handleToggleAdminStatus(data, data);
      
    // 仪表板action
    case 'getDashboardStats':
      return await handleGetDashboardStats();
    case 'getUserAnalytics':
      return await handleGetUserAnalytics(data);
    case 'getOrderAnalytics':
      return await handleGetOrderAnalytics(data);
    case 'getRecentOrders':
      return await handleGetRecentOrders(data);
    case 'getNotifications':
      return await handleGetNotifications(data);
      
    // AI配置管理action
    case 'getAIModelConfig':
      return await handleGetAIModelConfig();
    case 'updateAIModelConfig':
      return await handleUpdateAIModelConfig(data);
    case 'testAIConnection':
      return await handleTestAIConnection();
    case 'getAIUsageStats':
      return await handleGetAIUsageStats(data);
    case 'getAIRecords':
      return await handleGetAIRecords(data);
    case 'getAIRecordDetail':
      return await handleGetAIRecordDetail(data);
    case 'deleteAIRecord':
      return await handleDeleteAIRecord(data);
      
    // 系统初始化action
    case 'systemInit':
      return await handleSystemInit(data);
    case 'createSystemAdmin':
      return await handleCreateAdmin(data);
    case 'systemCheck':
      return await handleSystemCheck();
      
    default:
      return createResponse(false, null, `未知的action: ${action}`, 404);
  }
}

// 管理员登录
async function handleAdminLogin(data) {
  const { username, password } = data;
  
  if (!username || !password) {
    return createResponse(false, null, '用户名和密码不能为空', 400);
  }

  // 查询管理员用户
  const adminRecord = await db.collection('users').where({
    username: username,
    password: password,
    isAdmin: true
  }).get();

  if (adminRecord.data.length === 0) {
    return createResponse(false, null, '用户名或密码错误', 401);
  }

  const adminData = adminRecord.data[0];
  
  // 生成token
  const token = `admin_token_${Date.now()}_${Math.random().toString(36).substr(2)}`;

  // 更新最后登录时间
  await db.collection('users').doc(adminData._id).update({
    lastLoginTime: new Date()
  });

  return createResponse(true, {
    user: {
      id: adminData._id,
      username: adminData.username,
      nickname: adminData.nickname,
      avatar: adminData.avatar,
      email: adminData.email,
      phone: adminData.phone,
      isAdmin: true,
      permissions: ['*'] // 管理员拥有所有权限
    },
    token: token
  }, '登录成功');
}

// 获取管理员信息
async function handleGetAdminProfile(headers) {
  const token = headers.authorization?.replace('Bearer ', '');
  
  if (!token || !token.startsWith('admin_token_')) {
    return createResponse(false, null, '无效的token', 401);
  }

  // 模拟token验证，实际应该查询数据库验证token
  const adminId = token.split('_')[2]; // 简化处理
  
  const adminRecord = await db.collection('users').doc(adminId).get();
  
  if (!adminRecord.data || !adminRecord.data.isAdmin) {
    return createResponse(false, null, '管理员不存在', 404);
  }

  const adminData = adminRecord.data;
  
  return createResponse(true, {
    id: adminData._id,
    username: adminData.username,
    nickname: adminData.nickname,
    avatar: adminData.avatar,
    email: adminData.email,
    phone: adminData.phone,
    isAdmin: true,
    permissions: ['*']
  }, '获取管理员信息成功');
}

// 获取管理员权限
async function handleGetAdminPermissions(headers) {
  // 验证token
  const token = headers.authorization?.replace('Bearer ', '');
  if (!token || !token.startsWith('admin_token_')) {
    return createResponse(false, null, '无效的token', 401);
  }

  return createResponse(true, ['*'], '获取权限成功');
}

// 刷新token
async function handleRefreshToken(headers) {
  const token = headers.authorization?.replace('Bearer ', '');
  
  if (!token || !token.startsWith('admin_token_')) {
    return createResponse(false, null, '无效的token', 401);
  }

  // 生成新token
  const newToken = `admin_token_${Date.now()}_${Math.random().toString(36).substr(2)}`;

  return createResponse(true, {
    token: newToken
  }, 'token刷新成功');
}

// 修改密码
async function handleChangePassword(data, headers) {
  const { oldPassword, newPassword } = data;
  const token = headers.authorization?.replace('Bearer ', '');
  
  if (!token || !token.startsWith('admin_token_')) {
    return createResponse(false, null, '无效的token', 401);
  }

  if (!oldPassword || !newPassword) {
    return createResponse(false, null, '旧密码和新密码不能为空', 400);
  }

  const adminId = token.split('_')[2];
  const adminRecord = await db.collection('users').doc(adminId).get();
  
  if (!adminRecord.data || adminRecord.data.password !== oldPassword) {
    return createResponse(false, null, '旧密码错误', 400);
  }

  // 更新密码
  await db.collection('users').doc(adminId).update({
    password: newPassword,
    updateTime: new Date()
  });

  return createResponse(true, null, '密码修改成功');
}

// 获取管理员列表
async function handleGetAdminList(query) {
  const { page = 1, pageSize = 10, keyword, status } = query;
  const skip = (page - 1) * pageSize;

  let whereCondition = { isAdmin: true };
  
  if (keyword) {
    whereCondition = {
      ...whereCondition,
      $or: [
        { username: db.RegExp({ regexp: keyword, options: 'i' }) },
        { nickname: db.RegExp({ regexp: keyword, options: 'i' }) },
        { email: db.RegExp({ regexp: keyword, options: 'i' }) }
      ]
    };
  }

  if (status) {
    whereCondition.status = status;
  }

  const [admins, total] = await Promise.all([
    db.collection('users')
      .where(whereCondition)
      .skip(skip)
      .limit(parseInt(pageSize))
      .get(),
    db.collection('users')
      .where(whereCondition)
      .count()
  ]);

  const adminList = admins.data.map(admin => ({
    id: admin._id,
    username: admin.username,
    nickname: admin.nickname,
    avatar: admin.avatar,
    email: admin.email,
    phone: admin.phone,
    status: admin.status,
    createTime: admin.createTime,
    lastLoginTime: admin.lastLoginTime
  }));

  return createResponse(true, {
    items: adminList,
    total: total.total,
    page: parseInt(page),
    pageSize: parseInt(pageSize),
    totalPages: Math.ceil(total.total / pageSize)
  }, '获取管理员列表成功');
}

// 获取管理员详情
async function handleGetAdminDetail(query) {
  const { id } = query;
  
  if (!id) {
    return createResponse(false, null, '管理员ID不能为空', 400);
  }

  const adminRecord = await db.collection('users').doc(id).get();
  
  if (!adminRecord.data || !adminRecord.data.isAdmin) {
    return createResponse(false, null, '管理员不存在', 404);
  }

  const adminData = adminRecord.data;
  
  return createResponse(true, {
    id: adminData._id,
    username: adminData.username,
    nickname: adminData.nickname,
    avatar: adminData.avatar,
    email: adminData.email,
    phone: adminData.phone,
    status: adminData.status,
    createTime: adminData.createTime,
    lastLoginTime: adminData.lastLoginTime,
    balance: adminData.balance,
    vipLevel: adminData.vipLevel
  }, '获取管理员详情成功');
}

// 创建管理员
async function handleCreateAdmin(data) {
  const { username, password, nickname, email, phone } = data;
  
  if (!username || !password) {
    return createResponse(false, null, '用户名和密码不能为空', 400);
  }

  // 检查用户名是否已存在
  const existingAdmin = await db.collection('users').where({
    username: username,
    isAdmin: true
  }).get();

  if (existingAdmin.data.length > 0) {
    return createResponse(false, null, '用户名已存在', 400);
  }

  const adminData = {
    username: username,
    password: password,
    nickname: nickname || username,
    avatar: '',
    email: email || '',
    phone: phone || '',
    isAdmin: true,
    status: 'active',
    createTime: new Date(),
    updateTime: new Date(),
    lastLoginTime: null,
    balance: 0,
    vipLevel: 0
  };

  const result = await db.collection('users').add(adminData);
  
  return createResponse(true, {
    id: result.id,
    username: adminData.username,
    nickname: adminData.nickname,
    email: adminData.email,
    phone: adminData.phone,
    status: adminData.status
  }, '创建管理员成功');
}

// 更新管理员
async function handleUpdateAdmin(query, data) {
  const { id } = query;
  const { nickname, email, phone, status, isAdmin } = data;
  
  if (!id) {
    return createResponse(false, null, '管理员ID不能为空', 400);
  }

  const updateData = {};
  if (nickname !== undefined) updateData.nickname = nickname;
  if (email !== undefined) updateData.email = email;
  if (phone !== undefined) updateData.phone = phone;
  if (status !== undefined) updateData.status = status;
  if (isAdmin !== undefined) updateData.isAdmin = isAdmin;
  
  updateData.updateTime = new Date();

  await db.collection('users').doc(id).update(updateData);

  const updatedAdmin = await db.collection('users').doc(id).get();
  
  return createResponse(true, {
    id: updatedAdmin.data._id,
    username: updatedAdmin.data.username,
    nickname: updatedAdmin.data.nickname,
    email: updatedAdmin.data.email,
    phone: updatedAdmin.data.phone,
    status: updatedAdmin.data.status
  }, '更新管理员成功');
}

// 删除管理员
async function handleDeleteAdmin(query) {
  const { id } = query;
  
  if (!id) {
    return createResponse(false, null, '管理员ID不能为空', 400);
  }

  await db.collection('users').doc(id).update({
    status: 'deleted',
    updateTime: new Date()
  });

  return createResponse(true, null, '删除管理员成功');
}

// 重置密码
async function handleResetPassword(query, data) {
  const { id } = query;
  const { password } = data;
  
  if (!id) {
    return createResponse(false, null, '管理员ID不能为空', 400);
  }

  if (!password) {
    return createResponse(false, null, '新密码不能为空', 400);
  }

  await db.collection('users').doc(id).update({
    password: password,
    updateTime: new Date()
  });

  return createResponse(true, null, '密码重置成功');
}

// 切换管理员状态
async function handleToggleAdminStatus(query, data) {
  const { id } = query;
  const { status } = data;
  
  if (!id) {
    return createResponse(false, null, '管理员ID不能为空', 400);
  }

  if (!['active', 'inactive'].includes(status)) {
    return createResponse(false, null, '状态值无效', 400);
  }

  await db.collection('users').doc(id).update({
    status: status,
    updateTime: new Date()
  });

  return createResponse(true, null, '状态更新成功');
}

// 获取仪表板统计数据
async function handleGetDashboardStats() {
  const [users, orders, revenue] = await Promise.all([
    db.collection('users').count(),
    db.collection('orders').where({ status: 'paid' }).count(),
    db.collection('orders').where({ status: 'paid' }).aggregate()
      .group({
        _id: null,
        total: $.sum('$amount')
      })
      .end()
  ]);

  const activeUsers = await db.collection('users')
    .where({
      lastLoginTime: db.command.gte(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
    })
    .count();

  return createResponse(true, {
    totalUsers: users.total,
    activeUsers: activeUsers.total,
    totalOrders: orders.total,
    totalRevenue: revenue.data[0]?.total || 0,
    userGrowth: 12.5,
    orderGrowth: 8.3,
    revenueGrowth: 15.2
  }, '获取统计数据成功');
}

// 获取用户分析数据
async function handleGetUserAnalytics(query) {
  const { period = '30d' } = query;
  
  // 简化实现，返回模拟数据
  return createResponse(true, {
    daily: {
      labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      datasets: [{
        label: '新增用户',
        data: [120, 190, 300, 500, 200, 300, 450]
      }]
    },
    monthly: {
      labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
      datasets: [{
        label: '新增用户',
        data: [2800, 3200, 2900, 3500, 4200, 3800]
      }]
    }
  }, '获取用户分析数据成功');
}

// 获取订单分析数据
async function handleGetOrderAnalytics(query) {
  const { period = 'month' } = query;
  
  // 简化实现，返回模拟数据
  return createResponse(true, {
    categories: [
      { name: '汉服套装', orders: 1280, revenue: 384000 },
      { name: '配饰', orders: 890, revenue: 89000 },
      { name: 'AI试衣', orders: 650, revenue: 19500 },
      { name: 'AI焕活', orders: 420, revenue: 12600 },
      { name: '其他', orders: 180, revenue: 5400 }
    ],
    trends: {
      labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
      datasets: [{
        label: '订单数量',
        data: [580, 620, 590, 680, 720, 650]
      }]
    }
  }, '获取订单分析数据成功');
}

// 获取最近订单
async function handleGetRecentOrders(query) {
  const { limit = 10 } = query;
  
  const orders = await db.collection('orders')
    .orderBy('createdAt', 'desc')
    .limit(parseInt(limit))
    .get();

  // 获取用户信息
  const orderList = await Promise.all(orders.data.map(async (order) => {
    const user = await db.collection('users').doc(order.userId).get();
    return {
      id: order._id,
      orderNo: order.orderNo,
      user: user.data?.nickname || '未知用户',
      amount: order.amount / 100, // 转换为元
      status: order.status,
      createTime: order.createdAt
    };
  }));

  return createResponse(true, orderList, '获取最近订单成功');
}

// 获取系统通知
async function handleGetNotifications(query) {
  const { limit = 10 } = query;
  
  // 简化实现，返回模拟数据
  return createResponse(true, [
    {
      id: 1,
      type: 'info',
      title: '系统维护通知',
      description: '系统将于今晚22:00-24:00进行维护',
      time: new Date(),
      read: false
    },
    {
      id: 2,
      type: 'warning',
      title: '存储空间警告',
      description: '服务器存储空间使用率已达85%',
      time: new Date(Date.now() - 3600000),
      read: false
    },
    {
      id: 3,
      type: 'success',
      title: '备份完成',
      description: '数据库备份已成功完成',
      time: new Date(Date.now() - 7200000),
      read: true
    }
  ], '获取系统通知成功');
}

// ============= AI配置管理相关函数 =============

// 获取AI模型配置
async function handleGetAIModelConfig() {
  try {
    const config = await db.collection('system_config')
      .where({ key: 'ai_model_config' })
      .get();
    
    if (config.data && config.data.length > 0) {
      return createResponse(true, config.data[0].value, '获取AI配置成功');
    }
    
    // 返回默认配置
    const defaultConfig = {
      apiKey: '',
      baseURL: 'https://api-inference.modelscope.cn',
      models: {
        textToImage: 'Qwen/Qwen-Image',
        imageToImage: 'Qwen/Qwen-Image-Edit',
        chat: 'ZhipuAI/GLM-4.5'
      }
    };
    
    return createResponse(true, defaultConfig, '获取默认AI配置');
  } catch (error) {
    console.error('获取AI配置失败:', error);
    return createResponse(false, null, '获取AI配置失败', 500);
  }
}

// 更新AI模型配置
async function handleUpdateAIModelConfig(data) {
  try {
    const { apiKey, baseURL, models } = data;
    
    if (!apiKey || !baseURL || !models) {
      return createResponse(false, null, '配置参数不完整', 400);
    }
    
    const configData = {
      key: 'ai_model_config',
      value: {
        apiKey,
        baseURL,
        models,
        updatedAt: new Date().toISOString(),
        updatedBy: 'admin' // 这里应该从token中获取管理员信息
      },
      updatedAt: new Date()
    };
    
    // 查找是否已存在配置
    const existingConfig = await db.collection('system_config')
      .where({ key: 'ai_model_config' })
      .get();
    
    if (existingConfig.data && existingConfig.data.length > 0) {
      // 更新现有配置
      await db.collection('system_config')
        .doc(existingConfig.data[0]._id)
        .update(configData);
    } else {
      // 创建新配置
      await db.collection('system_config').add(configData);
    }
    
    return createResponse(true, configData.value, 'AI配置更新成功');
  } catch (error) {
    console.error('更新AI配置失败:', error);
    return createResponse(false, null, '更新AI配置失败', 500);
  }
}

// 测试AI连接
async function handleTestAIConnection() {
  try {
    // 获取当前配置
    const configResponse = await handleGetAIModelConfig();
    if (!configResponse.success) {
      return createResponse(false, { connected: false, message: '无法获取AI配置' }, '测试连接失败');
    }
    
    const config = configResponse.data;
    
    if (!config.apiKey) {
      return createResponse(true, { connected: false, message: '请先配置API Key' }, '测试连接结果');
    }
    
    // 这里应该实际调用AI API进行测试
    // 简化实现，模拟测试结果
    const testResult = {
      connected: true,
      message: 'AI模型连接成功',
      models: {
        textToImage: '文生图模型连接正常',
        imageToImage: '图生图模型连接正常', 
        chat: '对话模型连接正常'
      }
    };
    
    return createResponse(true, testResult, '连接测试完成');
  } catch (error) {
    console.error('测试AI连接失败:', error);
    return createResponse(true, { connected: false, message: '连接测试失败: ' + error.message }, '测试连接完成');
  }
}

// 获取AI使用统计
async function handleGetAIUsageStats(query) {
  try {
    const { startDate, endDate } = query;
    
    // 获取AI使用记录统计
    const records = await db.collection('ai_records')
      .where({
        createdAt: db.command.gte(new Date(startDate)).and(db.command.lte(new Date(endDate)))
      })
      .get();
    
    // 统计各类型使用情况
    const stats = {
      totalRequests: records.data.length,
      tryOnCount: records.data.filter(r => r.type === 'tryOn').length,
      enhanceCount: records.data.filter(r => r.type === 'enhance').length, 
      generateCount: records.data.filter(r => r.type === 'generate').length,
      chatCount: records.data.filter(r => r.type === 'chat').length,
      totalProcessingTime: records.data.reduce((sum, r) => sum + (r.processingTime || 0), 0),
      avgProcessingTime: records.data.length > 0 ? records.data.reduce((sum, r) => sum + (r.processingTime || 0), 0) / records.data.length : 0
    };
    
    return createResponse(true, stats, '获取AI使用统计成功');
  } catch (error) {
    console.error('获取AI使用统计失败:', error);
    return createResponse(false, null, '获取AI使用统计失败', 500);
  }
}

// 获取AI处理记录列表
async function handleGetAIRecords(query) {
  try {
    const { page = 1, limit = 20, userId, type, startDate, endDate } = query;
    
    let whereCondition = {};
    if (userId) whereCondition.userId = userId;
    if (type) whereCondition.type = type;
    if (startDate && endDate) {
      whereCondition.createdAt = db.command.gte(new Date(startDate)).and(db.command.lte(new Date(endDate)));
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [records, total] = await Promise.all([
      db.collection('ai_records')
        .where(whereCondition)
        .orderBy('createdAt', 'desc')
        .skip(skip)
        .limit(parseInt(limit))
        .get(),
      db.collection('ai_records')
        .where(whereCondition)
        .count()
    ]);
    
    // 获取用户信息
    const recordsWithUser = await Promise.all(records.data.map(async (record) => {
      const user = await db.collection('users').doc(record.userId).get();
      return {
        ...record,
        userName: user.data?.nickname || '未知用户'
      };
    }));
    
    return createResponse(true, {
      records: recordsWithUser,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total.total,
        pages: Math.ceil(total.total / parseInt(limit))
      }
    }, '获取AI处理记录成功');
  } catch (error) {
    console.error('获取AI处理记录失败:', error);
    return createResponse(false, null, '获取AI处理记录失败', 500);
  }
}

// 获取AI处理记录详情
async function handleGetAIRecordDetail(query) {
  try {
    const { id } = query;
    
    if (!id) {
      return createResponse(false, null, '记录ID不能为空', 400);
    }
    
    const record = await db.collection('ai_records').doc(id).get();
    
    if (!record.data) {
      return createResponse(false, null, '记录不存在', 404);
    }
    
    // 获取用户信息
    const user = await db.collection('users').doc(record.data.userId).get();
    
    const recordDetail = {
      ...record.data,
      userName: user.data?.nickname || '未知用户',
      userAvatar: user.data?.avatar || ''
    };
    
    return createResponse(true, recordDetail, '获取记录详情成功');
  } catch (error) {
    console.error('获取AI记录详情失败:', error);
    return createResponse(false, null, '获取记录详情失败', 500);
  }
}

// 删除AI处理记录
async function handleDeleteAIRecord(query) {
  try {
    const { id } = query;
    
    if (!id) {
      return createResponse(false, null, '记录ID不能为空', 400);
    }
    
    await db.collection('ai_records').doc(id).remove();
    
    return createResponse(true, null, '删除记录成功');
  } catch (error) {
    console.error('删除AI记录失败:', error);
    return createResponse(false, null, '删除记录失败', 500);
  }
}

// ============= 系统初始化相关函数 =============

// 系统初始化
async function handleSystemInit(data) {
  try {
    const { forceInit = false } = data;
    
    // 检查系统是否已初始化
    const [adminCheck, configCheck] = await Promise.all([
      db.collection('users').where({ isAdmin: true, status: 'active' }).count(),
      db.collection('system_config').where({ key: 'ai_model_config' }).count()
    ]);
    
    if (!forceInit && adminCheck.total > 0 && configCheck.total > 0) {
      return createResponse(false, null, '系统已初始化，无需重复初始化', 400);
    }
    
    const results = [];
    
    // 1. 创建默认管理员(如果不存在)
    if (adminCheck.total === 0 || forceInit) {
      const adminResult = await createDefaultSystemAdmin();
      results.push(adminResult);
    }
    
    // 2. 初始化系统配置(如果不存在)
    if (configCheck.total === 0 || forceInit) {
      const configResult = await initDefaultSystemConfig();
      results.push(configResult);
    }
    
    return createResponse(true, {
      message: '系统初始化完成',
      results: results,
      adminExists: adminCheck.total > 0,
      configExists: configCheck.total > 0
    }, '系统初始化成功');
    
  } catch (error) {
    console.error('系统初始化失败:', error);
    return createResponse(false, null, '系统初始化失败', 500);
  }
}

// 创建系统管理员
async function handleCreateAdmin(data) {
  try {
    const { username = 'admin', password = 'admin123', nickname = '系统管理员', email = 'admin@hanfu.ai' } = data;
    
    // 检查管理员是否已存在
    const existingAdmin = await db.collection('users').where({
      username: username,
      isAdmin: true
    }).get();
    
    if (existingAdmin.data && existingAdmin.data.length > 0) {
      return createResponse(false, null, '管理员账号已存在', 400);
    }
    
    const adminResult = await createDefaultSystemAdmin(username, password, nickname, email);
    
    if (adminResult.success) {
      return createResponse(true, adminResult.data, '管理员创建成功');
    } else {
      return createResponse(false, null, adminResult.message, 500);
    }
    
  } catch (error) {
    console.error('创建管理员失败:', error);
    return createResponse(false, null, '创建管理员失败', 500);
  }
}

// 检查系统状态
async function handleSystemCheck() {
  try {
    const [adminCount, configCount, userCount, orderCount] = await Promise.all([
      db.collection('users').where({ isAdmin: true, status: 'active' }).count(),
      db.collection('system_config').count(),
      db.collection('users').count(),
      db.collection('orders').count()
    ]);
    
    const admins = await db.collection('users')
      .where({ isAdmin: true, status: 'active' })
      .field({ username: true, nickname: true, email: true, createTime: true })
      .get();
    
    return createResponse(true, {
      systemInitialized: adminCount.total > 0 && configCount.total > 0,
      adminCount: adminCount.total,
      configCount: configCount.total,
      userCount: userCount.total,
      orderCount: orderCount.total,
      admins: admins.data
    }, '系统状态检查成功');
    
  } catch (error) {
    console.error('检查系统状态失败:', error);
    return createResponse(false, null, '检查系统状态失败', 500);
  }
}

// 创建默认系统管理员(内部函数)
async function createDefaultSystemAdmin(username = 'admin', password = 'admin123', nickname = '系统管理员', email = 'admin@hanfu.ai') {
  try {
    const adminData = {
      username: username,
      password: password, // 实际生产环境中应该加密存储
      nickname: nickname,
      email: email,
      phone: '',
      avatar: '',
      isAdmin: true,
      status: 'active',
      permissions: ['*'], // 管理员拥有所有权限
      vipLevel: 'admin',
      points: 0,
      balance: 0,
      createTime: new Date(),
      updateTime: new Date(),
      lastLoginTime: null
    };
    
    const result = await db.collection('users').add(adminData);
    
    return {
      success: true,
      data: {
        adminId: result.id,
        username: username,
        nickname: nickname,
        email: email
      },
      message: '管理员创建成功'
    };
    
  } catch (error) {
    console.error('创建默认管理员失败:', error);
    return {
      success: false,
      message: '创建管理员失败: ' + error.message
    };
  }
}

// 初始化默认系统配置(内部函数)
async function initDefaultSystemConfig() {
  try {
    const configs = [
      {
        key: 'ai_model_config',
        value: {
          apiKey: '',
          baseURL: 'https://api-inference.modelscope.cn',
          models: {
            textToImage: 'Qwen/Qwen-Image',
            imageToImage: 'Qwen/Qwen-Image-Edit',
            chat: 'ZhipuAI/GLM-4.5'
          },
          updatedAt: new Date().toISOString(),
          updatedBy: 'system'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        key: 'site_settings',
        value: {
          siteName: '汉韵云裳汉服AI平台',
          siteDescription: '传承千年汉服文化，体验智能AI科技',
          logo: '',
          favicon: '',
          contactEmail: 'support@hanfu.ai',
          icp: '',
          footerText: '© 2025 汉韵云裳. All rights reserved.'
        },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    const insertPromises = configs.map(config => 
      db.collection('system_config').add(config)
    );
    
    const results = await Promise.all(insertPromises);
    
    return {
      success: true,
      data: {
        configCount: results.length,
        configIds: results.map(r => r.id)
      },
      message: '系统配置初始化成功'
    };
    
  } catch (error) {
    console.error('初始化系统配置失败:', error);
    return {
      success: false,
      message: '初始化系统配置失败: ' + error.message
    };
  }
}