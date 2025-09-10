const express = require('express');
const cors = require('cors');
const { main } = require('./index.js');

const app = express();
const port = 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 模拟云函数事件格式
function createCloudbaseEvent(req) {
  return {
    path: req.path,
    method: req.method,
    query: req.query,
    body: req.body,
    headers: req.headers
  };
}

// 处理管理端API请求 - 使用基础路径
app.use('/api/admin', async (req, res) => {
  try {
    const event = createCloudbaseEvent(req);
    const result = await main(event);
    
    res.status(result.code || 200).json(result);
  } catch (error) {
    console.error('API处理错误:', error);
    res.status(500).json({
      success: false,
      code: 500,
      data: null,
      message: '服务器内部错误',
      timestamp: new Date().toISOString()
    });
  }
});

// 处理根路径的action模式调用
app.use('/api', async (req, res) => {
  try {
    const event = createCloudbaseEvent(req);
    const result = await main(event);
    
    res.status(result.code || 200).json(result);
  } catch (error) {
    console.error('API处理错误:', error);
    res.status(500).json({
      success: false,
      code: 500,
      data: null,
      message: '服务器内部错误',
      timestamp: new Date().toISOString()
    });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 启动服务器
app.listen(port, () => {
  console.log(`Admin API 服务器运行在 http://localhost:${port}`);
  console.log('可用接口:');
  console.log('  GET    /api/admin/auth/profile');
  console.log('  GET    /api/admin/dashboard/stats');
  console.log('  GET    /api/admin/admins');
  console.log('  POST   /api/admin/auth/login');
  console.log('  GET    /health');
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n正在关闭服务器...');
  process.exit(0);
});

module.exports = app;