# 贡献指南

感谢你对本项目的关注！欢迎通过以下方式参与贡献。

## 报告问题

1. 在 [Issues](https://github.com/your-username/qqhru-helper/issues) 中搜索是否已有相同问题。
2. 如果没有，创建新 Issue，请包含：
   - 浏览器及油猴扩展版本
   - 脚本版本号（面板标题栏显示）
   - 重现步骤
   - 期望行为 vs 实际行为
   - 浏览器控制台截图（如有报错）

## 提交代码

### 流程

1. Fork 本仓库
2. 创建功能分支：`git checkout -b feat/your-feature`
3. 开发并测试
4. 提交代码：遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范
5. 推送并创建 Pull Request

### 提交信息格式

```
<type>: <description>

[optional body]
```

**类型**：

| 类型 | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | 修复 Bug |
| `refactor` | 重构（不改变功能） |
| `docs` | 文档更新 |
| `style` | 代码格式 / 样式调整 |
| `perf` | 性能优化 |
| `chore` | 构建工具 / 依赖更新 |

### 开发检查清单

- [ ] 代码风格与现有模块保持一致
- [ ] 新增模块遵循 `generateUI / bindEvents / init` 接口
- [ ] 页面选择器变更已更新到 `config.js` 集中配置区
- [ ] `npm run build` 构建成功
- [ ] 在至少一个目标页面上手动测试通过

## 行为准则

- 友善沟通，尊重他人
- 关注代码质量，避免引入不必要的复杂性
- 本项目仅供技术学习交流，不鼓励任何违反校规的使用方式
