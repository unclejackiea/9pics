# 🧧 朋友圈九宫格 - AI智能生成

## ✨ 项目简介

基于 Taro 4 + React + NestJS 开发的 H5 应用，利用 SeedDream 4.5+ 模型生成朋友圈九宫格分镜图。

### 核心功能

- 🎨 **6 种风格标签**：电影感、过年感、INS风、复古风、时尚杂志、赛博朋克
- 🖼️ **4K 超高清**：3840x2160 分辨率，16:9 宽屏电影格式
- 📸 **九宫格生成**：一键生成包含 3x3 分镜的高清图片
- 💝 **收款码打赏**：用户扫码打赏，无需加好友
- 📱 **H5 网页**：无需安装，微信内直接访问
- 🆓 **免费下载**：长按保存，无限制使用

---

## 🚀 快速开始

### 方式 1：一键部署（推荐）

```bash
# 1. 配置 Git 远程仓库（首次需要）
git remote add origin https://github.com/your-username/your-repo.git

# 2. 运行一键部署脚本
./quick-deploy.sh

# 3. 按照 快速部署指南.md 完成后续步骤
```

### 方式 2：手动部署

请查看 [快速部署指南.md](./快速部署指南.md) 获取详细步骤。

---

## 📋 环境配置

复制 `.env.example` 为 `.env` 并配置环境变量：

```bash
cp .env.example .env
```

必需配置项：

```env
# Supabase（数据库）
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_key

# 对象存储（S3/OSS/腾讯云 COS）
STORAGE_ENDPOINT=https://s3.amazonaws.com
STORAGE_ACCESS_KEY=your_access_key
STORAGE_SECRET_KEY=your_secret_key
STORAGE_BUCKET=your_bucket_name

# Coze API
COZE_API_KEY=your_coze_api_key

# 项目域名
PROJECT_DOMAIN=http://localhost:5000
```

---

## 🛠️ 本地开发

### 安装依赖

```bash
# 安装前端依赖
pnpm install

# 安装后端依赖
cd server
pnpm install
cd ..
```

### 启动开发服务

```bash
# 启动开发环境（前端 5000 端口，后端 3000 端口）
coze dev
```

访问：http://localhost:5000

### 构建生产版本

```bash
# 构建前端（H5）
pnpm build:web

# 构建后端
cd server
pnpm build
cd ..
```

---

## 📱 使用指南

### 1. 上传图片
- 点击"上传图片"按钮
- 选择或拍摄一张图片

### 2. 选择风格
- 从 6 种风格中选择一种：
  - 🎬 电影感
  - 🧧 过年感
  - 📸 INS风
  - 🎞️ 复古风
  - 👗 时尚杂志
  - 🤖 赛博朋克

### 3. 生成九宫格
- 点击"开始生成九宫格"
- 等待 AI 创作（约 10-30 秒）

### 4. 查看与保存
- 点击图片可放大查看
- 长按图片可保存到相册
- 点击"分享给好友"分享链接

### 5. 打赏支持
- 点击"给大叔打赏"
- 选择打赏金额
- 扫码完成支付

---

## 🎨 技术栈

### 前端
- **框架**：Taro 4.1.9
- **UI 库**：React 18.3.1
- **样式**：TailwindCSS 4.1.18
- **网络请求**：@/network 封装

### 后端
- **框架**：NestJS
- **数据库**：Supabase
- **对象存储**：S3/OSS/腾讯云 COS
- **AI 生图**：coze-coding-dev-sdk (SeedDream 4.5+)

---

## 📂 项目结构

```
.
├── src/                    # 前端源码
│   ├── pages/              # 页面
│   │   └── index/          # 首页
│   ├── assets/             # 静态资源
│   │   └── reward_qr_code.jpg  # 收款码
│   ├── app.config.ts       # 应用配置
│   └── network.ts          # 网络请求封装
├── server/                 # 后端源码
│   └── src/
│       ├── photo/          # 图片生成服务
│       ├── upload/         # 图片上传服务
│       └── user/           # 用户服务
├── .env.example            # 环境变量模板
├── quick-deploy.sh         # 一键部署脚本
├── 快速部署指南.md         # 详细部署文档
└── H5部署指南.md           # H5 部署文档
```

---

## 🔧 功能特点

### ✅ 已实现功能

- [x] 6 种风格标签
- [x] 16:9 宽屏电影格式生成
- [x] 4K 超高清分辨率（3840x2160）
- [x] 单张九宫格分镜图（3x3）
- [x] 收款码打赏功能
- [x] 免费下载（长按保存）
- [x] H5 网页部署
- [x] 图片上传到对象存储
- [x] SeedDream 4.5+ 模型集成

### ❌ 已移除功能

- [ ] 后台管理界面（已删除）
- [ ] 文案生成功能（已移除）
- [ ] 收费下载逻辑（改为免费）
- [ ] 免费次数限制（完全免费）

---

## 📊 数据库表结构

### photos 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| user_id | uuid | 用户ID |
| original_image_key | text | 原始图片key |
| generated_image_url | text | 生成的九宫格图片URL |
| caption | text | 文案（已废弃） |
| style_prompt | text | 风格提示词 |
| created_at | timestamp | 创建时间 |

### users 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| openid | text | 微信openid |
| created_at | timestamp | 创建时间 |

---

## 🐛 常见问题

### Q: 图片生成失败怎么办？

A: 请检查以下配置：
- COZE_API_KEY 是否正确
- 对象存储配置是否正常
- 网络连接是否稳定

### Q: 如何修改收款码？

A: 替换 `src/assets/reward_qr_code.jpg` 文件即可。

### Q: 如何添加新的风格？

A: 在 `src/pages/index/index.tsx` 中的 `STYLE_PRESETS` 数组中添加新的风格配置。

### Q: 如何修改图片分辨率？

A: 修改 `server/src/photo/photo.service.ts` 中的 `size` 参数。

---

## 📞 技术支持

- 微信：jackie8700
- 扫描收款码获取技术支持

---

## 📄 许可证

MIT License

---

## 🙏 致谢

- [Taro](https://taro.zone/) - 多端统一开发框架
- [NestJS](https://nestjs.com/) - Node.js 企业级框架
- [Coze](https://www.coze.cn/) - AI 开发平台

---

**祝您使用愉快！** 🎉
