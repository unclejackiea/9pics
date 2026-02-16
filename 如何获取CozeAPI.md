# 🤖 获取 Coze API Key（1 分钟）

## 步骤 1：登录 Coze 平台

1. 访问：https://www.coze.cn
2. 登录您的账号

---

## 步骤 2：获取 API Key

### 方法 1：在个人设置中获取

1. 点击右上角头像
2. 选择"个人中心"或"设置"
3. 找到"API Key"或"开发者设置"
4. 复制 API Key，类似：
   ```
   pat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

### 方法 2：在应用设置中获取（如果已创建应用）

1. 进入您的应用
2. 点击"设置"或"API 配置"
3. 找到 "API Key" 或 "Token"
4. 复制 API Key

---

## 步骤 3：配置 Coze 环境变量

在 Coze 应用设置中，添加以下配置：

```env
COZE_API_KEY=pat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 💡 提示

- API Key 是机密信息，不要泄露给他人
- 如果 API Key 泄露，可以在 Coze 平台重新生成
- 建议定期更换 API Key

---

## ✅ 完成！

您现在有了：

- `COZE_API_KEY`: `pat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

---

**注意：这个 API Key 是用于调用 Coze 的图片生成服务（SeedDream 4.5+ 模型）**
