# 项目工作台

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/%E4%B8%AD%E6%96%87-%E9%BB%98%E8%AE%A4-1677ff?style=for-the-badge" alt="中文文档"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/English-Documentation-30363d?style=for-the-badge" alt="English documentation"></a>
</p>

项目工作台是 DSH 侧边栏上的一个插件：把同一个需求相关的多个对话归到一组，统一管理进度和记忆，不用再在会话之间反复解释背景。

## 它解决什么问题

- 一个需求常常要开好几个对话分别做分析、实现和验证，每换一个对话都要重新交代一遍背景。
- 侧边栏按时间排会话，看不出哪些对话属于同一个需求、做到哪一步了。

## 怎么用

**打开工作台**：点击侧边栏底部的「项目工作台」按钮，展开或收起工作台。

**建组**：选一个项目，点「新建需求组」起个名字（比如“登录重构”），把同一需求的对话都放进来。

**加对话**：组内的「+」下拉框——

- 「新建对话」：像原生新建会话一样，在组里立刻开一个新对话；
- 其他列出的都是还没加入任何需求组的已有对话，点一下即可归入。

**管对话**：每个对话右侧的「⋯」可以重命名、分叉（在最后一步继续开新线）、归档，或移出当前组（方便换到别的组）。对话运行时，行首会有和原生侧边栏一致的动态指示。

**记记忆**：每个组有「摘要 / 改动点 / 证据」三层备忘。摘要会自动带进组内对话的下一次请求，模型不用你重新解释背景；改动点和证据按需查看、复制。

**收尾**：需求做完直接归档需求组，组内对话会一并归档。

## 界面预览

### 项目与需求组

![项目选择、需求组与组内对话](docs/images/project-workbench-overview.png)

### 渐进式组记忆

![组记忆的摘要、改动点和证据层](docs/images/project-workbench-memory.png)

### 折叠状态

![折叠后的项目工作台入口](docs/images/project-workbench-collapsed.png)

## 安装

插件需要使用包含 `@deepseek-ai/dsh-web-app` 的配置文件。

```powershell
pnpm dsh plugin --profile web add ./plugins/dsh-project-workbench
pnpm dsh --profile web
```

## 数据说明

- 所有数据只保存在当前设备的 DSH 数据目录中，不会上传，也不会跨设备同步。
- 界面文案会跟随 DSH 当前语言自动切换。

设计稿与产品边界见 [docs/design.md](docs/design.md)。
