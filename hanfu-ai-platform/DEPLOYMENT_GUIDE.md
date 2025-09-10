# 汉服AI平台部署指南

## 项目概述

汉服AI平台是一个集成了多种AI功能的现代化Web应用，包括AI试衣间、AI焕活馆、AI历史顾问、AI海报坊、AI汉服设计等功能。本指南将详细介绍如何使用腾讯云CloudBase和EdgeOne进行部署。

## 技术栈

- **前端**: Vue 3 + TypeScript + Vite
- **UI组件**: TDesign Vue Next + 自定义汉服主题
- **状态管理**: Pinia
- **路由**: Vue Router 4
- **图标**: Lucide Vue Next
- **样式**: Tailwind CSS + 中国传统美学设计
- **部署**: 腾讯云CloudBase + EdgeOne CDN

## 部署架构

```
用户请求 → EdgeOne CDN → CloudBase静态网站托管 → CloudBase云函数(API) → CloudBase数据库
```

## 第一步：准备工作

### 1.1 环境要求

- Node.js 18+ 
- npm 或 yarn
- 腾讯云账号
- 已开通CloudBase和EdgeOne服务

### 1.2 项目构建

```bash
# 安装依赖
npm install

# 构建生产版本
npm run build
```

构建完成后，`dist` 目录包含所有静态资源。

## 第二步：CloudBase部署

### 2.1 安装CloudBase CLI

```bash
npm install -g @cloudbase/cli
```

### 2.2 登录CloudBase

```bash
tcb login
```

### 2.3 初始化CloudBase项目

```bash
tcb init
```

选择：
- 选择关联已有环境或创建新环境
- 环境名称：`hanfu-ai-platform`
- 选择模板：`静态网站`

### 2.4 配置cloudbaserc.json

在项目根目录创建 `cloudbaserc.json`：

```json
{
  "envId": "your-env-id",
  "version": "2.0",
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
          "functionRootPath": "cloudfunctions",
          "functions": [
            {
              "name": "ai-service",
              "timeout": 60,
              "envVariables": {
                "GEMINI_API_KEY": "your-gemini-api-key",
                "QWEN_API_KEY": "your-qwen-api-key"
              },
              "runtime": "Nodejs18.15",
              "memorySize": 512
            }
          ]
        }
      }
    }
  }
}
```

### 2.5 创建云函数

创建 `cloudfunctions/ai-service/index.js`：

```javascript
const { Configuration, OpenAIApi } = require('openai');

exports.main = async (event, context) => {
  const { action, data } = event;
  
  try {
    switch (action) {
      case 'tryon':
        return await handleTryOn(data);
      case 'revive':
        return await handleRevive(data);
      case 'design':
        return await handleDesign(data);
      case 'poster':
        return await handlePoster(data);
      case 'history':
        return await handleHistory(data);
      default:
        throw new Error('Unknown action');
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

async function handleTryOn(data) {
  // AI试衣间逻辑
  const { userPhoto, hanfuStyle } = data;
  
  // 调用AI模型进行虚拟试穿
  const result = await callAIModel('tryon', {
    userPhoto,
    hanfuStyle
  });
  
  return {
    success: true,
    data: result
  };
}

async function handleRevive(data) {
  // AI焕活馆逻辑
  const { oldPhoto, dynasty, style } = data;
  
  // 调用AI模型进行照片修复和风格转换
  const result = await callAIModel('revive', {
    oldPhoto,
    dynasty,
    style
  });
  
  return {
    success: true,
    data: result
  };
}

async function handleDesign(data) {
  // AI汉服设计逻辑
  const { description, dynasty, elements } = data;
  
  // 调用AI模型生成汉服设计
  const result = await callAIModel('design', {
    description,
    dynasty,
    elements
  });
  
  return {
    success: true,
    data: result
  };
}

async function handlePoster(data) {
  // AI海报坊逻辑
  const { template, userPhoto, text } = data;
  
  // 调用AI模型生成海报
  const result = await callAIModel('poster', {
    template,
    userPhoto,
    text
  });
  
  return {
    success: true,
    data: result
  };
}

async function handleHistory(data) {
  // AI历史顾问逻辑
  const { question, context } = data;
  
  // 调用AI模型回答历史问题
  const result = await callAIModel('history', {
    question,
    context
  });
  
  return {
    success: true,
    data: result
  };
}

async function callAIModel(type, data) {
  // 这里集成实际的AI模型调用
  // 可以使用腾讯云AI服务、OpenAI API等
  
  // 示例：调用Gemini API
  const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GEMINI_API_KEY}`
    },
    body: JSON.stringify({
      contents: [{
        parts: [{
          text: generatePrompt(type, data)
        }]
      }]
    })
  });
  
  return await response.json();
}

function generatePrompt(type, data) {
  // 根据不同类型生成相应的AI提示词
  const prompts = {
    tryon: `请为用户生成虚拟试穿效果，用户照片：${data.userPhoto}，汉服风格：${data.hanfuStyle}`,
    revive: `请修复并转换照片风格，原照片：${data.oldPhoto}，朝代：${data.dynasty}，风格：${data.style}`,
    design: `请设计汉服，描述：${data.description}，朝代：${data.dynasty}，元素：${data.elements}`,
    poster: `请生成海报，模板：${data.template}，用户照片：${data.userPhoto}，文字：${data.text}`,
    history: `请回答历史问题：${data.question}，上下文：${data.context}`
  };
  
  return prompts[type] || '';
}
```

### 2.6 部署到CloudBase

```bash
tcb framework deploy
```

## 第三步：EdgeOne CDN配置

### 3.1 登录EdgeOne控制台

访问 [EdgeOne控制台](https://console.cloud.tencent.com/edgeone)

### 3.2 添加站点

1. 点击"添加站点"
2. 输入域名（如：hanfu-ai.example.com）
3. 选择套餐类型
4. 完成DNS验证

### 3.3 配置源站

1. 进入站点管理
2. 点击"源站管理"
3. 添加源站：
   - 源站类型：CloudBase静态网站
   - 源站地址：你的CloudBase静态网站域名
   - 端口：443（HTTPS）

### 3.4 配置缓存规则

```json
{
  "rules": [
    {
      "match": "*.html",
      "cache_time": 3600,
      "cache_key_ignore_case": true
    },
    {
      "match": "*.css",
      "cache_time": 86400
    },
    {
      "match": "*.js",
      "cache_time": 86400
    },
    {
      "match": "*.png,*.jpg,*.jpeg,*.gif,*.webp",
      "cache_time": 604800
    }
  ]
}
```

### 3.5 配置HTTPS

1. 在"HTTPS配置"中上传SSL证书
2. 或使用EdgeOne免费证书
3. 开启"强制HTTPS重定向"

## 第四步：数据库配置

### 4.1 创建数据库集合

在CloudBase控制台创建以下集合：

```javascript
// users - 用户信息
{
  "_id": "user_id",
  "openid": "wx_openid",
  "nickname": "用户昵称",
  "avatar": "头像URL",
  "email": "邮箱",
  "phone": "手机号",
  "level": 1,
  "exp": 0,
  "achievements": [],
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}

// tryon_records - 试衣记录
{
  "_id": "record_id",
  "userId": "user_id",
  "userPhoto": "用户照片URL",
  "hanfuStyle": "汉服风格",
  "resultPhoto": "结果照片URL",
  "createdAt": "2024-01-01T00:00:00.000Z"
}

// revive_records - 焕活记录
{
  "_id": "record_id",
  "userId": "user_id",
  "originalPhoto": "原始照片URL",
  "dynasty": "朝代",
  "style": "风格",
  "resultPhoto": "结果照片URL",
  "createdAt": "2024-01-01T00:00:00.000Z"
}

// community_posts - 社区帖子
{
  "_id": "post_id",
  "userId": "user_id",
  "title": "帖子标题",
  "content": "帖子内容",
  "images": ["图片URL数组"],
  "tags": ["标签数组"],
  "likes": 0,
  "comments": 0,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### 4.2 配置数据库权限

```javascript
// 用户只能读写自己的数据
{
  "read": "auth.uid == resource.userId",
  "write": "auth.uid == resource.userId"
}
```

## 第五步：环境变量配置

### 5.1 CloudBase环境变量

在CloudBase控制台设置以下环境变量：

```
GEMINI_API_KEY=your_gemini_api_key
QWEN_API_KEY=your_qwen_api_key
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret
```

### 5.2 前端环境变量

创建 `.env.production`：

```
VITE_CLOUDBASE_ENV_ID=your_env_id
VITE_CLOUDBASE_REGION=ap-shanghai
VITE_WECHAT_APP_ID=your_wechat_app_id
```

## 第六步：域名和SSL配置

### 6.1 域名解析

将你的域名CNAME解析到EdgeOne提供的CNAME地址。

### 6.2 SSL证书

1. 在EdgeOne控制台申请免费SSL证书
2. 或上传已有证书
3. 配置HTTPS强制跳转

## 第七步：性能优化

### 7.1 代码分割

```javascript
// router/index.ts
const routes = [
  {
    path: '/tryon',
    component: () => import('@/views/tryon/TryOnView.vue')
  },
  {
    path: '/revive',
    component: () => import('@/views/revive/ReviveView.vue')
  }
  // ... 其他路由
]
```

### 7.2 图片优化

```javascript
// 使用WebP格式
// 配置响应式图片
// 启用懒加载
```

### 7.3 缓存策略

```javascript
// EdgeOne缓存配置
{
  "static_files": {
    "cache_time": 86400,
    "file_extensions": [".css", ".js", ".png", ".jpg", ".gif"]
  },
  "html_files": {
    "cache_time": 3600
  }
}
```

## 第八步：监控和日志

### 8.1 CloudBase监控

1. 在CloudBase控制台查看函数调用统计
2. 设置告警规则
3. 查看错误日志

### 8.2 EdgeOne监控

1. 查看CDN流量统计
2. 监控缓存命中率
3. 分析访问日志

## 第九步：安全配置

### 9.1 防火墙规则

```javascript
// EdgeOne安全规则
{
  "rules": [
    {
      "name": "防SQL注入",
      "conditions": [
        {
          "field": "uri",
          "operator": "contains",
          "value": "union select"
        }
      ],
      "action": "block"
    }
  ]
}
```

### 9.2 访问控制

```javascript
// 限制API调用频率
{
  "rate_limit": {
    "requests_per_minute": 100,
    "burst_size": 200
  }
}
```

## 第十步：测试和验证

### 10.1 功能测试

1. 测试用户注册登录
2. 测试AI功能调用
3. 测试文件上传下载
4. 测试社区功能

### 10.2 性能测试

1. 使用Lighthouse测试性能
2. 测试不同网络环境下的加载速度
3. 压力测试API接口

## 常见问题解决

### Q1: 部署失败

**解决方案:**
1. 检查cloudbaserc.json配置
2. 确认环境ID正确
3. 检查权限设置

### Q2: 静态资源404

**解决方案:**
1. 检查构建输出目录
2. 确认CloudPath配置
3. 检查EdgeOne源站配置

### Q3: API调用失败

**解决方案:**
1. 检查云函数部署状态
2. 确认环境变量配置
3. 查看函数日志

### Q4: 图片上传失败

**解决方案:**
1. 检查存储桶权限
2. 确认文件大小限制
3. 检查CORS配置

## 维护和更新

### 日常维护

1. 定期检查服务状态
2. 监控资源使用情况
3. 备份重要数据
4. 更新依赖包

### 版本更新

```bash
# 更新代码
git pull origin main

# 重新构建
npm run build

# 重新部署
tcb framework deploy
```

## 成本优化

### CloudBase成本

1. 合理设置函数内存和超时时间
2. 使用预付费套餐
3. 优化数据库查询

### EdgeOne成本

1. 合理设置缓存策略
2. 压缩静态资源
3. 使用WebP格式图片

## 总结

通过以上步骤，你的汉服AI平台就可以成功部署到腾讯云CloudBase和EdgeOne上了。这个架构具有以下优势：

1. **高性能**: EdgeOne CDN全球加速
2. **高可用**: CloudBase自动扩缩容
3. **低成本**: 按需付费模式
4. **易维护**: 可视化管理控制台
5. **安全可靠**: 企业级安全防护

如果在部署过程中遇到问题，可以参考腾讯云官方文档或联系技术支持。

---

**项目地址**: https://github.com/your-username/hanfu-ai-platform
**演示地址**: https://hanfu-ai.example.com
**技术支持**: support@example.com