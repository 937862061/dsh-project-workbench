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
- The project selector reads existing native workspaces. Requirement groups, their statuses, group-to-session links, and three memory layers persist in the local DSH data directory; browser storage is an offline cache and migration source for older data.
- Selecting a group lists its linked native conversations. Selecting a conversation uses the native session navigator. Creating a group conversation uses the native workspace session flow and then records the returned session in the selected group.
- Group memory has three independently revealed layers: summary, changes, and evidence. The panel opens one layer at a time; the summary enters the next model request in a group conversation automatically, while changes and evidence remain available for intentional reading, copying, or pasting.
- Archiving a requirement group first archives every linked native conversation through the host API. The group leaves the default list only after every archive succeeds; if any archive fails, the group remains visible so the operation can be retried.

## Model experience

Before the first model step in a group conversation, the host adds the current group summary as a source-attributed context message. The message enters the session log and the model request with the user’s current input. A summary revision is added once on the next request; the same revision is not duplicated. If the summary conflicts with the user’s current request, the current request takes precedence.

Changes and evidence remain progressive disclosure: they are not injected automatically, so a request does not carry unrelated detail by default.

## Known limitations and future work

- This is a local, single-user workbench. Its data is stored on the current device in the DSH data directory and is not shared with another device or user.
- The public overlay slot does not expose the native sidebar width. The plugin measures the first frame column to align its overlay; a host-provided overlay anchor would remove that DOM-layout dependency.
- The external API does not expose a composer draft insertion action. The summary uses session context; progressive layers remain available for copying into the native composer.
