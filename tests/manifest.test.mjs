import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { memoryMessageForSession, normalizeState } from '../index.js'

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const patch = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
const client = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const host = await readFile(new URL('../index.js', import.meta.url), 'utf8')

test('declares an installable browser bundle', () => {
  assert.equal(packageJson.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(packageJson.dsh.client.platform, 'web')
  assert.equal(packageJson.exports['./client'], './client.js')
  assert.equal(packageJson.exports['./package.json'], './package.json')
  assert.match(patch, /name: dsh-project-workbench/)
})

test('adds an overlay panel and a native sidebar footer action', () => {
  assert.match(client, /ctx\.slots\.inject\('shell\.overlay'/)
  assert.match(client, /ctx\.slots\.inject\('sidebar\.footer\.action'/)
  assert.match(client, /name: 'sidebar\.footer\.action'/)
  assert.match(client, /order: 20/)
  assert.doesNotMatch(client, /sidebar\.workspaces/)
  assert.doesNotMatch(client, /name: 'conversation'/)
  assert.match(client, /closest\('\[data-shell-overlay\]'\)/)
  assert.match(client, /center\.style\.paddingLeft/)
})

test('uses optional Desktop and Web capabilities while keeping ordinary DSH loadable', () => {
  assert.match(host, /export const inject = \[\]/)
  assert.match(host, /ctx\.get\('desktopProfiles'\)/)
  assert.match(host, /ctx\.inject\(\['webServer'\]/)
  assert.doesNotMatch(host, /desktopPnpm/)
  assert.doesNotMatch(host, /desktopRuntime/)
  assert.match(packageJson.description, /Web and Desktop/)
})

test('keeps a native-sidebar workbench toggle available in both panel states', () => {
  assert.match(client, /function WorkbenchLauncher\(\{ wide \}\)/)
  assert.match(client, /className: 'pw-sidebarAction'/)
  assert.match(client, /onClick: \(\) => setOpen\(!open\)/)
  assert.match(client, /center\.style\.paddingLeft = `\$\{collapsed \? 0 : 320\}px`/)
  assert.match(client, /'aria-pressed': open/)
  assert.doesNotMatch(client, /className: 'pw-rail'/)
})

test('stacks footer actions above settings so the launcher stays visible beside other registrants', () => {
  // The host wraps every sidebar.footer.action entry in a display:contents
  // [data-slot] anchor, so the launcher is never a direct child of the footer
  // container; the stacking rule must select through that anchor (with a
  // direct-child fallback) and force the footer column top-to-bottom.
  assert.match(client, /\[class\*="footerActions"\]:has\(> \[data-slot="sidebar\.footer\.action"\]\)/)
  assert.match(client, /\[class\*="footerActions"\]:has\(> \.pw-sidebarAction\)/)
  assert.match(client, /flex-direction:column/)
  // The launcher stays in sequence after the host's default (order 0) entries.
  assert.match(client, /id: 'project-workbench',\n\s*order: 20/)
})

test('persists group memory in the local host and keeps progressive layers in the browser', () => {
  assert.match(client, /localStorage/)
  assert.match(client, /project-workbench\/state/)
  assert.match(client, /copyLayer: '复制'/)
  assert.doesNotMatch(client, /agent\.inject/)
})

test('automatically enters the current summary once for every group-memory revision', () => {
  const state = normalizeState({
    version: 1,
    projects: {
      project: {
        groups: [{
          id: 'requirement-a',
          name: '项目工作台',
          status: 'active',
          archivedAt: null,
          sessionIds: ['session-a'],
          memory: { summary: '在现有侧边栏旁保留完整工作台列。', changes: '按需读取', evidence: '设计稿' },
        }],
      },
    },
  })
  const first = memoryMessageForSession(state, 'session-a')
  assert.ok(first)
  assert.equal(first.source.plugin, 'project-workbench')
  assert.match(first.content[0].text, /自动带入的需求组摘要/)
  assert.match(first.content[0].text, /完整工作台列/)
  assert.equal(memoryMessageForSession(state, 'session-a', [first]), undefined)

  const revised = normalizeState({
    ...state,
    projects: {
      project: {
        groups: [{ ...state.projects.project.groups[0], memory: { ...state.projects.project.groups[0].memory, summary: '已更新的摘要。' } }],
      },
    },
  })
  const afterRevision = memoryMessageForSession(revised, 'session-a', [first])
  assert.ok(afterRevision)
  assert.match(afterRevision.content[0].text, /已更新的摘要/)
})

test('archives a requirement group only after its native conversations archive', () => {
  assert.match(client, /archivedAt/)
  assert.match(client, /archiveGroup: '归档'/)
  assert.match(client, /props\.onArchiveSession\(sessionId\)/)
  assert.match(client, /ctx\.workspaces\.archiveSession\(sessionId\)/)
})

test('allows multiple groups and keeps status and archive actions on each group', () => {
  assert.match(client, /groups: \[\.\.\.project\.groups, group\]/)
  assert.match(client, /pw-groupEdit/)
  assert.match(client, /pw-groupMenu/)
  assert.match(client, /groupStatus: '进度'/)
  assert.match(client, /pw-createGroup/)
  assert.doesNotMatch(client, /window\.prompt/)
  assert.doesNotMatch(client, /window\.confirm/)
  assert.doesNotMatch(client, /window\.alert/)
  assert.match(client, /pw-archiveConfirm/)
  assert.match(client, /const selectedGroup = visibleGroups\.find/)
})

test('renames groups and uses an accessible styled project picker in the host language', () => {
  assert.match(client, /pw-groupNameInput/)
  assert.match(client, /const saveRename =/)
  assert.doesNotMatch(client, /pw-renameAction/)
  assert.match(client, /pw-projectTrigger/)
  assert.match(client, /role: 'listbox'/)
  assert.doesNotMatch(client, /h\('select'/)
  assert.match(client, /document\.documentElement\.lang/)
  assert.match(client, /MutationObserver/)
  assert.match(client, /COPY =/)
})

test('uses compact visible controls without removing descriptive labels', () => {
  assert.match(client, /workbenchNav: 'Workbench'/)
  assert.match(client, /groupMemory: 'Group memory'/)
  assert.match(client, /groups: 'Groups', conversations: 'Chats'/)
  assert.match(client, /createConversation: 'New chat'/)
  assert.match(client, /copyLayer: 'Copy'/)
  assert.match(client, /'aria-label': copy\.groupMemoryDetail/)
  assert.match(client, /text-overflow:ellipsis;white-space:nowrap/)
})
