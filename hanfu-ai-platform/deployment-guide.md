# 汉韵云裳 - 腾讯云部署指南

## 项目概述

汉韵云裳是一个基于AI技术的汉服文化体验平台，融合了传统文化与现代科技，为用户提供AI试衣、古风焕活、海报创作、汉服设计等功能。

## 技术架构

### 前端技术栈
- **框架**: Vue 3 + TypeScript + Vite
- **UI组件**: TDesign Vue Next + 自定义汉服主题
- **状态管理**: Pinia
- **路由**: Vue Router
- **样式**: Tailwind CSS + 传统美学设计
- **图标**: Lucide Vue Next

### 后端技术栈
- **云服务**: 腾讯云 CloudBase
- **函数计算**: Node.js 云函数
- **数据库**: CloudBase MySQL
- **存储**: CloudBase 对象存储
- **CDN**: 腾讯云 EdgeOne
- **AI服务**: Gemini多模态模型 + Qwen大语言模型

## 部署准备

### 1. 环境要求
- Node.js 18+
- npm 或 yarn
- 腾讯云账号
- CloudBase CLI工具

### 2. 安装CloudBase CLI
```bash
npm install -g @cloudbase/cli
```

### 3. 登录腾讯云
```bash
tcb login
```

## CloudBase配置

### 1. 创建CloudBase环境
```bash
# 创建新环境
tcb env:create hanfu-platform --alias "汉韵云裳平台"

# 或使用现有环境
tcb env:list
```

### 2. 初始化CloudBase配置
在项目根目录创建 `cloudbaserc.json`:

```json
{
  "envId": "your-env-id",
  "version": "2.0",
  "$schema": "https://framework-1258016615.tcloudbaseapp.com/schema/latest.json",
  "framework": {
    "name": "vue",
    "plugins": {
      "client": {
        "use": "@cloudbase/framework-plugin-website",
        "inputs": {
          "buildCommand": "npm run build",
          "outputPath": "dist",
          "cloudPath": "/",
          "ignore": [
            ".git",
            ".gitignore",
            "node_modules",
            "cloudbaserc.js"
          ]
        }
      },
      "server": {
        "use": "@cloudbase/framework-plugin-function",
        "inputs": {
          "functionRootPath": "functions",
          "functions": [
            {
              "name": "api",
              "timeout": 60,
              "envVariables": {},
              "runtime": "Nodejs18.15",
              "memory": 256
            }
          ]
        }
      },
      "database": {
        "use": "@cloudbase/framework-plugin-database",
        "inputs": {
          "collections": [
            {
              "collectionName": "users",
              "description": "用户信息表"
            },
            {
              "collectionName": "works",
              "description": "用户作品表"
            },
            {
              "collectionName": "achievements",
              "description": "成就系统表"
            }
          ]
        }
      }
    }
  }
}
```

### 3. 环境变量配置
创建 `.env.production`:

```env
# CloudBase配置
VITE_CLOUDBASE_ENV_ID=your-env-id
VITE_CLOUDBASE_REGION=ap-shanghai

# AI服务配置
VITE_GEMINI_API_KEY=your-gemini-api-key
VITE_QWEN_API_KEY=your-qwen-api-key

# EdgeOne配置
VITE_EDGEONE_DOMAIN=your-domain.com
```

## 云函数开发

### 1. 创建云函数目录结构
```
functions/
├── api/
│   ├── index.js
│   ├── package.json
│   └── routes/
│       ├── auth.js
│       ├── ai.js
│       ├── community.js
│       └── achievements.js
```

### 2. 主函数入口 (functions/api/index.js)
```javascript
const tcb = require('@cloudbase/node-sdk');
const express = require('express');
const cors = require('cors');

const app = express();

// 初始化CloudBase
const tcbApp = tcb.init({
  env: process.env.TCB_ENV
});

const db = tcbApp.database();
const auth = tcbApp.auth();

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/auth', require('./routes/auth'));
app.use('/ai', require('./routes/ai'));
app.use('/community', require('./routes/community'));
app.use('/achievements', require('./routes/achievements'));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 导出云函数
exports.main = async (event, context) => {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, () => {
      const port = server.address().port;
      
      // 模拟HTTP请求
      const req = {
        method: event.httpMethod,
        url: event.path,
        headers: event.headers,
        body: event.body
      };
      
      app.handle(req, {
        status: (code) => ({ json: (data) => resolve({ statusCode: code, body: JSON.stringify(data) }) }),
        json: (data) => resolve({ statusCode: 200, body: JSON.stringify(data) })
      });
    });
  });
};
```

### 3. AI服务路由 (functions/api/routes/ai.js)
```javascript
const express = require('express');
const router = express.Router();

// AI试衣接口
router.post('/tryon', async (req, res) => {
  try {
    const { image, hanfuStyle } = req.body;
    
    // 调用AI模型进行试衣
    const result = await processAITryon(image, hanfuStyle);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// AI焕活接口
router.post('/revive', async (req, res) => {
  try {
    const { image, dynasty, style } = req.body;
    
    // 调用AI模型进行古风转换
    const result = await processAIRevive(image, dynasty, style);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// AI海报生成接口
router.post('/poster', async (req, res) => {
  try {
    const { image, template, options } = req.body;
    
    // 调用AI模型生成海报
    const result = await processAIPoster(image, template, options);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// AI汉服设计接口
router.post('/design', async (req, res) => {
  try {
    const { style, options } = req.body;
    
    // 调用AI模型生成汉服设计
    const result = await processAIDesign(style, options);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// AI历史顾问接口
router.post('/history-chat', async (req, res) => {
  try {
    const { message, character } = req.body;
    
    // 调用大语言模型进行对话
    const result = await processHistoryChat(message, character);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
```

## 数据库设计

### 1. 用户表 (users)
```sql
CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE,
  avatar_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  profile JSON,
  preferences JSON
);
```

### 2. 作品表 (works)
```sql
CREATE TABLE works (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  type ENUM('tryon', 'revive', 'poster', 'design') NOT NULL,
  title VARCHAR(200),
  description TEXT,
  image_url VARCHAR(500) NOT NULL,
  metadata JSON,
  likes_count INT DEFAULT 0,
  views_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 3. 成就表 (achievements)
```sql
CREATE TABLE achievements (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  badge_id VARCHAR(50) NOT NULL,
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  progress JSON,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE KEY unique_user_badge (user_id, badge_id)
);
```

## EdgeOne CDN配置

### 1. 域名配置
1. 在腾讯云控制台创建EdgeOne站点
2. 添加您的域名
3. 配置DNS解析

### 2. 缓存规则配置
```json
{
  "rules": [
    {
      "match": "*.js,*.css,*.png,*.jpg,*.jpeg,*.gif,*.svg,*.ico",
      "cache": {
        "ttl": 31536000,
        "browser_ttl": 31536000
      }
    },
    {
      "match": "/api/*",
      "cache": {
        "ttl": 0,
        "browser_ttl": 0
      }
    }
  ]
}
```

### 3. 安全配置
- 启用HTTPS
- 配置Web应用防火墙(WAF)
- 设置DDoS防护
- 配置访问频率限制

## 部署流程

### 1. 本地构建测试
```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

### 2. 部署到CloudBase
```bash
# 部署前端静态资源
tcb framework:deploy

# 或者分步部署
tcb hosting:deploy dist -e your-env-id

# 部署云函数
tcb functions:deploy api -e your-env-id
```

### 3. 配置自定义域名
```bash
# 绑定自定义域名
tcb hosting:domain:add your-domain.com -e your-env-id
```

## 监控与维护

### 1. 性能监控
- 使用CloudBase监控面板查看函数调用情况
- 配置告警规则
- 监控数据库性能

### 2. 日志管理
```javascript
// 在云函数中添加日志
console.log('AI处理开始', { userId, type });
console.error('AI处理失败', error);
```

### 3. 备份策略
- 定期备份数据库
- 备份用户上传的图片
- 版本控制代码

## 成本优化

### 1. 资源优化
- 合理设置云函数内存和超时时间
- 使用CDN减少源站压力
- 优化图片大小和格式

### 2. 缓存策略
- 静态资源长期缓存
- API响应适当缓存
- 使用浏览器缓存

### 3. 按需扩容
- 配置自动扩缩容
- 监控资源使用情况
- 优化数据库查询

## 安全最佳实践

### 1. 身份认证
- 使用CloudBase身份认证
- 实施JWT令牌验证
- 设置合理的会话超时

### 2. 数据安全
- 敏感数据加密存储
- 使用HTTPS传输
- 实施数据访问控制

### 3. API安全
- 实施请求频率限制
- 验证输入参数
- 防止SQL注入和XSS攻击

## 故障排查

### 1. 常见问题
- 云函数超时：增加超时时间或优化代码
- 数据库连接失败：检查网络和权限配置
- 静态资源404：检查构建和部署配置

### 2. 调试工具
- CloudBase控制台日志
- 浏览器开发者工具
- 网络请求监控

### 3. 联系支持
- 腾讯云技术支持
- CloudBase官方文档
- 社区论坛

## 总结

通过以上配置，您可以成功将汉韵云裳平台部署到腾讯云CloudBase和EdgeOne。这个架构具有高可用性、高性能和良好的扩展性，能够支持大量用户的并发访问。

记住定期更新依赖、监控系统性能、备份重要数据，确保平台稳定运行。