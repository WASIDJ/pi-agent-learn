- 参考资料
  - [pi-agent](https://pi.dev/docs/latest)
## FQA
### 什么是 `package`?
- `extension` `prompt` 和 `skills`的集合
### `pi-agent` 如何粘贴图片?
- 使用`<C-v>`快捷键可以直接粘贴剪贴板中的图片到`pi-agent`中。
### `pi-agent`的 `extension`功能?
- `~/.pi/extensions`或者`./.pi/extensions`目录下放置的脚本文件可以被`pi-agent`加载为扩展功能。
### 如何发布 自己的 `pi-agent` 并维护? `reddit`上是如何做的?
- **发布方式**: `pi-agent` 的 package 通常通过 **NPM Registry** 或公开的 **Git 仓库 (如 GitHub)** 来发布。
  - 你需要在项目中创建一个 `package.json` 文件，并添加 `"pi"` 标识字段，例如 `"pi": { "type": "extension" }`。
  - 准备好代码后，可以通过 `npm publish` 将其发布为 NPM 包，或者直接推送到公开的 Git 仓库。
  - 其他用户只需运行 `pi install npm:<包名>` 或 `pi install git:github.com/user/repo` 即可安装。
- **维护方式**: 通过常规的 Git 工作流维护，更新代码后提升版本号并重新发布即可。
- **Reddit 上的做法**:
  - 社区开发者经常在相关的 Subreddit（如 `r/PiCodingAgent`）上发帖分享自己的包。
  - 典型的分享贴会包含：一句话的功能介绍、快捷的安装命令（如 `$ pi install npm:your-awesome-skill`），以及 **GitHub 源码链接**。
  - **安全性与透明度**：在 Reddit 社区中，附带开源的 GitHub 链接是一种强制性的不成文规定。因为 package 中的 extension 具有在本地执行脚本的权限，大家倾向于只安装和使用代码开源、可被审查 (Auditable) 的插件。
### 一些快捷常用技巧 (Reddit 上推荐)
Reddit 社区 (如 `r/PiCodingAgent`) 经常分享一些能大幅提升效率的快捷键和高阶工作流技巧：

- **常用快捷键 (Shortcuts)**:
  - `<C-l>` (Ctrl+L): 快速调出模型选择器，允许你在对话中途无缝切换大模型。
  - `<C-p>` (Ctrl+P): 在你配置好的（或收藏的）模型列表间快速轮换。
  - `<Shift-Tab>`: 快速调整模型的“思考深度” (Thinking level)。

- **常用斜杠命令 (Slash Commands)**:
  - `/tree`: 时间回溯神器！允许你导航到当前会话的任意历史节点，并从那里“分支”出一段新的对话，避免污染上下文。
  - `/reload`: 修改了 `.pi/` 目录下的 extension 或 prompt 配置文件后，一键热重载 agent，无需重启终端。
  - `/share`: 将当前的会话打包上传为 GitHub Gist 并生成分享链接，这是在 Reddit 求助时最受喜爱的功能。

- **高阶工作流 (Pro Tips)**:
  - **让 Agent 帮你写 Agent**: 社区最推崇的理念是“Less is More”。缺了什么功能不要自己动手写，直接让 Pi 自己去 `./.pi/extensions/` 里写一个 TypeScript 脚本来扩展它自己的能力。
  - **自动加载项目规范**: 在项目根目录放置一个 `AGENTS.md`，把开发约定和报错规避指南写在里面，Pi 在启动时会自动加载作为前置上下文，为你省下大量的 prompt Token。
  - **包工头模式 (Agent as Manager)**: 利用主 Agent 统筹规划，再通过 extension 调用子 Agent (Sub-agents) 来分别处理前端、后端任务，这在处理大型项目时极大地提升了成功率。

### 连续输入 session 用什么快捷键?
在 `pi-agent` 中，“连续输入”有两种不同的场景和对应的快捷键：

1. **多行文本输入 (换行而不发送)**
   - **Mac / Linux**: 使用 `<Shift-Enter>`
   - **Windows**: 在 Windows Terminal 中通常使用 `<Ctrl-Enter>`
   - *用途*：用于在输入框里回车换行，写完一大段上下文后再发送。

2. **连续下发指令 (消息队列排队)**
   如果你是在 Agent 还在思考或疯狂敲代码的时候，想继续“连招”下发指令：
   - **`<Enter>` (转向消息)**：这条消息会被**插队**。Agent 在执行完当前正在调用的工具（或回复完毕）后，会立刻停止原先的计划，优先处理你的这条新指令。
   - **`<Alt-Enter>` (后续消息)**：这条消息会被放到**队列末尾**。Agent 会把目前手头的所有工作（包括排队中的任务）全做完，然后再来执行你刚刚输入的这条指令。
