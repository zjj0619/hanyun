# 汉服AI平台部署指南

## 项目概述

汉服AI平台是一个基于Vue 3 + TypeScript + 腾讯云CloudBase的全栈应用，提供AI试衣、AI焕活、社区交流、VIP会员等功能，集成微信登录和微信支付。

### 技术架构
- **前端**: Vue 3 + TypeScript + Vite + TDesign UI + Pinia
- **后端**: 腾讯云CloudBase (云函数 + 数据库)
- **部署**: EdgeOne CDN加速 + 静态托管
- **支付**: 微信支付
- **AI服务**: Gemini + Qwen多模态模型

## 环境准备

### 1. 开发环境要求
- Node.js 18+ 
- npm 或 yarn
- Git

### 2. 腾讯云账号准备
- 开通腾讯云账号
- 开通CloudBase服务
- 开通EdgeOne服务
- 申请微信开放平台账号（用于微信登录和支付）

## CloudBase环境配置

### 1. 创建CloudBase环境

已创建环境：`hanyun-1-2g8wxzk34eba8d6a`

### 2. 数据库集合

已创建以下集合：
- `users` - 用户信息
- `hanfu_works` - 汉服作品
- `posts` - 社区帖子
- `comments` - 评论
- `orders` - 订单信息
- `payments` - 支付记录
- `user_purchases` - 用户购买记录

### 3. 云函数部署

已部署以下云函数：
- `auth` - 用户认证服务
- `ai-service` - AI服务
- `payment` - 支付服务

### 4. 安全规则配置

所有数据库集合已设置为PRIVATE权限，确保数据安全。

## 前端项目配置

### 1. 安装依赖

```bash
cd hanfu-ai-platform
npm install
```

### 2. 环境变量配置

创建 `.env.local` 文件：

```env
# CloudBase配置
VITE_CLOUDBASE_ENV=hanyun-1-2g8wxzk34eba8d6a
VITE_CLOUDBASE_REGION=ap-shanghai

# 微信配置
VITE_WECHAT_APP_ID=your_wechat_app_id
VITE_WECHAT_APP_SECRET=your_wechat_app_secret

# AI服务配置
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_QWEN_API_KEY=your_qwen_api_key
```

### 3. 本地开发

```bash
npm run dev
```

访问 http://localhost:5173

## 微信集成配置

### 1. 微信开放平台配置

1. 登录微信开放平台 https://open.weixin.qq.com/
2. 创建网站应用
3. 获取AppID和AppSecret
4. 配置授权回调域名

### 2. 微信支付配置

1. 申请微信商户号
2. 配置支付参数到云函数环境变量：
   - `WECHAT_APP_ID`
   - `WECHAT_MCH_ID`
   - `WECHAT_PAY_KEY`
   - `WECHAT_NOTIFY_URL`

### 3. 云函数环境变量更新

```bash
# 使用CloudBase CLI更新环境变量
tcb functions:config:update payment --env-variables WECHAT_APP_ID=your_app_id
```

## EdgeOne CDN配置

### 1. 创建EdgeOne站点

1. 登录腾讯云EdgeOne控制台
2. 添加站点域名
3. 配置DNS解析

### 2. 静态资源加速

1. 配置源站为CloudBase静态托管域名
2. 设置缓存规则：
   - HTML文件：不缓存
   - CSS/JS文件：缓存30天
   - 图片文件：缓存7天

### 3. 安全配置

1. 开启DDoS防护
2. 配置Web应用防火墙
3. 设置访问频率限制

## 生产环境部署

### 1. 构建项目

```bash
npm run build
```

### 2. 部署到CloudBase静态托管

```bash
# 安装CloudBase CLI
npm install -g @cloudbase/cli

# 登录
tcb login

# 部署静态文件
tcb hosting deploy dist -e hanyun-1-2g8wxzk34eba8d6a
```

### 3. 配置自定义域名

1. 在CloudBase控制台绑定自定义域名
2. 配置SSL证书
3. 设置域名解析

## 功能使用指南

### 1. 用户注册登录

- 支持邮箱注册登录
- 支持微信一键登录
- 自动同步用户信息

### 2. AI试衣功能

1. 上传个人照片
2. 选择汉服款式
3. 调整参数设置
4. 生成试衣效果
5. 保存或分享作品

### 3. AI焕活功能

1. 上传汉服图片
2. 选择焕活类型
3. 设置增强参数
4. 生成高清效果
5. 下载处理结果

### 4. VIP会员购买

1. 访问VIP页面
2. 选择会员套餐
3. 微信支付购买
4. 享受VIP特权

### 5. 社区功能

1. 发布汉服作品
2. 参与话题讨论
3. 点赞评论互动
4. 关注其他用户

## 管理后台使用

### 1. 访问管理后台

```bash
cd hanfu-admin-platform
npm install
npm run dev
```

访问 http://localhost:5174

### 2. 管理功能

- 用户管理
- 内容审核
- 订单管理
- 数据统计
- 系统设置

## 监控和维护

### 1. 性能监控

- CloudBase控制台查看函数调用量
- EdgeOne控制台查看CDN使用情况
- 前端性能监控

### 2. 日志查看

```bash
# 查看云函数日志
tcb functions:log auth -e hanyun-1-2g8wxzk34eba8d6a
```

### 3. 数据备份

- 定期备份数据库
- 备份静态资源
- 备份云函数代码

## 常见问题

### 1. 微信登录失败

- 检查AppID配置
- 确认回调域名设置
- 验证网络环境

### 2. 支付失败

- 检查商户号配置
- 确认支付密钥
- 验证回调地址

### 3. AI服务异常

- 检查API密钥
- 确认服务额度
- 查看错误日志

### 4. 图片上传失败

- 检查存储权限
- 确认文件大小限制
- 验证文件格式

## 安全注意事项

### 1. 密钥管理

- 不要在前端暴露敏感信息
- 定期更换API密钥
- 使用环境变量存储配置

### 2. 数据安全

- 设置合适的数据库权限
- 启用HTTPS访问
- 定期安全检查

### 3. 用户隐私

- 遵守数据保护法规
- 明确隐私政策
- 安全处理用户数据

## 技术支持

如遇到问题，可以通过以下方式获取帮助：

1. 查看腾讯云CloudBase文档
2. 查看EdgeOne使用指南
3. 联系技术支持团队

## 更新日志

### v1.0.0 (2024-01-10)
- 完成基础功能开发
- 集成微信登录和支付
- 部署到生产环境

---

**注意**: 本指南基于当前项目配置编写，实际部署时请根据具体情况调整配置参数。