# 齐大教务助手

> 齐齐哈尔大学教务系统增强油猴脚本 — 模块化工程版

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-2.7.1-green.svg)](package.json)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-compatible-brightgreen.svg)](https://www.tampermonkey.net/)
[![ScriptCat](https://img.shields.io/badge/脚本猫-安装脚本-orange.svg)](https://scriptcat.org/zh-CN/script-show-page/3312)

## 功能概览

| 模块 | 说明 | 页面 |
|------|------|------|
| 🏠 **首页仪表盘** | 今日课程、培养方案速览、快捷导航 | 教务首页 |
| 📚 **自动选课** | 自动匹配并勾选课程、余量监控、自动提交 | 选课页 |
| 📝 **自动教学评估** | 全自动 / 半自动评教，支持随机评语模板 | 评估列表 & 评估页 |
| 📊 **绩点分析** | 解析成绩表格，计算加权 GPA，按课程属性分类 | 成绩查询页 |
| 📅 **课表增强** | 高亮今日列，快捷查看课程详情 | 课表页 |
| 📋 **培养方案分析** | 学分完成度、未完成课组进度、缺修课程明细 | 培养方案页 |

## 快速开始

### 前置要求

- [Node.js](https://nodejs.org/) >= 18
- 浏览器安装 [Tampermonkey](https://www.tampermonkey.net/) 或 [Violentmonkey](https://violentmonkey.github.io/)

### 安装与开发

```bash
# 克隆仓库
git clone https://github.com/Aegink/qqhru-helper.git
cd qqhru-helper

# 安装依赖
npm install

# 开发模式（自动注入脚本到浏览器）
npm run dev

# 生产构建
npm run build
```

构建产物输出到 `dist/齐大教务助手.user.js`，可直接安装到油猴。

### 直接安装

如果不需要开发，可以直接将 `dist/齐大教务助手.user.js` 的内容粘贴到油猴新建脚本中保存即可。

## 项目结构

```
qqhru-helper/
├── README.md                       # 本文件
├── LICENSE                         # MIT 许可证
├── package.json                    # 项目配置
├── vite.config.js                  # Vite + vite-plugin-monkey 配置
├── docs/                           # 详细文档
│   ├── architecture.md             # 架构设计
│   ├── modules.md                  # 模块说明
│   ├── development.md              # 开发指南
│   └── configuration.md            # 配置参考
├── src/
│   ├── app.js                      # 共享单例
│   ├── main.js                     # 入口文件
│   ├── config.js                   # 集中配置区
│   ├── core/
│   │   └── browser-helper.js       # 纯函数核心
│   ├── modules/                    # 业务模块
│   │   ├── storage.js              # 持久化存储
│   │   ├── logger.js               # 日志系统
│   │   ├── runtime.js              # 定时器封装
│   │   ├── utils.js                # DOM 工具
│   │   ├── status.js               # 状态面板
│   │   ├── preview.js              # 演练高亮
│   │   ├── notification.js         # 通知封装
│   │   ├── course-grabber.js       # 抢课
│   │   ├── evaluator.js            # 单个评估
│   │   ├── evaluation-list.js      # 评估列表
│   │   ├── gpa-calculator.js       # 绩点计算
│   │   ├── schedule-enhancer.js    # 课表增强
│   │   ├── homepage.js             # 首页仪表盘
│   │   └── plan-completion.js      # 培养方案
│   └── ui/
│       ├── styles.js               # CSS 样式
│       └── panel.js                # UI 面板
└── dist/                           # 构建产物
    └── 齐大教务助手.user.js
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + Shift + H` | 显示 / 最小化面板 |
| `Ctrl + Shift + S` | 启动 / 停止自动流程 |
| `Esc` | 紧急中断当前操作 |

## 技术栈

- **构建**：[Vite](https://vitejs.dev/) + [vite-plugin-monkey](https://github.com/lisonge/vite-plugin-monkey)
- **运行时**：原生 JavaScript（无框架依赖）
- **存储**：GM_getValue / GM_setValue + localStorage 双通道
- **样式**：内联 CSS，iOS 风格设计语言

## 文档

详细文档请参阅 [`docs/`](docs/) 目录：

- [架构设计](docs/architecture.md) — 整体架构、模块关系、数据流
- [模块说明](docs/modules.md) — 各模块 API 和职责
- [开发指南](docs/development.md) — 开发环境搭建、调试、提交规范
- [配置参考](docs/configuration.md) — URL、选择器、正则等配置项

## 免责声明

本脚本完全开源、免费，仅供技术学习和交流使用。使用本脚本所产生的任何后果由使用者自行承担。详见 [免责声明与使用帮助](docs/disclaimer.md)。

## 许可证

[MIT License](LICENSE)
