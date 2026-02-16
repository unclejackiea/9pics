# 朋友圈九宫格生成器 - 设计指南

## 品牌定位

**应用定位**：春节主题AI图片生成工具
**设计风格**：热闹、喜庆、温馨、过年感
**目标用户**：春节期间分享朋友圈的年轻人

---

## 配色方案

### 主色调（春节氛围）

- **喜庆红**：`bg-red-600` / `text-red-600` - 用于主按钮、强调元素
- **金黄**：`bg-yellow-500` / `text-yellow-500` - 用于装饰、图标、高光
- **橙红**：`bg-orange-500` - 渐变辅助色

### 中性色

- **暖白**：`bg-orange-50` / `bg-red-50` - 页面背景
- **深红**：`text-red-900` - 主标题
- **浅红**：`text-red-400` - 辅助文本

### 语义色

- **成功**：`bg-red-500` - 分享成功、奖励提示
- **警告**：`bg-orange-400` - 免费次数不足
- **错误**：`bg-red-700` - 支付失败

---

## 字体规范

- **H1 主标题**：`text-3xl font-bold text-red-900` - 30px，加粗，深红
- **H2 副标题**：`text-xl font-semibold text-red-800` - 20px，半粗，暗红
- **正文**：`text-base text-gray-800` - 16px，常规，深灰
- **辅助文本**：`text-sm text-gray-600` - 14px，小号，灰色
- **说明文字**：`text-xs text-gray-500` - 12px，极小，浅灰

---

## 间距系统

- **页面边距**：`p-4` (16px)
- **卡片间距**：`gap-4` (16px)
- **列表项间距**：`gap-3` (12px)
- **小元素间距**：`gap-2` (8px)

---

## 组件规范

### 1. 按钮

**主按钮（上传、生成）**
```tsx
<View className="bg-gradient-to-r from-red-600 to-red-500 rounded-2xl px-6 py-3 shadow-lg">
  <Text className="text-white font-bold text-lg">上传图片</Text>
</View>
```

**次按钮（分享）**
```tsx
<View className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl px-5 py-2.5">
  <Text className="text-white font-semibold">分享给好友</Text>
</View>
```

**禁用态**
```tsx
<View className="bg-gray-200 rounded-xl px-5 py-2.5 opacity-50">
  <Text className="text-gray-500 font-semibold">上传图片</Text>
</View>
```

### 2. 卡片

**主卡片**
```tsx
<View className="bg-white rounded-3xl p-4 shadow-md border-4 border-red-100">
  {/* 卡片内容 */}
</View>
```

**春节装饰边框**
```tsx
<View className="bg-gradient-to-br from-red-50 to-orange-50 rounded-3xl p-4 border-4 border-red-200 relative overflow-hidden">
  <View className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-red-500" />
  {/* 卡片内容 */}
</View>
```

### 3. 输入框

```tsx
<View className="bg-red-50 rounded-2xl px-4 py-3 border-2 border-red-100">
  <Textarea
    className="w-full bg-transparent text-base"
    placeholder="输入风格提示词..."
  />
</View>
```

### 4. 九宫格展示

```tsx
<View className="grid grid-cols-3 gap-2 bg-red-50 rounded-3xl p-4">
  {/* 9张图片的展示 */}
</View>
```

### 5. 加载态

```tsx
<View className="flex flex-col items-center justify-center py-8">
  <View className="w-16 h-16 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mb-4" />
  <Text className="text-red-600 font-semibold">AI正在创作中...</Text>
</View>
```

### 6. 空状态

```tsx
<View className="flex flex-col items-center justify-center py-12 bg-red-50 rounded-3xl">
  <Text className="text-6xl mb-4">📸</Text>
  <Text className="text-gray-600 text-base">还没有生成过图片</Text>
  <Text className="text-gray-400 text-sm mt-2">上传一张照片开始创作吧</Text>
</View>
```

---

## 导航结构

### 页面路由

**首页（index）**
- 主要功能页面：上传图片 → 生成九宫格 → 预览 → 下载/分享

**单页面架构**：所有功能在首页完成，无需多页面跳转

---

## 装饰元素（春节氛围）

### 1. 顶部装饰带
```tsx
<View className="w-full h-1 bg-gradient-to-r from-red-600 via-yellow-500 to-red-600" />
```

### 2. 底部装饰带
```tsx
<View className="w-full h-1 bg-gradient-to-r from-yellow-500 via-red-600 to-yellow-500" />
```

### 3. 装饰边框
```tsx
<View className="border-4 border-double border-red-300 rounded-3xl" />
```

### 4. 金色边框线
```tsx
<View className="border-2 border-yellow-400 rounded-2xl shadow-lg shadow-yellow-200" />
```

---

## 交互动效

### 1. 按钮点击反馈
```tsx
onTap={() => {
  Taro.vibrateShort()
  // 处理点击逻辑
}}
```

### 2. 图片加载动画
- 使用 `animate-pulse` 实现占位符闪烁
- 使用 `transition-all duration-300` 实现平滑过渡

### 3. 分享成功动效
```tsx
<View className="animate-bounce">
  <Text className="text-yellow-500">🎉 分享成功！</Text>
</View>
```

---

## 页面布局模板

### 首页布局

```tsx
<View className="min-h-screen bg-gradient-to-b from-red-50 to-orange-50">
  {/* 顶部装饰 */}
  <View className="w-full h-2 bg-gradient-to-r from-red-600 via-yellow-500 to-red-600" />

  {/* 标题区 */}
  <View className="p-4 text-center">
    <Text className="text-3xl font-bold text-red-900 block">🧧 朋友圈九宫格</Text>
    <Text className="text-sm text-red-600 mt-2 block">AI智能生成，轻松分享</Text>
  </View>

  {/* 主内容区 */}
  <View className="px-4">
    {/* 上传区域 */}
    <View className="bg-white rounded-3xl p-6 shadow-lg border-4 border-red-100 mb-4">
      {/* 上传按钮和图片预览 */}
    </View>

    {/* 提示词输入 */}
    <View className="bg-white rounded-3xl p-4 shadow-md border-2 border-red-100 mb-4">
      {/* 提示词输入框 */}
    </View>

    {/* 生成结果展示 */}
    <View className="bg-white rounded-3xl p-4 shadow-lg border-4 border-red-100 mb-4">
      {/* 九宫格展示 */}
    </View>

    {/* 操作按钮区 */}
    <View className="flex flex-col gap-3">
      {/* 生成按钮 */}
      {/* 下载按钮 */}
      {/* 分享按钮 */}
    </View>
  </View>

  {/* 底部装饰 */}
  <View className="w-full h-2 bg-gradient-to-r from-yellow-500 via-red-600 to-yellow-500 mt-8" />

  {/* 免费次数提示 */}
  <View className="fixed bottom-4 left-4 right-4 bg-gradient-to-r from-red-600 to-red-500 rounded-2xl px-4 py-3 shadow-lg">
    <Text className="text-white text-center text-sm">
      分享给好友，获得一次免费生成机会 🎁
    </Text>
  </View>
</View>
```

---

## 小程序约束

### 1. 包体积限制
- 主包不超过 2MB
- 使用 CDN 托管图片资源
- 按需引入组件

### 2. 图片策略
- 所有生成的图片上传到对象存储
- 使用压缩后的图片用于预览
- 原图用于下载

### 3. 性能优化
- 使用懒加载处理九宫格图片
- 避免一次性渲染过多元素
- 合理使用缓存

### 4. 兼容性
- 确保小程序端和 H5 端体验一致
- H5 端提供降级提示（如支付功能）
- 使用 `Taro.getEnv()` 检测平台

---

## 品牌元素

### Logo/Icon
- 主色调：红色+金色
- 元素：九宫格、相机、烟花

### 欢迎语
- "🧧 新春快乐，朋友圈九宫格轻松生成！"
- "🎆 让你的朋友圈年味满满！"

### 提示文案
- "上传照片，AI自动生成九宫格"
- "输入风格提示词，定制你的专属风格"
- "分享给好友，免费生成更多作品"
