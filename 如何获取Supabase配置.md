# 🔐 获取 Supabase 配置（2 分钟）

## 步骤 1：注册 Supabase

1. 访问：https://supabase.com
2. 点击 "Start your project"
3. 使用 GitHub 或邮箱注册
4. 确认邮箱

---

## 步骤 2：创建项目

1. 登录后，点击 "New Project"
2. 输入项目名称：`nine-grid-generator`
3. 选择数据库密码（记住这个密码！）
4. 选择区域（推荐：Singapore 或 Tokyo）
5. 点击 "Create new project"

等待 1-2 分钟，项目创建完成。

---

## 步骤 3：获取配置信息

### 获取 Project URL

1. 在项目左侧菜单，点击 **Settings** → **API**
2. 找到 "Project URL" 部分
3. 复制 URL，类似：
   ```
   https://xxxxxxxxxxxx.supabase.co
   ```
4. 这就是 `SUPABASE_URL`

###获取 Anon Key

1. 在同一页面，找到 "Project API keys" 部分
2. 复制 `anon` / `public` 密钥，类似：
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. 这就是 `SUPABASE_ANON_KEY`

---

## 步骤 4：创建数据库表

1. 在项目左侧菜单，点击 **SQL Editor**
2. 点击 "New query"
3. 粘贴以下 SQL：

```sql
-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  openid TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建照片表
CREATE TABLE IF NOT EXISTS photos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  original_image_key TEXT NOT NULL,
  generated_image_url TEXT NOT NULL,
  caption TEXT,
  style_prompt TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_photos_user_id ON photos(user_id);
CREATE INDEX IF NOT EXISTS idx_users_openid ON users(openid);
```

4. 点击 "Run" 执行

---

## 步骤 5：配置 Row Level Security（可选，推荐）

1. 在 SQL Editor 中运行：

```sql
-- 启用 RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- 允许任何人读取
CREATE POLICY "Allow read access" ON users FOR SELECT USING (true);
CREATE POLICY "Allow read access" ON photos FOR SELECT USING (true);

-- 允许任何人插入
CREATE POLICY "Allow insert users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow insert photos" ON photos FOR INSERT WITH CHECK (true);
```

---

## ✅ 完成！

您现在有了：

- `SUPABASE_URL`: `https://xxxxxxxxxxxx.supabase.co`
- `SUPABASE_ANON_KEY`: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

将这些配置填入 Coze 的环境变量中。
