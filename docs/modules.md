# 模块说明

> 本文档详细描述每个模块的职责、对外接口和关键实现。

## 基础设施

### `app.js` — 共享单例

导出空对象 `EducationHelper`，所有模块通过 `import` 获取同一引用后挂载自身属性。

### `config.js` — 集中配置

| 配置区 | 说明 |
|--------|------|
| `ROUTES` | 页面路由关键词，用于 URL 匹配 |
| `URLS` | 页面 URL 路径，用于 `fetch` 和导航 |
| `SELECTORS` | DOM 选择器，页面结构变更时修改 |
| `PATTERNS` | 正则模式，从 HTML 中提取数据 |

**关键方法**：
- `Config.init()` — 检测当前页面类型，加载持久化设置
- `Config.saveSettings()` — 序列化设置到 Storage
- `Config.loadSavedSettings()` — 从 Storage 恢复设置

### `core/browser-helper.js` — 纯函数核心

无外部依赖的纯函数集合，可独立单元测试：

| 方法 | 说明 |
|------|------|
| `normalizeText(text)` | 空白归一化 |
| `isEvaluationActionText(text)` | 判断文本是否为评估操作 |
| `isCompletedText(text)` | 判断评估是否已完成 |
| `matchCourseTarget(target, rowText)` | 匹配课程目标 |
| `scoreSubmitCandidate(candidate)` | 提交按钮评分 |
| `scoreBackCandidate(candidate)` | 返回按钮评分 |
| `pickBestBackCandidate(candidates)` | 选择最佳返回按钮 |

### `modules/storage.js` — 持久化存储

双通道存储：优先 `GM_getValue/GM_setValue`，回退到 `localStorage`。

| 方法 | 说明 |
|------|------|
| `get(key, fallback)` | 读取值 |
| `set(key, value)` | 写入值 |
| `remove(key)` | 删除值 |

### `modules/logger.js` — 日志系统

| 方法 | 说明 |
|------|------|
| `debug(message, data)` | 调试日志（仅 debugMode 时输出） |
| `info(message)` | 信息日志 |
| `action(message)` | 操作日志 |
| `success(message)` | 成功日志 |
| `warn(message)` | 警告日志 |
| `error(message, error)` | 错误日志 |

`debug` 日志额外输出到页面中的 `#debugContent` 容器。

### `modules/runtime.js` — 定时器封装

对 `window.setTimeout / setInterval / MutationObserver` 的薄包装，便于统一管理和清理。

### `modules/utils.js` — DOM 工具

| 方法 | 说明 |
|------|------|
| `getElementText(element)` | 获取元素文本内容 |
| `isElementVisible(element)` | 检查元素是否可见 |
| `isElementDisabled(element)` | 检查元素是否禁用 |
| `clickElement(element)` | 可靠点击（含 fallback） |
| `findClickableByText(keywords)` | 按文本查找可点击元素 |
| `handleDryRun(targets, description)` | 演练模式处理 |
| `waitFor(checker, options)` | 等待条件满足（Promise） |
| `getEvaluationSearchRoot()` | 获取评估搜索根元素 |

### `modules/status.js` — 状态面板

渲染助手面板中的「当前状态」卡片，包含页面类型、运行模式、识别结果、下一步操作。

### `modules/preview.js` — 演练高亮

在演练模式下用橙色边框高亮目标元素，配合 Toast 提示。

### `modules/notification.js` — 通知封装

包装 `GM_notification`，提供语义化方法：`evaluationComplete`、`evaluationProgress`、`courseGrabbed`、`scriptError`。

---

## 业务模块

每个业务模块遵循统一接口：

```javascript
EducationHelper.ModuleName = {
    generateUI()    // 返回 HTML 字符串
    bindEvents()    // 为 generateUI 生成的 DOM 绑定事件
    init()          // 模块初始化逻辑
};
```

### `modules/course-grabber.js` — 抢课

| 子对象 | 职责 |
|--------|------|
| `courseList` | 课程列表的增删查管理 |
| `matched` | 已匹配课程跟踪 |
| `control` | 启动、停止、检测并选课、提交 |
| `monitor` | 余量监控（定时刷新检测） |

**流程**：`control.start()` → 扫描页面 → 匹配课程 → 勾选 → 提交 → 完成 / 开启监控。

### `modules/evaluator.js` — 单个评估页

| 子对象 | 职责 |
|--------|------|
| `optionSelector` | 按字母（A/B/C）选择选项 |
| `contentFiller` | 填充评语文本框 |
| `submitter` | 120 秒倒计时 → 查找提交按钮 → 确认对话框 |
| `process` | 协调 start/submit 流程 |

### `modules/evaluation-list.js` — 评估列表

| 子对象 | 职责 |
|--------|------|
| `helpers` | 识别评估条目和按钮 |
| `progress` | MutationObserver 跟踪完成进度 |
| `autoClicker` | 倒计时后自动点击评估按钮 |
| `scanner` | 扫描并点击待评估条目 |
| `autoMode` | 全自动模式控制 |

### `modules/gpa-calculator.js` — 绩点计算

- 支持数字成绩和文字成绩（优秀/良好/中等/及格/不及格）
- 动态检测表头列位置
- 按课程属性（必修/选修/通识等）分组统计
- 标准 4.0 制 GPA 计算

### `modules/schedule-enhancer.js` — 课表增强

- 多选择器策略查找课程 div
- 解析课程名、教师、教室、节次信息
- 高亮今日课程列
- 生成今日课程摘要和全学期课程列表

### `modules/homepage.js` — 首页仪表盘

- 缓存导航链接到 `sessionStorage`
- 异步 `fetch` 拉取今日课程和培养方案概览
- 渲染仪表盘 UI（快捷导航、今日课程、方案未完成课组）

### `modules/plan-completion.js` — 培养方案

- 从 DOM 抓取培养方案数据
- 通过 zTree API 收集未完成课组的缺修明细
- 渲染完成度进度条、课组列表、缺修课程详情

---

## UI 层

### `ui/styles.js`

导出全部 CSS 规则字符串和 `addStyles()` 函数。样式采用 iOS 风格设计语言，通过 CSS 变量实现主题一致性。

### `ui/panel.js`

| 方法 | 说明 |
|------|------|
| `create()` | 创建主容器、标题栏、内容区 |
| `makeDraggable()` | 实现拖拽并持久化位置 |
| `toggleMinimize()` | 展开/收起动画 |
| `showMessage(message, type, duration)` | Toast 消息（success/error/warning/info） |
| `generateSettingsFooter()` | 公共「更多设置」区块 |
| `bindSettingsFooter()` | 设置项事件绑定 |
| `syncViewportConstraints()` | 视口自适应约束 |
