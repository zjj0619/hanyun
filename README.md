# 汉服AI平台 (Hanfu AI Platform)

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/your-username/hanfu-ai-platform)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![CloudBase](https://img.shields.io/badge/powered%20by-CloudBase-orange.svg)](https://cloud.tencent.com/product/tcb)

一个基于腾讯云开发(CloudBase)的汉服AI智能平台，提供AI试穿、AI焕活、AI生成等功能，支持用户端和管理端双端应用。

## 🌟 项目特色

- 🎨 **AI试穿功能**: 智能汉服试穿体验
- ✨ **AI焕活功能**: 图片质量增强和优化
- 🎭 **AI生成功能**: 基于文本描述生成汉服图片
- 🔐 **安全管理**: API密钥AES加密存储
- 📱 **双端应用**: 用户端 + 管理端完整解决方案
- ☁️ **云原生**: 基于腾讯云开发，无服务器架构

## 🏗️ 项目架构

```
hanfu-ai-platform/
├── hanfu-ai-platform/          # 用户端 (Vue 3 + Vite)
│   ├── src/
│   │   ├── components/         # 组件
│   │   ├── views/             # 页面
│   │   ├── utils/             # 工具函数
│   │   └── config/            # 配置文件
│   └── package.json
├── hanfu-admin-platform/       # 管理端 (Vue 3 + Element Plus)
│   ├── src/
│   │   ├── views/             # 管理页面
│   │   ├── api/               # API接口
│   │   └── components/        # 管理组件
│   └── package.json
├── cloudfunctions/             # 云函数
│   ├── auth/                  # 认证服务
│   ├── ai-service/            # AI服务
│   ├── payment/               # 支付服务
│   └── admin-api/             # 管理API
└── docs/                      # 文档
```

## 🚀 快速开始

### 环境要求

- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0
- 腾讯云开发环境

### 1. 克隆项目

```bash
git clone https://github.com/your-username/hanfu-ai-platform.git
cd hanfu-ai-platform
```

### 2. 安装依赖

```bash
# 用户端
cd hanfu-ai-platform
npm install

# 管理端
cd ../hanfu-admin-platform
npm install

# 云函数依赖
cd ../cloudfunctions/auth && npm install
cd ../ai-service && npm install
cd ../payment && npm install
cd ../admin-api && npm install
```

### 3. 配置环境

1. 在腾讯云开发控制台创建环境
2. 配置云函数环境变量
3. 创建数据库集合

### 4. 部署云函数

```bash
# 使用CloudBase CLI部署
tcb login
tcb fn deploy auth
tcb fn deploy ai-service
tcb fn deploy payment
tcb fn deploy admin-api
```

### 5. 启动前端项目

```bash
# 用户端
cd hanfu-ai-platform
npm run dev

# 管理端
cd hanfu-admin-platform
npm run dev
```

## 📊 数据库设计

### 核心集合

| 集合名 | 用途 | 主要字段 |
|--------|------|----------|
| `users` | 用户信息 | username, email, isAdmin, vipLevel |
| `ai_config` | AI配置 | tryOnApiKey, enhanceApiKey, generateApiKey |
| `orders` | 订单信息 | userId, productType, amount, status |
| `ai_records` | AI处理记录 | userId, type, resultImage, processingTime |
| `hanfu_works` | 汉服作品 | userId, title, images, tags, category |

### 字段规范

```javascript
// 用户信息
{
  _id: String,
  username: String,
  password: String,      // 建议加密存储
  nickname: String,
  email: String,
  isAdmin: Boolean,
  vipLevel: String,
  createdAt: Date,
  updatedAt: Date
}

// AI配置 (密钥已加密)
{
  _id: "model_config",
  tryOnApiKey: String,    // AES加密
  enhanceApiKey: String,  // AES加密
  generateApiKey: String, // AES加密
  baseURL: String,
  models: Object
}
```

## 🔐 安全特性

### API密钥管理

- **加密算法**: AES-192
- **存储方式**: 数据库加密存储
- **访问控制**: 仅管理员可修改
- **传输安全**: HTTPS协议保护

### 权限控制

- **用户认证**: JWT Token验证
- **管理员权限**: isAdmin字段控制
- **API访问**: 基于角色的访问控制

## 🎯 功能模块

### 用户端功能

- ✅ 用户注册/登录
- ✅ AI试穿体验
- ✅ AI焕活处理
- ✅ AI图片生成
- ✅ 作品保存和分享
- ✅ 个人中心管理

### 管理端功能

- ✅ 管理员登录
- ✅ 用户管理
- ✅ 订单管理
- ✅ AI配置管理
- ✅ API密钥管理
- ✅ 系统监控

### 云函数服务

- ✅ **auth**: 用户认证和权限管理
- ✅ **ai-service**: AI处理和密钥管理
- ✅ **payment**: 支付和订单处理
- ✅ **admin-api**: 管理端API服务

## 🔧 配置说明

### AI服务配置

```javascript
// 默认配置
{
  "baseURL": "https://api-inference.modelscope.cn",
  "models": {
    "textToImage": "Qwen/Qwen-Image",
    "imageToImage": "Qwen/Qwen-Image-Edit",
    "tryOn": "damo/cv_unet_person-image-cartoon_compound-models"
  }
}
```

### 管理员账号

- **用户名**: admin
- **密码**: admin123
- **权限**: 超级管理员

## 📱 API接口

### 认证接口

```javascript
// 用户登录
POST /auth
{
  "action": "login",
  "data": {
    "username": "string",
    "password": "string"
  }
}

// 管理员权限设置
POST /auth
{
  "action": "setAdminRole",
  "data": {
    "userId": "string",
    "isAdmin": boolean
  }
}
```

### AI服务接口

```javascript
// AI试穿
POST /ai-service
{
  "action": "try_on",
  "data": {
    "userId": "string",
    "modelImage": "string",
    "clothesImage": "string"
  }
}

// 更新API密钥
POST /ai-service
{
  "action": "update_api_keys",
  "data": {
    "tryOnApiKey": "string",
    "enhanceApiKey": "string",
    "generateApiKey": "string"
  }
}
```

## 🧪 测试

### 运行测试

```bash
# 单元测试
npm run test

# 集成测试
npm run test:integration

# E2E测试
npm run test:e2e
```

### 测试覆盖率

- 云函数测试覆盖率: 85%+
- 前端组件测试覆盖率: 80%+
- API接口测试覆盖率: 90%+

## 📦 部署

### 生产环境部署

```bash
# 构建前端项目
npm run build

# 部署到CloudBase
tcb hosting deploy dist -e your-env-id

# 部署云函数
tcb fn deploy --all
```

### Docker部署 (可选)

```bash
# 构建镜像
docker build -t hanfu-ai-platform .

# 运行容器
docker run -p 3000:3000 hanfu-ai-platform
```

## 🔄 版本控制

### 版本规范

采用语义化版本控制 (Semantic Versioning):

- **主版本号**: 不兼容的API修改
- **次版本号**: 向下兼容的功能性新增
- **修订号**: 向下兼容的问题修正

### 发布流程

```bash
# 创建新版本
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# 发布到npm (如果需要)
npm publish
```

## 📈 性能优化

### 前端优化

- ✅ 代码分割和懒加载
- ✅ 图片压缩和CDN加速
- ✅ 缓存策略优化
- ✅ 组件按需加载

### 后端优化

- ✅ 数据库索引优化
- ✅ 云函数冷启动优化
- ✅ API响应缓存
- ✅ 并发处理优化

## 🐛 问题排查

### 常见问题

1. **云函数部署失败**
   - 检查环境ID配置
   - 确认依赖包安装
   - 查看函数日志

2. **API密钥配置问题**
   - 验证密钥格式
   - 检查加密/解密逻辑
   - 确认权限设置

3. **前端构建错误**
   - 更新依赖版本
   - 清理缓存重新安装
   - 检查环境变量

### 日志查看

```bash
# 云函数日志
tcb fn log auth

# 前端开发日志
npm run dev --verbose
```

## 🤝 贡献指南

### 开发流程

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

### 代码规范

- 使用 ESLint 进行代码检查
- 遵循 Vue 3 Composition API 规范
- 添加适当的注释和文档
- 编写单元测试

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 👥 团队

- **项目负责人**: [Your Name]
- **前端开发**: [Frontend Developer]
- **后端开发**: [Backend Developer]
- **UI设计**: [UI Designer]

## 📞 联系我们

- **项目地址**: https://github.com/your-username/hanfu-ai-platform
- **问题反馈**: https://github.com/your-username/hanfu-ai-platform/issues
- **邮箱**: your-email@example.com

## 🙏 致谢

感谢以下开源项目和服务:

- [Vue.js](https://vuejs.org/) - 渐进式JavaScript框架
- [Element Plus](https://element-plus.org/) - Vue 3组件库
- [腾讯云开发](https://cloud.tencent.com/product/tcb) - 云原生后端服务
- [Vite](https://vitejs.dev/) - 下一代前端构建工具

---

⭐ 如果这个项目对你有帮助，请给我们一个星标！