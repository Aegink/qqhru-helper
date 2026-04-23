# 开发指南

> 本文档面向希望参与开发或二次修改的开发者。

## 环境搭建

### 前置要求

| 工具 | 最低版本 | 说明 |
|------|---------|------|
| Node.js | 18+ | 推荐使用 LTS 版本 |
| npm | 9+ | 随 Node.js 安装 |
| 浏览器 | Chrome 90+ / Firefox 90+ / Edge 90+ | 需安装油猴扩展 |
| 油猴扩展 | Tampermonkey 4.x / Violentmonkey 2.x | 开发模式需要 |

### 安装

```bash
git clone https://github.com/your-username/qqhru-helper.git
cd qqhru-helper
npm install
```

## 开发模式

```bash
npm run dev
```

`vite-plugin-monkey` 会启动开发服务器，并在控制台输出一段安装链接。首次使用需要：

1. 打开控制台输出的链接（通常是 `http://localhost:5173/__monkey.user.js`）
2. 油猴弹出安装页面，点击安装
3. 之后修改源码会自动热更新（HMR）

> **注意**：开发模式下脚本通过 `<script>` 标签注入，部分 `GM_*` API 的行为可能与生产环境略有差异。

## 生产构建

```bash
npm run build
```

产物输出到 `dist/齐大教务助手.user.js`，这是一个完整的油猴脚本，可以直接安装。

## 新增模块

### 1. 创建模块文件

在 `src/modules/` 下创建新文件，遵循统一模式：

```javascript
import EducationHelper from '../app.js';

EducationHelper.NewModule = {
    generateUI: function() {
        // 返回 HTML 字符串
        return '<div>模块内容</div>';
    },

    bindEvents: function() {
        // 为 generateUI 生成的 DOM 绑定事件
    },

    init: function() {
        // 模块初始化逻辑
    },
};
```

### 2. 注册模块

在 `src/main.js` 中添加 import：

```javascript
// 5. 业务模块
import './modules/new-module.js';
```

### 3. 添加页面路由

如果模块对应新页面类型，需要：

1. 在 `config.js` 的 `ROUTES` 中添加路由关键词
2. 在 `Config.pageType` 中添加新的布尔标记
3. 在 `Config.init()` 中添加 URL 检测逻辑
4. 在 `main.js` 的 `initModulesByPageType()` 中添加对应分支

## 代码规范

### 命名

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件名 | kebab-case | `course-grabber.js` |
| 模块名 | PascalCase | `EducationHelper.CourseGrabber` |
| 方法名 | camelCase | `generateUI()` |
| 常量 | UPPER_SNAKE_CASE | `ROUTES` |
| CSS 类名 | kebab-case + `ui-` 前缀 | `ui-button`, `ui-panel` |

### 风格

- 使用 `var` / `function` 声明（保持与原始脚本风格一致）
- 业务模块中避免使用箭头函数（`this` 绑定问题）
- 字符串拼接优先使用 `+` 拼接（与原始代码一致）
- UI 模块和 main.js 允许使用 `const`/`let` 和模板字符串

### 注释

- 中文注释，简洁明了
- 模块头部说明该模块的职责
- 复杂逻辑添加行内注释
- 不添加冗余的 JSDoc（保持轻量）

## 调试

### 浏览器控制台

所有日志以 `[操作]`、`[信息]`、`[成功]`、`[警告]`、`[错误]`、`[调试]` 前缀输出。

过滤日志：
```
[齐大教务助手]
```

### 调试模式

在脚本面板「更多设置」中勾选「调试模式」，或直接在控制台执行：

```javascript
EducationHelper.Config.state.debugMode = true;
```

### 演练模式

勾选「演练模式」后，脚本只识别目标元素并用橙色边框高亮，不执行实际操作。适合调试选择器准确性。

## Git 提交规范

推荐使用 [Conventional Commits](https://www.conventionalcommits.org/)：

```
feat: 新增课程余量监控功能
fix: 修复评估页提交按钮定位失败
refactor: 重构 GPA 计算模块
docs: 更新开发文档
style: 统一 CSS 变量命名
chore: 升级 vite-plugin-monkey 到 4.1
```

## 常见问题

### Q: 开发模式下 GM_getValue 返回 undefined？

`vite-plugin-monkey` 的开发模式对 GM API 支持有限。建议：
- 开发时使用 localStorage 回退（Storage 模块已内置双通道）
- 生产构建后再测试 GM 相关功能

### Q: 构建后脚本安装到油猴没有反应？

检查：
1. `@match` 规则是否覆盖当前 URL
2. 浏览器控制台是否有报错
3. 确认油猴扩展已启用该脚本

### Q: 如何适配新版教务系统？

所有页面相关的 URL 和 DOM 选择器集中在 `src/config.js` 顶部。修改 `ROUTES`、`URLS`、`SELECTORS`、`PATTERNS` 四个常量即可，无需改动业务逻辑。
