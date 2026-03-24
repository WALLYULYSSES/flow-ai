# Flow AI — MVP 需求文档

> 版本：v1.0  
> 日期：2026-03-23  
> 状态：初稿

---

## 一、产品概述

### 1.1 产品定位

**Flow AI — 你的心流状态守护者**

不同于传统的番茄钟计时器，Flow AI 通过 AI 自适应学习每位用户的专注节奏，提供个性化的专注时段和时长推荐，帮助用户进入并保持心流状态（Flow State）。

**核心差异：**
- 不是强制 25-5 固定节律，而是 AI 学习你的节奏
- 不是普通计时器，而是强制锁屏 + 分心检测
- 不是空洞的数据统计，而是 AI 驱动的深度洞察

### 1.2 目标用户

- 知识工作者（写作、编程、设计、学术研究）
- 沉迷电子产品、难以专注的学生/职场人
- 希望提升专注质量、进入心流状态的人群

### 1.3 核心问题解决

| 痛点 | 解决方案 |
|------|---------|
| 专注力被吞噬 | 强制锁屏，无法切换应用 |
| 打断后回不来 | 分心检测 + 智能恢复引导 |
| 意志力靠不住 | AI 学习最佳节奏，主动推荐 |
| 不知道何时最专注 | AI 分析历史数据，推荐黄金时段 |
| 任务焦虑 | 目标输入 + 自动拆解 |

---

## 二、功能需求

### 2.1 功能优先级

| 阶段 | 功能 | 优先级 | 说明 |
|------|------|--------|------|
| **MVP** | 用户注册/登录 | P0 | 最小闭环 |
| **MVP** | AI 自适应推荐（时段+时长） | P0 | 核心差异化 |
| **MVP** | 强制锁屏计时 | P0 | 核心功能 |
| **MVP** | 鼠标活动分心检测 | P0 | 数据采集 |
| **MVP** | 专注数据记录 | P0 | 成就页基础 |
| **V1** | 成就可视化/统计页 | P1 | 用户留存 |
| **V1** | 任务拆解 | P1 | 增强体验 |
| **V2** | 打断检测升级 | P2 | 优化体验 |

---

### 2.2 MVP 功能详细说明

#### F1：用户注册/登录

**描述：** 用户通过邮箱注册账号，设置初始偏好

**注册流程：**
1. 邮箱 + 密码注册
2. 填写初始问卷（用于冷启动 AI 推荐）
3. 完成注册，跳转到主面板

**初始问卷内容：**
- 你是晨型人还是夜型人？（早晨/下午/晚上）
- 你平时能专注多长时间？（15/25/45/60/90 分钟）
- 你主要做什么类型的任务？（可多选：写作/编程/阅读/设计/学习/其他）

**技术要求：**
- 使用 Supabase Auth（邮箱密码）
- 问卷答案存入 `user_preferences` 表

---

#### F2：AI 自适应推荐

**描述：** 根据用户历史专注数据，AI 提供个性化推荐

**推荐类型：**

**① 时段推荐**
- 输出格式："明天上午 9-11 点是你的黄金专注时段"
- 触发时机：用户进入主页时 + 每次开始计时前
- 数据来源：用户历史 session 按 hour 分组的 quality_score

**② 时长推荐**
- 输出格式："你写代码时 90 分钟是最佳节奏"
- 触发时机：用户输入目标后，开始计时前
- 数据来源：用户历史同类型 session 的 P75 时长

**③ 实时引导**
- 输出格式："你已经专注了 40 分钟，建议休息 5 分钟"
- 触发时机：计时进行中，达到推荐时长 80% 时
- 推送方式：浏览器内弹窗提示

**AI 实现：**
- 使用 Google Gemini 1.5 Flash API
- 免费额度：1500 万 tokens/月
- Prompt 模板：见附录

**冷启动策略：**
- 新用户（<5 sessions）：使用注册问卷答案 + 通用基准
- 有数据用户（≥5 sessions）：使用 Gemini 分析历史数据

---

#### F3：强制锁屏计时

**描述：** 用户开始计时后，浏览器进入全屏锁定状态，无法切换到其他应用

**实现技术：**
- Fullscreen API — 全屏锁定
- Pointer Lock API — 鼠标指针锁定在屏幕内

**交互流程：**
```
1. 用户输入本次目标（如"写代码"）
2. AI 推荐时长（可调整）
3. 用户点击"开始专注"
4. 浏览器请求全屏 + 指针锁定
5. 计时器开始运行
6. 用户无法切换应用/标签页
7. 计时结束 → 解除锁定 → 展示成就
```

**退出机制：**
- 计时未完成不允许主动退出
- 浏览器崩溃/关闭 → 本次 session 标记为中断
- 提供紧急退出入口（长按某个组合键 5 秒），并记录为放弃

---

#### F4：鼠标活动分心检测

**描述：** 通过检测鼠标活动判断用户是否在专注状态

**判定逻辑：**
```
mouse_threshold = 10px（过滤正常微小抖动）
mousemove 移动距离 > threshold → 分心事件 +1
```

**分心处理：**
- 轻度（1-2 次/分钟）：忽略（正常微动）
- 中度（>3 次/分钟）：闪屏提醒
- 持续分心（累计 N 次）：记录分心事件，计时不暂停

**数据记录：**
- `distraction_count`：本次分心次数
- `distraction_timestamps`：分心时间戳数组

---

#### F5：专注数据记录

**描述：** 每次计时完成，记录完整数据用于 AI 学习和成就展示

**记录字段：**
```typescript
interface FocusSession {
  id: string
  user_id: string
  goal: string              // 用户输入的目标
  planned_duration: number  // 计划时长（分钟）
  actual_duration: number   // 实际专注时长
  start_time: Date
  end_time: Date
  distraction_count: number  // 分心次数
  completed: boolean        // 是否完成
  day_of_week: number       // 0-6
  hour: number              // 0-23
}
```

---

### 2.3 V1 功能（第一版升级）

#### F6：成就可视化/统计页

**页面内容：**
- 今日专注时长 / 本周专注时长
- 专注时段热力图（按小时）
- 任务类型分布（饼图）
- 完成率趋势（折线图）
- AI 推荐采纳率

#### F7：任务拆解

**功能描述：** 用户输入一个复杂任务，AI 拆分为多个专注块

**示例：**
- 输入："写一篇 2000 字的文章"
- 输出：
  - 块1：头脑风暴 + 列提纲（25 分钟）
  - 块2：写开头和第一部分（45 分钟）
  - 块3：写第二部分 + 结尾（45 分钟）
  - 块4：通读修改（25 分钟）

---

## 三、技术方案

### 3.1 技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 前端框架 | **Next.js 14+ (App Router)** | SSR + API Routes 全栈 |
| UI 样式 | **Tailwind CSS + shadcn/ui** | 现代简洁组件库 |
| 状态管理 | **Zustand** | 轻量状态管理 |
| 数据库 | **Supabase** | PostgreSQL + Auth + Realtime |
| AI | **Google Gemini 1.5 Flash** | 免费额度大 |
| 图表 | **Recharts** | 成就可视化 |
| 部署 | **Cloudflare Pages** | 免费、快速 |
| 域名 | Cloudflare 管理 | 用户自行配置 |

### 3.2 项目结构

```
flow-ai/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (main)/
│   │   ├── dashboard/page.tsx      # 主页 + 推荐
│   │   ├── focus/page.tsx          # 计时器页
│   │   ├── stats/page.tsx          # 成就统计页
│   │   └── layout.tsx
│   ├── api/
│   │   ├── auth/[...supabase]/route.ts
│   │   ├── session/route.ts        # CRUD focus sessions
│   │   └── recommend/route.ts      # AI 推荐接口
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                         # shadcn/ui 组件
│   ├── Timer.tsx                   # 计时器核心组件
│   ├── LockScreen.tsx              # 锁屏组件
│   ├── DistractionDetector.tsx     # 分心检测
│   ├── AIRecommendation.tsx        # AI 推荐展示
│   └── StatsChart.tsx              # 统计图表
├── lib/
│   ├── supabase.ts                 # Supabase 客户端
│   ├── gemini.ts                   # Gemini API 调用
│   └── recommendations.ts          # 推荐引擎逻辑
├── hooks/
│   ├── useTimer.ts
│   ├── useLockscreen.ts
│   └── useDistraction.ts
├── types/
│   └── index.ts
└── package.json
```

### 3.3 数据库设计

#### 表结构

**users 表（Supabase Auth 自动管理）**

**profiles 表**
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  morning_person BOOLEAN DEFAULT false,     -- 晨型人
  default_duration INTEGER DEFAULT 25,       -- 默认专注时长
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**focus_sessions 表**
```sql
CREATE TABLE focus_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  goal TEXT NOT NULL,
  planned_duration INTEGER NOT NULL,         -- 分钟
  actual_duration INTEGER DEFAULT 0,
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  distraction_count INTEGER DEFAULT 0,
  distraction_timestamps JSONB DEFAULT '[]',
  completed BOOLEAN DEFAULT false,
  day_of_week INTEGER,                      -- 0=Sunday
  hour INTEGER,                             -- 0-23
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**daily_stats 表（聚合表）**
```sql
CREATE TABLE daily_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  date DATE NOT NULL,
  total_focus_minutes INTEGER DEFAULT 0,
  best_focus_hour INTEGER,
  avg_session_duration INTEGER,
  completion_rate DECIMAL(5,2),
  UNIQUE(user_id, date)
);
```

#### Row Level Security (RLS)

```sql
-- 所有表只能操作用户自己的数据
ALTER TABLE focus_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access own sessions"
ON focus_sessions FOR ALL
USING (auth.uid() = user_id);
```

### 3.4 API 设计

#### POST /api/session/start
开启一个新的专注 session

**Request：**
```json
{
  "goal": "写代码",
  "planned_duration": 90
}
```

**Response：**
```json
{
  "session_id": "uuid",
  "ai_recommendation": {
    "时段": "晚上 8-10 点是你的黄金时段",
    "时长": "90 分钟",
    "提示": "根据你过去两周的数据..."
  }
}
```

#### POST /api/session/end
结束 session，记录数据

**Request：**
```json
{
  "session_id": "uuid",
  "actual_duration": 85,
  "distraction_count": 3,
  "completed": true
}
```

#### POST /api/recommend
获取 AI 推荐

**Request：**
```json
{
  "user_id": "uuid",
  "goal": "写代码",
  "context": "start_of_day"
}
```

**Response：**
```json
{
  "time_recommendation": "明天上午 9-11 点是你的黄金专注时段",
  "duration_recommendation": "90 分钟",
  "reasoning": "根据你过去两周的数据..."
}
```

---

## 四、UI/UX 设计方向

### 4.1 视觉风格

- **风格：** 极简主义 + 专注感
- **主色调：** 深色系（减少视觉干扰），深蓝/深紫为主
- **强调色：** 渐变暖色（代表专注时的平静与能量）
- **字体：** 清晰易读，无衬线

### 4.2 核心页面

**① 仪表盘（Dashboard）**
- 今日状态概览
- AI 推荐卡片
- 快速开始按钮

**② 计时页（Focus）**
- 全屏锁定界面
- 计时器（大字）
- 目标显示
- 分心指示

**③ 成就页（Stats）**
- 热力图（按天/按小时）
- 趋势图表
- AI 洞察

---

## 五、Gemini AI Prompt 模板

### 推荐生成 Prompt

```
你是 Flow AI 的专注顾问。

用户信息：
- 晨型/夜型：{morning_person}
- 过去 30 天的专注记录：{session_history}

用户当前任务：{goal}
目标专注时长：{planned_duration} 分钟

请分析用户历史数据，生成以下推荐（回复简洁，不超过 100 字）：
1. 时段推荐：明天的最佳专注时段及理由
2. 时长推荐：适合这个任务的专注时长
3. 一个小技巧：帮助用户更好地完成这个任务
```

---

## 六、部署方案

### 6.1 部署流程

1. GitHub 创建仓库，push 代码
2. Cloudflare Pages 连接 GitHub 仓库
3. 设置环境变量：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
4. 部署完成，自动分配域名
5. 用户绑定自定义域名（可选）

### 6.2 环境变量

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx

# Gemini
GEMINI_API_KEY=AIzaxxx
```

---

## 七、MVP 开发阶段

| 阶段 | 内容 | 预计工作量 |
|------|------|-----------|
| **Week 1** | 项目初始化 + Supabase 配置 + 用户注册/登录 | 3 天 |
| **Week 1-2** | 锁屏计时核心 + 分心检测 | 4 天 |
| **Week 2-3** | Gemini AI 推荐接入 + 推荐展示 | 3 天 |
| **Week 3** | 数据记录 + 成就页基础 | 2 天 |
| **Week 4** | UI 优化 + 移动端适配 + Bug 修复 | 3 天 |

**总工期：约 4 周**

---

## 八、附录

### 8.1 竞品分析

| 产品 | 优点 | 局限 |
|------|------|------|
| Forest | 趣味性强，激励好 | 无 AI，无锁屏 |
| FocusTodo | 简洁，番茄钟标准功能 | 无差异化 |
| TickTick | 功能全 | 太复杂，AI 弱 |
| Motion | AI 排程 | 面向企业，贵 |

**Flow AI 差异化：** 强制锁屏 + AI 自适应 + 个人专注洞察

### 8.2 名词解释

| 术语 | 解释 |
|------|------|
| Flow State | 心流状态——专注力完全沉浸的状态 |
| P75 Duration | 75% 用户能完成的时长（推荐基准） |
| quality_score | 综合完成率和时长的专注质量分数 |
| Pointer Lock | 浏览器 API，锁定鼠标在屏幕内 |

---

*文档由 AI 助手基于 Flow AI 项目讨论生成*
*最后更新：2026-03-23*
