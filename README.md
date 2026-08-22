# 项目工作台

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/%E4%B8%AD%E6%96%87-%E9%BB%98%E8%AE%A4-1677ff?style=for-the-badge" alt="中文文档"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/English-Documentation-30363d?style=for-the-badge" alt="English documentation"></a>
</p>

设计稿与产品边界见 [docs/design.md](docs/design.md)。

项目工作台是一个本地 DeepSeek Harness Web bundle。它会在现有侧边栏旁新增一列全高工作台，以“`项目 → 需求组 → 会话`”组织原生会话，而不替换侧边栏、会话视图或输入框。

## 安装

插件需要使用包含 `@deepseek-ai/dsh-web-app` 的配置文件。

```powershell
pnpm dsh plugin --profile web add ./plugins/dsh-project-workbench
pnpm dsh --profile web
```

配置文件会在已有 Web bundle 之后加载本 bundle。浏览器从 `dsh.client` 声明中发现 `client.js`，并注册一个 `shell.overlay` 入口。

## 功能

- 工作台以全高覆盖列紧贴原生侧边栏右侧。标题栏仅有折叠控件；折叠后显示为窄竖向标签。
- 项目选择器读取已有原生工作区。需求组、状态、组与会话关联，以及三层记忆均保存在浏览器本地存储中。
- 选择需求组会列出其关联的原生会话；选择会话会调用原生会话导航。创建组内会话使用原生工作区会话流程，随后将返回的会话记录到当前需求组。
- 组记忆包含摘要、改动点和证据三个可独立展开的层级。面板一次只显示一层，用户可复制当前层级后自行粘贴到会话中。
- 归档需求组时，工作台会先通过宿主 API 归档所有关联会话。只有全部成功后需求组才会从默认列表隐藏；任一会话归档失败时，需求组保持可见以便重试。

## 模型交互

浏览器插件不会将组记忆自动注入模型请求。用户可主动复制一个已展开的层级并粘贴到原生输入框，因此模型只会接收用户明确选择的记忆。后续的宿主端配套功能可通过持久化会话事件和显式上下文操作，实现模型可见的记忆注入。

## 已知限制与后续工作

- 浏览器存储仅属于当前浏览器配置，不会在设备或用户之间同步；清除浏览器数据也会清除这些内容。
- 公开的覆盖层插槽不提供原生侧边栏宽度。插件通过测量第一个框架列来对齐覆盖层；若宿主提供覆盖层锚点，即可消除这一 DOM 布局依赖。
- 外部 API 尚未提供向输入框草稿插入内容的操作。当前通过复制而非静默注入来保留用户对模型输入内容的选择权。
