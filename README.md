# Project Workbench

设计稿与产品边界见 [docs/design.md](docs/design.md)。

Project Workbench is a local DeepSeek Harness Web bundle that adds a full-height workbench column beside the existing sidebar. It groups native conversations as `project → requirement group → conversation` without replacing the sidebar, conversation view, or composer.

## Install

The plugin requires a profile that includes `@deepseek-ai/dsh-web-app`.

```powershell
pnpm dsh plugin --profile web add ./plugins/dsh-project-workbench
pnpm dsh --profile web
```

The profile adds this bundle after its existing Web bundle. The browser discovers `client.js` from the `dsh.client` declaration and registers one `shell.overlay` entry.

## Behavior

- The workbench is a full-height overlay column aligned to the right edge of the native sidebar. Its header only has a collapse control; the collapsed state is a narrow vertical workbench tab.
- The project selector reads existing native workspaces. Requirement groups, their statuses, group-to-session links, and three memory layers are stored locally in browser storage.
- Selecting a group lists its linked native conversations. Selecting a conversation uses the native session navigator. Creating a group conversation uses the native workspace session flow and then records the returned session in the selected group.
- Group memory has three independently revealed layers: summary, changes, and evidence. The panel opens one layer at a time and can copy the selected layer for an intentional paste into a conversation.
- Archiving a requirement group first archives every linked native conversation through the host API. The group moves out of the default list only when every conversation was archived; if any archive fails, the group stays visible so the operation can be retried.

## Model experience

The browser plugin never injects group memory into a model request. A user can deliberately copy one revealed layer into the native composer, so the model receives only explicitly chosen memory. A later host-side companion can add durable session events and an explicit context action for model-visible memory injection.

## Known limitations and deferred work

- Browser storage is local to the current browser profile. It is not shared with another device or user and can be cleared by browser data cleanup.
- The public overlay slot does not expose the native sidebar width. The plugin measures the first frame column to align its overlay; a host-provided overlay anchor would remove that DOM-layout dependency.
- The external API does not expose a composer draft insertion action. Memory is copied instead of silently injected, preserving the user's choice of what reaches a model.
