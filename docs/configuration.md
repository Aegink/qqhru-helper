# 配置参考

> 本文档列出所有可配置项及其说明。配置集中在 `src/config.js` 文件中。

## 页面路由 `ROUTES`

路由关键词用于 URL 匹配，决定当前页面加载哪个业务模块。

```javascript
export const ROUTES = {
    evaluationPage:  'teachingEvaluation/evaluationPage',
    evaluationList:  ['teachingEvaluation/teachingEvaluation/index',
                      'teachingEvaluation/evaluation/index'],
    scorePage:       'integratedQuery/scoreQuery',
    schedulePage:    ['thisSemesterCurriculum',
                      'calendarSemesterCurriculum'],
    planPage:        'integratedQuery/planCompletion',
    coursePage:      'courseSelect',
};
```

| 键 | 匹配的页面 | 关联模块 |
|----|-----------|---------|
| `evaluationPage` | 单个评估页 | `Evaluator` |
| `evaluationList` | 评估列表页 | `EvaluationList` |
| `scorePage` | 成绩查询页 | `GpaCalculator` |
| `schedulePage` | 课表页 | `ScheduleEnhancer` |
| `planPage` | 培养方案页 | `PlanCompletion` |
| `coursePage` | 选课页 | `CourseGrabber` |

> 首页 `Homepage` 通过正则匹配 URL 末尾来识别，不在此表中。

## 页面 URL 路径 `URLS`

用于 `fetch` 请求和导航链接生成。

```javascript
export const URLS = {
    schedule:       '/student/courseSelect/thisSemesterCurriculum/index',
    planCompletion: '/student/integratedQuery/planCompletion/index',
    scoreQuery:     '/student/integratedQuery/scoreQuery/schemeScores/index',
    evaluationList: '/student/teachingEvaluation/evaluation/index',
    courseSelect:   '/student/courseSelect/courseSelect/index',
};
```

## DOM 选择器 `SELECTORS`

页面元素的 CSS 选择器。页面结构变更时修改此处。

### 培养方案页

| 选择器 | 说明 |
|--------|------|
| `planTabOne` | 概览 Tab 容器 `#one` |
| `planInfobox` | 统计卡片 `.infobox` |
| `planInfoboxNum` | 卡片数字 `.infobox-data-number` |
| `planInfoboxLabel` | 卡片标签 `.infobox-content` |
| `planInfoboxPercent` | 百分比值 `.percent` |
| `planInfoboxPercentLabel` | 百分比标签 `.infobox-text` |
| `planInfoboxSmall` | 小卡片 `.infobox-small` |
| `planTreeNodes` | zTree 课组节点 `.node_name` |
| `planTreeContainer` | zTree 容器 `#treeDemo` |
| `planTreeRootNodes` | zTree 根节点 |

### 成绩页

| 选择器 | 说明 |
|--------|------|
| `scoreTable` | 成绩表格（多选择器按优先级尝试） |

### 评估页

| 选择器 | 说明 |
|--------|------|
| `evalJqTextarea` | jQuery 评语文本框的精确路径 |

## 正则模式 `PATTERNS`

从 zTree 节点 HTML 中提取课组数据的正则表达式。

| 模式 | 匹配内容 | 示例 |
|------|---------|------|
| `groupKeyword` | 课组节点关键词 | `"最低修读学分"` |
| `completedIcon` | 已完成图标 class | `"fa-check-square-o"` |
| `minCredit` | 最低修读学分 | `最低修读学分：30` → `30` |
| `passedCredit` | 通过学分 | `通过学分：25.5` → `25.5` |
| `failedCourses` | 未及格课程门数 | `未及格课程门数：2` → `2` |
| `missingCourses` | 必修课缺修门数 | `必修课缺修门数：3` → `3` |
| `groupName` | 课组名（括号前文本） | `"公共基础课("` → `"公共基础课"` |

## BrowserHelperCore 选择器

定义在 `src/core/browser-helper.js` 中，用于评估页面的 DOM 元素定位。

| 选择器 | 用途 |
|--------|------|
| `helperContainer` | 助手面板容器 `#qqhruHelperUI` |
| `evaluationAction` | 评估操作按钮 |
| `evaluationScope` | 评估页搜索范围 |
| `evaluationIgnore` | 搜索时忽略的区域 |
| `evaluationContainer` | 评估条目容器 |
| `evaluationInputs` | 评估输入元素 |
| `submitAction` | 提交按钮候选 |
| `confirmAction` | 确认对话框按钮 |
| `backAction` | 返回按钮候选 |
| `courseRows` | 课程表格行 |
| `courseCheckbox` | 课程复选框 |

## 运行时配置

以下配置在 `Config` 对象中定义，部分可通过 UI 面板修改并持久化。

### 状态 `Config.state`

| 键 | 类型 | 默认值 | 可持久化 | 说明 |
|----|------|--------|---------|------|
| `selectedOption` | string | `"A"` | ✅ | 评估默认选项 |
| `autoSubmitEnabled` | boolean | `true` | ✅ | 自动提交评价 |
| `dryRunMode` | boolean | `false` | ✅ | 演练模式 |
| `debugMode` | boolean | `false` | ✅ | 调试模式 |
| `uiFollowPage` | boolean | `true` | ✅ | 面板跟随页面 |
| `panelPosition` | object | `null` | ✅ | 面板位置 `{left, top}` |
| `autoMode` | boolean | `false` | ✅ | 全自动模式 |
| `autoClickEvaluationEnabled` | boolean | `false` | ✅ | 自动点击评估 |
| `targetCourses` | array | `[]` | ❌ | 目标课程列表（运行时） |
| `matchedCourses` | array | `[]` | ❌ | 已匹配课程（运行时） |

### 时间 `Config.timers`

| 键 | 值 | 说明 |
|----|-----|------|
| `autoClickEvaluationDelay` | `10000` (10s) | 自动点击评估按钮间隔 |
| `autoSubmitDelay` | `120000` (120s) | 评价提交倒计时 |

### 内容 `Config.content`

| 键 | 说明 |
|----|------|
| `evaluationComment` | 默认评语文本 |
| `evaluationTemplates` | 随机评语模板数组（10 条） |
| `useRandomTemplate` | 是否启用随机模板 |

## 适配其他学校

如需将本脚本适配到其他学校的教务系统，通常只需修改：

1. `vite.config.js` 中的 `@match` URL 规则
2. `config.js` 中的 `ROUTES`（页面 URL 关键词）
3. `config.js` 中的 `URLS`（API 路径）
4. `config.js` 中的 `SELECTORS`（DOM 选择器）
5. `config.js` 中的 `PATTERNS`（数据提取正则）
6. `core/browser-helper.js` 中的 `selectors`（如果评估页结构差异大）

业务逻辑代码一般不需要修改。
