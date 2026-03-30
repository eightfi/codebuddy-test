# 重要事务记录与闹钟提醒

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3-brightgreen" alt="Vue 3">
  <img src="https://img.shields.io/badge/Node.js-18-green" alt="Node.js 18">
  <img src="https://img.shields.io/badge/Docker-Compose-blue" alt="Docker Compose">
  <img src="https://img.shields.io/badge/部署-Lighthouse-orange" alt="Lighthouse">
</p>

一个美观、高效的重要事务记录与闹钟提醒网站，支持云端同步和多用户访问。

## ✨ 功能特性

### 📋 事务管理
- ✅ 添加、编辑、删除事务
- ✅ 优先级标记（高/中/低）
- ✅ 分类管理（工作/个人/健康/学习/其他）
- ✅ 截止日期设置
- ✅ 任务完成状态追踪
- ✅ 事务筛选和搜索

### ⏰ 闹钟提醒
- ✅ 定时提醒设置
- ✅ 重复模式（每天/每周/每月）
- ✅ 启用/禁用提醒
- ✅ 浏览器通知支持
- ✅ 提醒开关控制

### ☁️ 云端同步
- ✅ 多用户支持
- ✅ 数据云端存储
- ✅ 多端实时同步
- ✅ JWT身份认证
- ✅ 数据隔离保护

### 📊 统计概览
- ✅ 总事务数量
- ✅ 已完成任务统计
- ✅ 高优先级任务数
- ✅ 活跃提醒数量

### 🎨 界面设计
- ✅ 蓝/白/紫配色方案
- ✅ 响应式布局（适配手机/平板/桌面）
- ✅ 现代化UI设计
- ✅ 流畅的动画效果
- ✅ 直观的操作体验

## 🛠️ 技术栈

### 前端
- **HTML5** + **CSS3** + **JavaScript**
- **Font Awesome** 图标库
- **原生 Fetch API** 数据请求

### 后端
- **Node.js** 18
- **Express** Web框架
- **bcryptjs** 密码加密
- **jsonwebtoken** JWT认证
- **CORS** 跨域支持

### 部署
- **Docker** + **Docker Compose**
- **Nginx** 反向代理
- **腾讯云 Lighthouse** 服务器

## 🚀 快速开始

### 本地开发

```bash
# 克隆项目
git clone https://github.com/yourusername/task-manager.git
cd task-manager

# 启动服务
docker-compose up -d

# 访问应用
open http://localhost
```

### 生产部署

```bash
# 服务器上执行
cd /opt/task-cloud
docker-compose up -d

# 查看日志
docker-compose logs -f
```

## 📁 项目结构

```
task-manager/
├── backend/                  # 后端代码
│   ├── server.js            # 主服务器文件
│   └── package.json         # 依赖配置
├── frontend/                # 前端代码
│   └── index.html           # 主页面
├── docker-compose.yml       # Docker编排配置
└── README.md               # 项目说明
```

## 🔧 配置说明

### 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `PORT` | 后端服务端口 | `3000` |
| `JWT_SECRET` | JWT密钥 | `task-manager-secret-key-2026` |
| `DATA_DIR` | 数据存储目录 | `/data` |

### 默认账号

```
用户名: admin
密码: 123456
```

## 🌐 API 文档

### 认证接口

#### 用户登录
```http
POST /api/login
Content-Type: application/json

{
  "username": "admin",
  "password": "123456"
}
```

响应：
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "username": "admin"
}
```

#### 用户注册
```http
POST /api/register
Content-Type: application/json

{
  "username": "newuser",
  "password": "password"
}
```

### 事务接口

#### 获取事务列表
```http
GET /api/tasks
Authorization: Bearer {token}
```

#### 创建事务
```http
POST /api/tasks
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "重要会议",
  "description": "参加项目评审会议",
  "priority": "high",
  "category": "工作",
  "dueDate": "2026-03-30",
  "hasAlarm": true,
  "alarmTime": "09:00",
  "repeat": "once"
}
```

#### 更新事务
```http
PUT /api/tasks/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "completed": true
}
```

#### 删除事务
```http
DELETE /api/tasks/{id}
Authorization: Bearer {token}
```

### 提醒接口

#### 获取提醒列表
```http
GET /api/alarms
Authorization: Bearer {token}
```

#### 创建提醒
```http
POST /api/alarms
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "早起提醒",
  "time": "07:00",
  "repeat": "daily",
  "enabled": true
}
```

## 🐳 Docker 部署

### 构建镜像

```bash
docker-compose build
```

### 启动服务

```bash
docker-compose up -d
```

### 停止服务

```bash
docker-compose down
```

### 查看日志

```bash
# 后端日志
docker logs task-api

# 前端日志
docker logs task-web
```

## 🖥️ 服务器信息

| 项目 | 信息 |
|------|------|
| **服务器 IP** | 122.51.120.138 |
| **访问地址** | http://122.51.120.138 |
| **API 地址** | http://122.51.120.138/api |
| **部署地域** | 上海 (ap-shanghai) |
| **容器名称** | task-api, task-web |

## 🔒 安全说明

1. **JWT 认证**：所有 API 请求需携带 Bearer Token
2. **数据隔离**：用户只能访问自己的数据
3. **密码加密**：使用 bcryptjs 存储加密后的密码
4. **CORS 限制**：配置了跨域访问控制

## 📝 更新日志

### v1.0.0 (2026-03-29)
- ✨ 初始版本发布
- ✨ 事务管理功能
- ✨ 闹钟提醒功能
- ✨ 云端同步功能
- ✨ 多用户支持
- ✨ 响应式设计

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

---

<p align="center">
  用 ❤️ 和 ☕ 打造
</p>
