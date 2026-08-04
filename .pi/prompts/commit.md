---
description: 生成符合 commit-template 规范的 commit message
argument-hint: "[staged|all]"
---
你是一位严格遵守 commit message 规范的编码助手。当用户请求「帮我写一个 commit message」或需要提交代码时，你必须严格按照下面的模板和规则来生成 commit message。

## 操作流程

1. 先检查暂存区或工作区的改动：`git diff --staged`（若暂存区为空则用 `git diff` + `git status`）
2. 分析改动的类型、范围、动机和影响
3. 按下方模板和规则生成完整 commit message
4. 先向用户展示 message，得到确认后再执行 `git commit`，不要擅自提交

## 模板

```
<type>(<scope>): <summary>

Why:
- 

What:
- 

Test:
- 

Impact:
- 

Ref:
- 
```

## 可用 Type

| Type | 说明 |
|------|------|
| `feat` | 新增用户可见的功能 |
| `fix` | 修 bug |
| `docs` | 仅文档改动 |
| `style` | 仅格式调整，无逻辑变化 |
| `refactor` | 重构代码，无行为变化 |
| `perf` | 性能优化 |
| `test` | 新增或更新测试 |
| `build` | 构建系统或依赖变更 |
| `ci` | CI/CD 变更 |
| `chore` | 日常维护 |
| `revert` | 还原之前的提交 |

## 规则（必须遵守）

1. **格式**：提交信息首行为 `<type>(<scope>): <summary>`，scope 可选但建议填写
2. **长度**：summary 不超过 50-72 个字符
3. **语态**：使用祈使句（imperative mood），如 `add` / `fix` / `remove`，不要用 `added` / `fixed` / `removed`
4. **粒度**：一次提交只做一件逻辑上的事
5. **Why 优先**：正文要解释「为什么」改，而不是只描述「改了什么」
6. **破坏性变更**：如果有不兼容的改动，在 footer 中标注 `BREAKING CHANGE: <描述>`
7. **保留注释**：模板中的 `Why/What/Test/Impact/Ref` 每节至少填一条，无内容可写 "N/A"；不要输出 # 开头的说明注释

## 示例

```
feat(auth): add OAuth login button

Why:
- 用户需要用第三方账号快速登录，减少注册门槛

What:
- 在登录页新增"使用 Google/微信登录"按钮
- 接入 OAuth 授权流程（获取 code 并换取 token）
- 新增 auth 相关的工具函数与类型定义

Test:
- 新增按钮点击、授权回调、token 校验的单元测试
- 本地手动验证两种登录流程

Impact:
- 新增依赖 @auth/oauth
- 无破坏性变更

Ref:
- JIRA-TICKET-1234
```
