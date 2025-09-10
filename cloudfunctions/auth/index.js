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
const auth = app.auth();

/**
 * 统一的云函数入口
 */
exports.main = async (event) => {
  const { action, data } = event;

  try {
    switch (action) {
      case 'wechat_login':
        return await wechatLogin(data);
      case 'register':
        return await register(data);
      case 'login':
        return await login(data);
      case 'getUserInfo':
        return await getUserInfo(data);
      case 'updateProfile':
        return await updateProfile(data);
      case 'verifyToken':
        return await verifyToken(data);
      case 'setAdminRole':
        return await setAdminRole(data);
      default:
        return createResponse(false, null, '无效的操作类型', 400);
    }
  } catch (error) {
    console.error('Auth function error:', error);
    return createResponse(false, null, '认证处理失败: ' + error.message, 500);
  }
};

/**
 * 微信登录
 */
async function wechatLogin(data) {
  try {
    const { code, userInfo } = data;
    
    if (!code) {
      return createResponse(false, null, '微信code不能为空', 400);
    }

    // 模拟微信登录逻辑，实际应该调用微信API
    const openid = `wx_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    
    // 检查用户是否已存在
    const userRecord = await db.collection('users').where({
      openid: openid
    }).get();

    let userData;
    if (userRecord.data.length === 0) {
      // 新用户注册
      userData = {
        openid: openid,
        nickname: userInfo?.nickName || '微信用户',
        avatar: userInfo?.avatarUrl || '',
        gender: userInfo?.gender || 0,
        city: userInfo?.city || '',
        province: userInfo?.province || '',
        country: userInfo?.country || '',
        createTime: new Date(),
        updateTime: new Date(),
        status: 'active',
        balance: 0,
        vipLevel: 0,
        lastLoginTime: new Date()
      };
      
      const result = await db.collection('users').add(userData);
      userData._id = result.id;
    } else {
      // 已存在用户
      userData = userRecord.data[0];
      // 更新最后登录时间
      await db.collection('users').doc(userData._id).update({
        lastLoginTime: new Date()
      });
    }

    // 生成登录token（模拟）
    const token = `token_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    
    return createResponse(true, {
      user: userData,
      token: token
    }, '登录成功');

  } catch (error) {
    console.error('微信登录错误:', error);
    return createResponse(false, null, '登录失败，请稍后重试', 500);
  }
};

/**
 * 用户注册
 */
async function register(data) {
  try {
    const { username, password, email, phone } = data;
    
    if (!username || !password) {
      return createResponse(false, null, '用户名和密码不能为空', 400);
    }

    // 检查用户名是否已存在
    const existingUser = await db.collection('users').where({
      username: username
    }).get();

    if (existingUser.data.length > 0) {
      return createResponse(false, null, '用户名已存在', 400);
    }

    const userData = {
      username: username,
      password: password, // 实际应该加密存储
      email: email || '',
      phone: phone || '',
      nickname: username,
      avatar: '',
      createTime: new Date(),
      updateTime: new Date(),
      status: 'active',
      balance: 0,
      vipLevel: 0,
      lastLoginTime: new Date()
    };

    const result = await db.collection('users').add(userData);
    userData._id = result.id;

    // 生成登录token
    const token = `token_${Date.now()}_${Math.random().toString(36).substr(2)}`;

    return createResponse(true, {
      user: userData,
      token: token
    }, '注册成功');

  } catch (error) {
    console.error('用户注册错误:', error);
    return createResponse(false, null, '注册失败，请稍后重试', 500);
  }
};

/**
 * 用户登录
 */
async function login(data) {
  try {
    const { username, password } = data;
    
    if (!username || !password) {
      return createResponse(false, null, '用户名和密码不能为空', 400);
    }

    // 查找用户
    const userRecord = await db.collection('users').where({
      username: username,
      password: password // 实际应该使用加密验证
    }).get();

    if (userRecord.data.length === 0) {
      return createResponse(false, null, '用户名或密码错误', 401);
    }

    const userData = userRecord.data[0];
    
    // 更新最后登录时间
    await db.collection('users').doc(userData._id).update({
      lastLoginTime: new Date()
    });

    // 生成登录token
    const token = `token_${Date.now()}_${Math.random().toString(36).substr(2)}`;

    return createResponse(true, {
      user: userData,
      token: token
    }, '登录成功');

  } catch (error) {
    console.error('用户登录错误:', error);
    return createResponse(false, null, '登录失败，请稍后重试', 500);
  }
};

/**
 * 获取用户信息
 */
async function getUserInfo(data) {
  try {
    const { userId, token } = data;
    
    if (!userId) {
      return createResponse(false, null, '用户ID不能为空', 400);
    }

    // 验证token（模拟）
    if (!token || !token.startsWith('token_')) {
      return createResponse(false, null, '无效的token', 401);
    }

    const userRecord = await db.collection('users').doc(userId).get();
    
    if (!userRecord.data) {
      return createResponse(false, null, '用户不存在', 404);
    }

    // 过滤敏感信息
    const userData = { ...userRecord.data };
    delete userData.password;

    return createResponse(true, userData, '获取用户信息成功');

  } catch (error) {
    console.error('获取用户信息错误:', error);
    return createResponse(false, null, '获取用户信息失败', 500);
  }
};

/**
 * 更新用户资料
 */
async function updateProfile(data) {
  try {
    const { userId, updates, token } = data;
    
    if (!userId) {
      return createResponse(false, null, '用户ID不能为空', 400);
    }

    // 验证token
    if (!token || !token.startsWith('token_')) {
      return createResponse(false, null, '无效的token', 401);
    }

    // 检查用户是否存在
    const userRecord = await db.collection('users').doc(userId).get();
    if (!userRecord.data) {
      return createResponse(false, null, '用户不存在', 404);
    }

    // 允许更新的字段
    const allowedUpdates = ['nickname', 'avatar', 'email', 'phone', 'gender', 'city', 'province', 'country'];
    const updateData = {};
    
    for (const key in updates) {
      if (allowedUpdates.includes(key)) {
        updateData[key] = updates[key];
      }
    }

    updateData.updateTime = new Date();

    await db.collection('users').doc(userId).update(updateData);

    // 获取更新后的用户信息
    const updatedUser = await db.collection('users').doc(userId).get();
    const userData = { ...updatedUser.data };
    delete userData.password;

    return createResponse(true, userData, '更新用户资料成功');

  } catch (error) {
    console.error('更新用户资料错误:', error);
    return createResponse(false, null, '更新用户资料失败', 500);
  }
};

/**
 * 验证token有效性
 */
async function verifyToken(data) {
  try {
    const { token } = data;
    
    if (!token || !token.startsWith('token_')) {
      return createResponse(false, null, '无效的token', 401);
    }

    // 模拟token验证，实际应该检查token有效期等
    return createResponse(true, { isValid: true }, 'token验证成功');

  } catch (error) {
    console.error('token验证错误:', error);
    return createResponse(false, null, 'token验证失败', 500);
  }
};

/**
 * 设置管理员权限
 */
async function setAdminRole(data) {
  try {
    const { userId, isAdmin = true } = data;
    
    if (!userId) {
      return createResponse(false, null, '用户ID不能为空', 400);
    }

    // 检查用户是否存在
    const userRecord = await db.collection('users').doc(userId).get();
    if (!userRecord.data) {
      return createResponse(false, null, '用户不存在', 404);
    }

    // 更新管理员权限
    await db.collection('users').doc(userId).update({
      isAdmin: isAdmin,
      updateTime: new Date()
    });

    return createResponse(true, { userId, isAdmin }, '管理员权限设置成功');

  } catch (error) {
    console.error('设置管理员权限错误:', error);
    return createResponse(false, null, '设置管理员权限失败', 500);
  }
};