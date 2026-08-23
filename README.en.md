# Project Workbench

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/%E4%B8%AD%E6%96%87-%E9%BB%98%E8%AE%A4-1677ff?style=for-the-badge" alt="Chinese documentation"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/English-Documentation-30363d?style=for-the-badge" alt="English documentation"></a>
</p>

Project Workbench is a DSH sidebar plugin that groups the conversations of one requirement together and manages their progress and memory, so you no longer have to repeat the background in every chat.

## What it solves

- One requirement often needs several conversations for analysis, implementation, and verification — and each new chat starts from scratch.
- The sidebar lists chats by time, making it hard to see which chats belong to one requirement and how far it has progressed.

## How to use it

**Open the workbench**: click the "Project Workbench" button at the bottom of the sidebar to expand or collapse it.

**Create a group**: pick a project, click "New group", give it a name (e.g. "Sign-in redesign"), and put all conversations of that requirement into it.

**Add chats**: use the "+" dropdown inside a group —

- **New chat**: opens a fresh conversation in the group right away, like the native New Chat;
- the other entries are existing conversations that belong to no group yet — click one to attach it.

**Manage chats**: each chat's "⋯" menu lets you rename, fork (continue from the last step on a new line), archive, or remove it from the group (handy for moving it to another group). While a chat is running, its row shows the same live indicator as the native sidebar.

**Take notes**: every group has three memory layers — summary / changes / evidence. The summary is carried into the group's next request automatically, so the model already knows the background; changes and evidence stay available on demand for viewing or copying.

**Wrap up**: when the requirement is done, archive the group and its chats go with it.

## Screenshots

### Projects and requirement groups

![Project picker, requirement groups, and group conversations](docs/images/project-workbench-overview.en.png)

### Progressive group memory

![Summary, changes, and evidence layers for group memory](docs/images/project-workbench-memory.en.png)

### Collapsed state

![Collapsed Project Workbench entry](docs/images/project-workbench-collapsed.en.png)

## Install

The plugin requires a profile that includes `@deepseek-ai/dsh-web-app`.

```powershell
pnpm dsh plugin --profile web add ./plugins/dsh-project-workbench
pnpm dsh --profile web
```

## Data

- All data stays in the DSH data directory on the current device — nothing is uploaded or synced across devices.
- Labels follow the current DSH interface language automatically.

For the design and product boundary, see [docs/design.md](docs/design.md).
