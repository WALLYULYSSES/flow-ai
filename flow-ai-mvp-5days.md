# Flow AI — 5 天极速 MVP 需求文档

> 版本：v1.0  
> 日期：2026-03-23  
> 状态：正式版

---

## 一、产品概述

### 1.1 产品定位

**Flow AI — 你的心流状态守护者**

通过 AI 自适应学习每位用户的专注节奏，提供个性化的专注时段和时长推荐，帮助用户进入并保持心流状态。

**核心差异：** AI 智能推荐 + 强制锁屏 + 分心检测

### 1.2 目标用户

- 知识工作者、沉迷电子产品的学生/职场人
- 想提升专注质量、进入心流状态的人群

### 1.3 上线时间

**5 个工作日上线（2026-03-24 起）**

---

## 二、功能需求（极速 MVP）

### 2.1 功能清单

| # | 功能 | 说明 | 优先级 |
|---|------|------|--------|
| F1 | 用户邮箱注册/登录 | Supabase Auth，邮箱+密码 | P0 |
| F2 | 输入目标 + 开始计时 | 用户输入任务目标，开始专注 | P0 |
| F3 | 强制锁屏 | Fullscreen + Pointer Lock，无法切换应用 | P0 |
| F4 | 鼠标分心检测 | mousemove 阈值判断，轻度提醒 | P0 |
| F5 | 计时结束记录 | actual_duration、distraction_count 入库 | P0 |
| F6 | AI 推荐时段/时长 | Gemini 1.5 Flash，用户开始计时前展示 | P0 |

**砍掉功能（后续迭代）：** 成就页、统计图表、任务拆解、注册问卷、移动端适配

---

### 2.2 页面清单

| 页面 | 路由 | 说明 |
|------|------|------|
| 登录页 | `/login` | 邮箱+密码登录 |
| 注册页 | `/register` | 邮箱+密码注册 |
| 主页（仪表盘） | `/` | AI 推荐展示 + 开始计时入口 |
| 计时页 | `/focus` | 全屏计时器，锁屏状态 |

---

### 2.3 功能详细说明

#### F1：用户注册/登录

- 邮箱 + 密码（Supabase Auth）
- 无需邮箱验证（极速上线）
- 无注册问卷

#### F2：输入目标 + 开始计时

```
1. 用户在主页输入目标（如"写代码"）
2. AI 推荐时长（用户可调整）
3. 用户点击"开始专注"
4. 跳转 /focus，开始锁屏计时
```

#### F3：强制锁屏

- Fullscreen API：浏览器全屏
- Pointer Lock API：鼠标锁定在屏幕内
- 无法切换标签页/应用
- 计时结束自动解除

#### F4：鼠标分心检测

```
阈值：mousemove 移动 > 10px/秒
超过阈值：记录 distraction +1
每分钟汇总一次，超过 3 次闪屏提醒
计时不暂停，只记录
```

#### F5：计时结束记录

```typescript
interface FocusSession {
  id: string
  user_id: string
  goal: string
  planned_duration: number   // 分钟
  actual_duration: number    // 实际分钟
  distraction_count: number  // 分心次数
  completed: boolean         // 是否完成
  created_at: string
}
```

#### F6：AI 推荐

**触发时机：** 用户输入目标后，开始计时前

**推荐内容：**
- 时段推荐："你晚上 8-10 点专注质量最高"
- 时长推荐："写代码推荐 90 分钟"

**实现：** 直接调用 Gemini 1.5 Flash，无冷启动策略

---

## 三、技术方案

### 3.1 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | Next.js 14+ (App Router) | 全栈，含 API Routes |
| 样式 | Tailwind CSS | 快速样式 |
| 数据库 | Supabase | PostgreSQL + Auth |
| AI | Google Gemini 1.5 Flash | 免费 API |
| 部署 | Cloudflare Pages | 免费快速 |

### 3.2 项目结构

```
flow-ai/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (main)/
│   │   ├── page.tsx              # 主页/仪表盘
│   │   └── focus/page.tsx        # 计时页
│   ├── api/
│   │   ├── session/route.ts      # 创建/更新 session
│   │   └── recommend/route.ts    # AI 推荐接口
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   ├── supabase.ts
│   └── gemini.ts
├── types/
│   └── index.ts
└── package.json
```

### 3.3 数据库设计

**profiles 表**
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**focus_sessions 表**
```sql
CREATE TABLE focus_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  goal TEXT NOT NULL,
  planned_duration INTEGER NOT NULL,
  actual_duration INTEGER DEFAULT 0,
  distraction_count INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**RLS 策略：** 用户只能读写自己的数据

---

## 四、AI Prompt 设计

### 推荐接口 Prompt

```
你是 Flow AI 的专注顾问。

用户输入的任务：{goal}
用户历史专注记录：{session_history}（JSON 数组）

请根据用户历史数据，给出简洁推荐（不超过 50 字）：
1. 推荐专注时长（分钟）
2. 简短理由

只回复推荐内容，不要其他解释。
```

---

## 五、UI 方向

- 极简深色主题（专注感）
- 主页：大字目标输入 + 开始按钮 + AI 推荐卡片
- 计时页：全屏居中大字计时 + 目标显示
- 无成就页、无统计页、无图表

---

## 六、环境变量

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
GEMINI_API_KEY=AIzaxxx
```

---

## 七、5 天开发计划

| 天数 | 任务 | 交付 |
|------|------|------|
| **Day 1** | 项目初始化 + Supabase 配置 + 注册/登录 | 跑通账号系统 |
| **Day 2** | 主页 UI + 输入目标 + API 串联 | 主页可展示推荐 |
| **Day 3** | 计时页 + 锁屏 + 分心检测 | 计时器可运行 |
| **Day 4** | Gemini 接入 + session 数据记录 | AI 推荐生效，数据入库 |
| **Day 5** | Cloudflare 部署 + Bug 修复 + 测试 | 正式上线 |

---

## 八、后续迭代计划

| 阶段 | 功能 | 预计周期 |
|------|------|---------|
| **v1.1** | 成就统计页 + 热力图 | +3 天 |
| **v1.2** | 移动端适配 | +2 天 |
| **v1.3** | 任务拆解 | +2 天 |
| **v1.4** | 注册问卷 + 渐进式 AI | +2 天 |

---

## 九、上线检查清单

- [ ] Supabase 项目创建，表结构部署
- [ ] Supabase Auth 开启（邮箱密码）
- [ ] Gemini API Key 获取
- [ ] Cloudflare Pages 绑定 GitHub
- [ ] 环境变量配置
- [ ] 锁屏功能测试（Fullscreen + Pointer Lock）
- [ ] 分心检测测试
- [ ] AI 推荐测试
- [ ] 移动端访问测试（如有资源）

---

*文档由 AI 助手生成 | 2026-03-23*
