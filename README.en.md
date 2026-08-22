# Project Workbench

<p>
  <a href="README.md"><img src="https://img.shields.io/badge/%E4%B8%AD%E6%96%87-%E9%BB%98%E8%AE%A4-1677ff?style=for-the-badge" alt="Chinese documentation"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/English-Documentation-30363d?style=for-the-badge" alt="English documentation"></a>
</p>

For the design and product boundary, see [docs/design.md](docs/design.md).

Project Workbench is a local DeepSeek Harness Web bundle that adds a full-height workbench column beside the existing sidebar. It groups native conversations as `project → requirement group → conversation` without replacing the sidebar, conversation view, or composer.

## Install

The plugin requires a profile that includes `@deepseek-ai/dsh-web-app`.

```powershell
pnpm dsh plugin --profile web add ./plugins/dsh-project-workbench
pnpm dsh --profile web
```

The profile loads this bundle after its existing Web bundle. The browser discovers `client.js` from the `dsh.client` declaration and registers one `shell.overlay` entry.

## Features

- The workbench is a full-height overlay column aligned to the right edge of the native sidebar. Its header only has a collapse control; when collapsed, it becomes a narrow vertical tab.
- The project selector reads existing native workspaces. Requirement groups, their statuses, group-to-session links, and three memory layers are stored in local browser storage.
- Selecting a group lists its linked native conversations. Selecting a conversation uses the native session navigator. Creating a group conversation uses the native workspace session flow and then records the returned session in the selected group.
- Group memory has three independently revealed layers: summary, changes, and evidence. The panel opens one layer at a time, and the user can copy the selected layer for an intentional paste into a conversation.
- Archiving a requirement group first archives every linked native conversation through the host API. The group leaves the default list only after every archive succeeds; if any archive fails, the group remains visible so the operation can be retried.

## Model experience

The browser plugin never injects group memory into a model request. A user can deliberately copy one revealed layer into the native composer, so the model receives only explicitly chosen memory. A later host-side companion can add durable session events and an explicit context action for model-visible memory injection.

## Known limitations and future work

- Browser storage is local to the current browser profile. It is not shared with another device or user and can be cleared by browser data cleanup.
- The public overlay slot does not expose the native sidebar width. The plugin measures the first frame column to align its overlay; a host-provided overlay anchor would remove that DOM-layout dependency.
- The external API does not expose a composer draft insertion action. Memory is copied instead of silently injected, preserving the user's choice of what reaches a model.
