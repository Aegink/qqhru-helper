# 架构设计

> 本文档描述齐大教务助手的整体架构、模块关系和数据流。

## 设计理念

本项目将一个 5700+ 行的单文件油猴脚本拆分为 **20 个 ES Module**，通过 [vite-plugin-monkey](https://github.com/lisonge/vite-plugin-monkey) 打包回标准 Userscript 格式。

**核心原则**：
- **单一入口**：`main.js` 是唯一入口，负责 import 所有模块并启动初始化
- **共享单例**：所有模块通过 `app.js` 导出的 `EducationHelper` 对象通信
- **副作用注册**：每个模块 import 时将自身挂载到 `EducationHelper` 上
- **集中配置**：URL、选择器、正则等易变项集中在 `config.js` 顶部

## 整体架构

```
┌─────────────────────────────────────────────────┐
│                   main.js（入口）                 │
│  import 所有模块 → Config.init() → UI.create()   │
│  → initModulesByPageType() → 快捷键 → 更新检查    │
└──────────────────────┬──────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
┌──────────┐   ┌──────────┐   ┌──────────────┐
│  app.js  │   │config.js │   │   ui/        │
│ 共享单例  │◄──│ 集中配置  │   │ panel.js     │
│          │   │ 路由检测  │   │ styles.js    │
└────┬─────┘   └──────────┘   └──────────────┘
     │
     │  EducationHelper.*
     │
┌────┼──────────────────────────────────────────┐
│    ▼         基础设施层                         │
│ ┌────────┐ ┌────────┐ ┌────────┐ ┌──────────┐ │
│ │Storage │ │Logger  │ │Runtime │ │  Utils   │ │
│ │GM/LS   │ │日志输出 │ │定时器  │ │DOM 工具  │ │
│ └────────┘ └────────┘ └────────┘ └──────────┘ │
│ ┌────────┐ ┌────────┐ ┌──────────────────┐    │
│ │Status  │ │Preview │ │  Notification    │    │
│ │状态面板 │ │演练高亮 │ │  GM_notification │    │
│ └────────┘ └────────┘ └──────────────────┘    │
└───────────────────────────────────────────────┘
     │
┌────┼──────────────────────────────────────────┐
│    ▼         业务模块层（按页面类型加载）         │
│ ┌──────────────┐ ┌──────────────┐             │
│ │CourseGrabber │ │  Evaluator   │             │
│ │抢课 & 监控    │ │单个评估页     │             │
│ └──────────────┘ └──────────────┘             │
│ ┌──────────────┐ ┌──────────────┐             │
│ │EvaluationList│ │GpaCalculator │             │
│ │评估列表       │ │绩点计算       │             │
│ └──────────────┘ └──────────────┘             │
│ ┌────────────────┐ ┌──────────────┐           │
│ │ScheduleEnhancer│ │  Homepage    │           │
│ │课表增强         │ │首页仪表盘     │           │
│ └────────────────┘ └──────────────┘           │
│ ┌──────────────┐                              │
│ │PlanCompletion│                              │
│ │培养方案       │                              │
│ └──────────────┘                              │
└───────────────────────────────────────────────┘
     │
┌────┼──────────────────────────────────────────┐
│    ▼         纯函数层                           │
│ ┌─────────────────────────────────┐            │
│ │       BrowserHelperCore         │            │
│ │ 选择器定义 · 文本匹配 · 候选评分  │            │
│ └─────────────────────────────────┘            │
└───────────────────────────────────────────────┘
```

## 模块加载顺序

`main.js` 中的 import 顺序决定了模块注册顺序，**有依赖约束**：

```
1. app.js         ← 创建空的 EducationHelper 对象
2. storage.js     ← Config 依赖 Storage 读取设置
3. logger.js      ← 各模块依赖 Logger 输出日志
4. runtime.js     ← 定时器封装，被多个模块使用
5. config.js      ← 注册配置，依赖 Storage
6. utils.js       ← DOM 工具，依赖 Logger
7. status.js      ← 状态面板，依赖 escapeHtml
8. preview.js     ← 演练高亮，依赖 UI.showMessage
9. notification.js
10. panel.js      ← UI 面板，依赖 Config, Logger, Runtime
11-17. 业务模块   ← 依赖以上所有基础设施
```

## 数据流

### 页面路由

```
URL → Config.init() → pageType.isXxxPage = true → initModulesByPageType()
                                                     ↓
                                              加载对应模块的 generateUI()
                                              → bindEvents() → init()
```

### 设置持久化

```
用户操作 → Config.state.xxx = value
        → Config.saveSettings()
        → Storage.set('settings', {...})
        → GM_setValue / localStorage
```

### 自动流程（评估为例）

```
EvaluationList.autoMode.enable()
  → autoClicker.startCountdown()
    → scanner.scanAndClick()
      → [导航到评估页]
        → Evaluator.init() 检测 autoMode
          → process.start()
            → optionSelector.selectByLetter()
            → contentFiller.fillContent()
            → submitter.countdown.start()
              → [120秒后] process.submit()
                → [提交成功] → 返回列表页
                  → 重复循环
```

## 构建流程

```
src/**/*.js  →  vite build  →  vite-plugin-monkey  →  dist/齐大教务助手.user.js
  (ES Modules)    (Rollup)     (添加 UserScript 头)      (IIFE, 单文件)
```

构建产物是一个标准的油猴脚本：
- 包含 `// ==UserScript==` 元数据头
- 代码被包裹在 IIFE `(function() { 'use strict'; ... })()` 中
- 所有模块内联，无外部依赖
- 所有 `import/export` 被 Rollup 消除
