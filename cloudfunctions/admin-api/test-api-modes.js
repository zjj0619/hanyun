const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

// 测试REST模式
async function testRestMode() {
  console.log('=== 测试REST模式 ===');
  
  try {
    // 测试登录
    const loginResponse = await axios.post(`${BASE_URL}/admin/auth/login`, {
      email: 'admin@example.com',
      password: 'admin123'
    });
    console.log('REST登录响应:', loginResponse.data);
    
    // 测试获取管理员列表
    const adminListResponse = await axios.get(`${BASE_URL}/admin/admins`, {
      headers: { Authorization: `Bearer ${loginResponse.data.data.token}` }
    });
    console.log('REST管理员列表:', adminListResponse.data);
    
  } catch (error) {
    console.error('REST模式测试失败:', error.response?.data || error.message);
  }
}

// 测试Action模式
async function testActionMode() {
  console.log('\n=== 测试Action模式 ===');
  
  try {
    // 测试登录action
    const loginResponse = await axios.post(`${BASE_URL}`, {
      action: 'login',
      data: {
        email: 'admin@example.com',
        password: 'admin123'
      }
    });
    console.log('Action登录响应:', loginResponse.data);
    
    // 测试获取管理员列表action
    const adminListResponse = await axios.post(`${BASE_URL}`, {
      action: 'getAdminList',
      data: {
        page: 1,
        pageSize: 10
      }
    }, {
      headers: { Authorization: `Bearer ${loginResponse.data.data.token}` }
    });
    console.log('Action管理员列表:', adminListResponse.data);
    
  } catch (error) {
    console.error('Action模式测试失败:', error.response?.data || error.message);
  }
}

// 运行测试
async function runTests() {
  await testRestMode();
  await testActionMode();
}

runTests().catch(console.error);