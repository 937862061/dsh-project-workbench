import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { deriveGroupSummary, firstUserMessageSummary, llmSummaryPrompt, memoryMessageForSession, normalizeState, summarizeWithLlm, supplementGroupSummary, turnAdvancesRequirement } from '../index.js'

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

test('adds an overlay panel and a native sidebar footer action unified with Settings and the plugin panel', () => {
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

test('keeps the workbench footer button in the same form and style as Settings and the plugin panel', () => {
  assert.match(client, /function WorkbenchLauncher\(\{ wide \}\)/)
  assert.match(client, /className: 'pw-sidebarAction'/)
  // The native footer geometry: 42px row expanded, 36px circle in the rail.
  assert.match(client, /\.pw-sidebarAction\{box-sizing:border-box;flex:none;width:calc\(100% \+ 4px\);height:42px/)
  assert.match(client, /border-radius:12px/)
  assert.match(client, /\.pw-sidebarAction\[data-wide="false"\]\{width:36px;height:36px/)
  assert.match(client, /border-radius:50%/)
  assert.match(client, /onClick: \(\) => setOpen\(!open\)/)
  assert.match(client, /'aria-expanded': open/)
  assert.match(client, /center\.style\.paddingLeft = `\$\{collapsed \? 0 : 320\}px`/)
  // No floating capsule remains.
  assert.doesNotMatch(client, /pw-rail/)
  assert.doesNotMatch(client, /if \(collapsed\) return workbenchToggle/)
})

test('stacks the footer column so the workbench, plugin panel, and Settings each get their own row', () => {
  // The host wraps every sidebar.footer.action entry in a display:contents
  // [data-slot] anchor, so the stacking rule must select through that anchor
  // and force the footer column top-to-bottom.
  assert.match(client, /\[class\*="footerActions"\]:has\(> \[data-slot="sidebar\.footer\.action"\]\)\{flex-direction:column\}/)
  // The launcher stays in sequence after the host's default (order 0) entries.
  assert.match(client, /id: 'project-workbench',\n\s*order: 20/)
})

test('persists group memory in the local host and keeps a single auto-updated summary in the browser', () => {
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

test('creates a truly new session through the host gateway instead of reusing the current conversation', () => {
  // The browser calls the host route; the host mints a fresh session via
  // ctx.apiProxy.sessions.create (never a blank-session reuse) and the browser
  // waits for the session/created frame before opening it.
  assert.match(client, /CREATE_SESSION_ENDPOINT/)
  assert.match(client, /function createHostSession\(workspaceId\)/)
  assert.match(client, /method: 'POST'/)
  assert.match(client, /body: JSON\.stringify\(\{ workspaceId \}\)/)
  assert.match(client, /function waitForSession\(sessionId/)
  assert.match(client, /ctx\.sessions\.list/)
  assert.match(client, /const sessionId = await createHostSession\(workspaceId\)/)
  assert.doesNotMatch(client, /ctx\.workspaces\.connectWorkspace/)
  assert.match(host, /CREATE_SESSION_PATH/)
  assert.match(host, /ctx\.get\('apiProxy'\)/)
  assert.match(host, /apiProxy\.sessions\.create/)
  assert.match(host, /sessionId: response\.result\.value\.sessionId/)
})

test('adds conversations to a group two ways: a brand-new one first, then unclaimed existing conversations', () => {
  assert.match(client, /addConversation: '添加对话'/)
  assert.match(client, /className: 'pw-addMenu'/)
  assert.match(client, /className: 'pw-addOption'/)
  assert.match(client, /copy\.createConversation/)
  assert.match(client, /candidateSessions\.map/)
  assert.match(client, /claimedSessionIds/)
  assert.match(client, /!claimedSessionIds\.has\(session\.id\)/)
  assert.match(client, /archivedSessionIds/)
  // Only conversations that belong to NO requirement group are offered.
  assert.doesNotMatch(client, /addExistingConversation/)
  assert.doesNotMatch(client, /pw-addCandidate/)
})

test('never offers or attaches the workspace blank New Session placeholder through the add menu', () => {
  // The blank New Session row is native's provisional "new chat" placeholder,
  // not an existing conversation: candidateSessions excludes it (新建对话 is the
  // only path that reuses the blank), so a group never ends up with a
  // project-named blank row that has no row verbs.
  assert.match(client, /\.filter\(session => session !== undefined\s*&&\s*!session\.blank/)
  // Blank rows keep native's no-verbs behavior (rename/fork/archive act on
  // content that does not exist yet) while still allowing removal from the
  // group, so a stuck blank row stays operable.
  assert.match(client, /!session\.blank \? h\('button', \{ type: 'button', role: 'menuitem', className: 'pw-menuItem', onClick: \(\) => startRenameSession/)
  assert.match(client, /sessionTitle\(session\)/)
  assert.match(client, /newSession: '新会话'/)
})

test('gives group conversations the native three-dot row menu with the same verbs', () => {
  assert.match(client, /name: 'ellipsis'/)
  assert.match(client, /className: 'pw-sessionMenuButton'/)
  assert.match(client, /className: 'pw-sessionMenu'/)
  assert.match(client, /className: 'pw-menuItem'/)
  assert.match(client, /copy\.rename/)
  assert.match(client, /copy\.forkSession/)
  assert.match(client, /copy\.archiveSession/)
  assert.match(client, /!session\.blank/)
  // Rename: the native per-session verb through the sessions binding.
  assert.match(client, /props\.onRenameSession\(session\.id, title\)/)
  assert.match(client, /ctx\.sessions\.binding\(sessionId\)/)
  assert.match(client, /session\.rename\(title\)/)
  // Fork: the native fork at the last completed turn, then opens the child.
  assert.match(client, /props\.onForkSession\(session\.id\)/)
  assert.match(client, /ctx\.sessions\.fork\(\{ sessionId, increaseTitle: true \}\)/)
  assert.match(client, /props\.onOpenSession\(childId\)/)
  // Archive: the native archive verb, then the row leaves the group.
  assert.match(client, /props\.onArchiveSession\(session\.id\)/)
  assert.match(client, /sessionIds\.filter\(id => id !== session\.id\)/)
})

test('removes a conversation from the current group without archiving it, for reassignment', () => {
  assert.match(client, /removeFromGroup: '移出需求组'/)
  assert.match(client, /copy\.removeFromGroup/)
  assert.match(client, /removedFromGroup:/)
  assert.match(client, /const removeFromGroup = \(session\) =>/)
  // It must NOT call the archive verb — the native session stays alive.
  assert.match(client, /const removeFromGroup = \(session\) =>/)
  assert.doesNotMatch(client, /const removeFromGroup = async/)
})

test('shows the native relative time format and hides it for blank conversations', () => {
  assert.match(client, /justNow: '刚刚'/)
  assert.match(client, /minutesAgo: count => `\$\{count\}分钟`/)
  assert.match(client, /hoursAgo: count => `\$\{count\}小时`/)
  assert.match(client, /daysAgo: count => `\$\{count\}天`/)
  assert.match(client, /monthsAgo: count => `\$\{count\}个月`/)
  assert.match(client, /yearsAgo: count => `\$\{count\}年`/)
  // The native bucket boundaries: <1min now, <1h minutes, <1d hours, <30d days, <365d months.
  assert.match(client, /const MIN = 60 \* 1000/)
  assert.match(client, /delta < 30 \* DAY/)
  assert.match(client, /delta < 365 \* DAY/)
  // Blank conversations (no message sent yet) render no timestamp.
  assert.match(client, /!session\.blank \? h\('span', \{ className: 'pw-sessionTime' \}/)
})

test('creates a group conversation like native New Chat: reuse the workspace blank, mint only when needed', () => {
  assert.match(client, /const reusableBlank = useMemo/)
  assert.match(client, /session\.blank/)
  assert.match(client, /!claimedSessionIds\.has\(session\.id\)/)
  assert.match(client, /reusableBlank !== undefined\s*\?\s*reusableBlank\.id/)
  // The component opens the session in both paths.
  assert.match(client, /props\.onOpenSession\(sessionId\)/)
  // The gateway mint is only the fallback (no reusable blank), and it no
  // longer opens inside the inject — the component owns navigation.
  assert.match(client, /const sessionId = await createHostSession\(workspaceId\)/)
  assert.doesNotMatch(client, /const sessionId = await createHostSession\(workspaceId\)[\s\S]{0,200}ctx\.sessions\.open\(sessionId\)/)
})

test('matches the native sidebar running indicator for in-flight conversations', () => {
  assert.match(client, /className: 'pw-chase'/)
  assert.match(client, /pw-chaseCell/)
  assert.match(client, /animationDelay/)
  assert.match(client, /@keyframes pw-chase/)
  assert.match(client, /session\.running/)
})

test('seeds an empty group summary from the first user message of an attached conversation', () => {
  assert.match(client, /SESSION_SUMMARY_ENDPOINT/)
  assert.match(client, /const seedMemoryFromSession = async/)
  assert.match(client, /current\.memory\.summary\.trim\(\)\s*\? current/)
  assert.match(host, /SESSION_SUMMARY_PATH/)
  assert.match(host, /firstUserMessageSummary\(agent\?\.session\)/)
})

test('derives an initial summary from the first user message only', () => {
  const session = {
    events: [
      { type: 'session/created', data: {} },
      { type: 'user/message', data: { content: [{ type: 'text', text: '  登录模块重构的需求背景。  ' }] } },
      { type: 'assistant/message', data: { content: [{ type: 'text', text: '好的。' }] } },
    ],
  }
  assert.equal(firstUserMessageSummary(session), '登录模块重构的需求背景。')
  assert.equal(firstUserMessageSummary({ events: [{ type: 'assistant/message', data: {} }] }), '')
  assert.equal(firstUserMessageSummary(null), '')
  assert.equal(firstUserMessageSummary({ events: 'not-an-array' }), '')
  assert.equal(firstUserMessageSummary({ events: [{ type: 'user/message', data: { content: [] } }] }), '')
  const longText = '开'.repeat(500)
  const complete = firstUserMessageSummary({ events: [{ type: 'user/message', data: { content: [{ type: 'text', text: longText }] } }] })
  // The seed keeps the whole opening message; no ellipsis truncation.
  assert.equal(complete, longText)
  assert.doesNotMatch(complete, /…$/)
})

test('auto-updates the group summary from every session: first progress request plus latest progress reply', () => {
  const events = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '登录模块重构的需求背景。' }] } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '好的，我先看看现状。' }] } } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '已完成登录改造并通过测试。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
    { type: 'turn/start', data: { turn: 2 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '现在项目进展如何？' }] } },
    { type: 'assistant/message', data: { turn: 2, step: 1, message: { content: [{ type: 'text', text: '当前已完成登录改造，正在做注册模块。' }] } } },
    { type: 'turn/end', data: { turn: 2, reason: { kind: 'completed' } } },
  ]
  const summary = deriveGroupSummary([events])
  assert.match(summary, /需求：登录模块重构的需求背景。/)
  // The status-inquiry turn (turn 2) must not become the progress line.
  assert.match(summary, /进展：已完成登录改造并通过测试。/)
  assert.doesNotMatch(summary, /正在做注册模块/)
  // A group with no progress turn has no summary.
  assert.equal(deriveGroupSummary([[]]), '')
  assert.equal(deriveGroupSummary([null, 'x']), '')
  // The composed summary is capped, never a raw unbounded log.
  const long = deriveGroupSummary([[
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '开'.repeat(2000) }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'bash', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '完成。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]])
  // Complete sentences are kept as-is; the summary is never cut with "…".
  assert.match(long, /^需求：开+/)
  assert.doesNotMatch(long, /…$/)
  assert.ok(long.length > 2000)
})

test('regenerates group memory after each turn and persists it without touching manual notes', () => {
  assert.match(host, /ctx\.on\('session\/event', async \(session, event\) =>/)
  assert.match(host, /event\?\.type !== 'turn\/end'/)
  assert.match(host, /if \(!turnAdvancesRequirement\(session\.events, event\.data\?\.turn\)\) return/)
  assert.match(host, /summaryModeOf\(config\)/)
  assert.match(host, /group\.memoryMode === 'manual' \|\| !group\.sessionIds\.includes\(session\.id\)\) continue/)
  assert.match(host, /resolveSummaryModel\(/)
  assert.match(host, /summarizeWithLlm\(ctx, config, group\.name, events, String\(session\.id\)\)/)
  assert.match(host, /supplementGroupSummary\(/)
  assert.match(host, /\{ \.\.\.group\.memory, summary: next \}/)
  assert.match(host, /writeState\(filePath, state\)/)
})

test('keeps a single 需求/进展 pair and updates it in place instead of appending per session', () => {
  const sessionA = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '登录模块重构的需求背景。' }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '已完成登录改造并通过测试。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const sessionB = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '补充接口文档。' }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '接口文档已补充。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  // The digest always has exactly ONE 需求 and ONE 进展.
  const first = deriveGroupSummary([sessionA])
  assert.match(first, /需求：登录模块重构的需求背景。/)
  assert.match(first, /进展：已完成登录改造并通过测试。/)
  assert.equal(first.match(/需求：/g)?.length, 1)
  assert.equal(first.match(/进展：/g)?.length, 1)
  // A later conversation refreshes the single 进展 in place; 需求 stays.
  const updated = supplementGroupSummary(first, [sessionA, sessionB], sessionB)
  assert.match(updated, /需求：登录模块重构的需求背景。/)
  assert.match(updated, /进展：接口文档已补充。/)
  assert.equal(updated.match(/需求：/g)?.length, 1)
  assert.equal(updated.match(/进展：/g)?.length, 1)
  // A newer progress turn for session A refreshes the pair again.
  const sessionAnew = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '登录模块重构的需求背景。' }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c2', name: 'bash', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '性能测试通过。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const refreshed = supplementGroupSummary(updated, [sessionA, sessionB], sessionAnew)
  assert.match(refreshed, /进展：性能测试通过。/)
  assert.doesNotMatch(refreshed, /进展：接口文档已补充。/)
  assert.equal(refreshed.match(/需求：/g)?.length, 1)
  assert.equal(refreshed.match(/进展：/g)?.length, 1)
  // No new progress means the digest is returned unchanged (dedupe).
  assert.equal(supplementGroupSummary(refreshed, [sessionA, sessionB], sessionAnew), refreshed)
  // An old multi-line digest collapses to the preserved requirement + new progress.
  const messy = '需求：旧需求\n进展：旧进展\n需求：另一个需求\n进展：另一个进展'
  const collapsed = supplementGroupSummary(messy, [sessionA], sessionA)
  assert.match(collapsed, /需求：旧需求/)
  assert.doesNotMatch(collapsed, /另一个需求/)
  assert.match(collapsed, /进展：已完成登录改造并通过测试。/)
  assert.equal(collapsed.match(/需求：/g)?.length, 1)
  assert.equal(collapsed.match(/进展：/g)?.length, 1)
  // Empty group has no summary.
  assert.equal(supplementGroupSummary('', [[]]), '')
  assert.equal(supplementGroupSummary('', [null, 'x']), '')
})

test('supports an LLM summary mode behind a config toggle, defaulting to rule-based', () => {
  assert.match(host, /export function apply\(ctx, config = \{\}\)/)
  assert.match(host, /summaryMode === 'llm' \? 'llm' : 'rule'/)
  assert.match(host, /llmSummaryPrompt\(/)
  assert.match(host, /falling back to rule mode/)
})

test('LLM summary: builds a bounded prompt and normalizes the model digest', async () => {
  const prompt = llmSummaryPrompt('登录重构', ['- 请求：改造登录。\n  回复：已完成。'], 240)
  assert.match(prompt, /需求：…/)
  assert.match(prompt, /进展：…/)
  assert.match(prompt, /不超过 240 字/)
  assert.match(prompt, /禁止用“…”截断/)
  assert.match(prompt, /登录重构/)
  // Missing llm service or model config -> undefined (caller falls back to rule).
  assert.equal(await summarizeWithLlm({}, {}, 'g', [[]]), undefined)
  assert.equal(await summarizeWithLlm({ get: () => undefined }, {}, 'g', [[]]), undefined)
  assert.equal(await summarizeWithLlm({ get: () => ({ stream: async function* () {} }) }, {}, 'g', [[]]), undefined)
  // A configured model streams chunks that assemble into the 需求/进展 digest.
  const llm = {
    stream: async function* () {
      yield { delta: { content: '需求：这是需求背景。' } }
      yield { delta: { content: '\n进展：改造已完成并通过测试。' } }
      yield { text: '\n多余说明' }
    },
  }
  const ctx = { get: (name) => name === 'llm' ? llm : undefined }
  const digest = await summarizeWithLlm(ctx, { summaryModel: 'deepseek-official/deepseek-chat' }, '登录重构', [
    [
      { type: 'turn/start', data: { turn: 1 } },
      { type: 'user/message', data: { content: [{ type: 'text', text: '改造登录模块。' }] } },
      { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
      { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '已完成改造并通过测试。' }] } } },
      { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
    ],
  ])
  assert.equal(digest, '需求：这是需求背景。\n进展：改造已完成并通过测试。')
})

test('LLM summary: resolves the active model from the harness config system when none is configured', async () => {
  const llm = { stream: async function* () { yield { delta: { content: '需求：改造登录。\n进展：已完成并通过测试。' } } } }
  const apiProxy = {
    sessions: {
      models: async () => ({ result: { value: { current: { provider: 'deepseek-official', model: 'deepseek-chat' } } } }),
    },
  }
  const ctx = { get: (name) => name === 'llm' ? llm : name === 'apiProxy' ? apiProxy : undefined }
  const digest = await summarizeWithLlm(ctx, {}, '登录重构', [
    [
      { type: 'turn/start', data: { turn: 1 } },
      { type: 'user/message', data: { content: [{ type: 'text', text: '改造登录模块。' }] } },
      { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
      { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '已完成改造并通过测试。' }] } } },
      { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
    ],
  ], 'session-1')
  assert.equal(digest, '需求：改造登录。\n进展：已完成并通过测试。')
})

test('adds a single auto/manual switch to the group memory pane', () => {
  assert.match(client, /memoryModeLabel: '自动更新摘要'/)
  assert.match(client, /role: 'switch'/)
  assert.match(client, /onMemoryModeChange\(memoryMode === 'auto' \? 'manual' : 'auto'\)/)
  assert.doesNotMatch(client, /memoryModeChoice/)
  assert.match(client, /group\.memoryMode === 'manual' \|\| group\.memory\.summary\.trim\(\)\) return/)
  assert.match(client, /memoryMode: group\.memoryMode === 'manual' \? 'manual' : 'auto'/)
})

test('carries the group summary only into a session first conversation', () => {
  assert.match(host, /'agent\/pre-step', async \(\{ agent, messages, turn, step \}, next\)/)
  assert.match(host, /turn !== 1 \|\| step !== 1/)
})

test('skips status inquiries, chit-chat, and unrelated Q&A when updating the summary', () => {
  // A status inquiry never counts as progress, even with tool use and a long reply.
  const inquiry = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '现在项目进展如何？' }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'bash', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '当前已完成登录改造，正在做注册模块的接口联调。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  assert.equal(turnAdvancesRequirement(inquiry, 1), false)
  // Chit-chat with no tools and a short reply is not progress.
  const chat = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '好的，谢谢。' }] } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '不客气。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  assert.equal(turnAdvancesRequirement(chat, 1), false)
  // Real work (tool use) advances the requirement regardless of reply length.
  const work = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '请实现注册模块。' }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '已完成。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  assert.equal(turnAdvancesRequirement(work, 1), true)
  // A substantive analysis without tools also advances the requirement.
  const analysis = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '分析一下登录改造的风险点。' }] } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '主要风险在于会话迁移会导致历史状态丢失，需要增加兼容层并补充回归用例，同时注意鉴权中间件的顺序调整，避免破坏现有接口的兼容性。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  assert.equal(turnAdvancesRequirement(analysis, 1), true)
})

test('condenses the progress note to a single key sentence', () => {
  const events = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '实现登录模块。' }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '好的，我先看看。\n已完成登录改造并通过测试。\n\n主要改动：\n- 新增 login.ts\n- 调整鉴权\n- 补充用例' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const summary = deriveGroupSummary([events])
  // The key sentence becomes the single-line 进展; the acknowledgment and the
  // detail list never leak in.
  assert.match(summary, /进展：已完成登录改造并通过测试。/)
  assert.doesNotMatch(summary, /主要改动/)
  assert.doesNotMatch(summary, /login\.ts/)
  assert.doesNotMatch(summary, /好的，我先看看/)
  const progressLine = summary.split('\n').find(line => line.startsWith('进展：'))
  assert.ok(progressLine !== undefined)
  assert.ok(!progressLine.includes('\n'))
  assert.doesNotMatch(summary, /…$/)
})

test('limits the summary at generation time using complete sentences only', () => {
  const longSentence = '这是一段非常长的需求背景说明文字，涉及大量细节和约束条件。'
  const previous = `需求：${longSentence.repeat(12)}\n进展：旧进展。`
  const progressTurn = [
    { type: 'turn/start', data: { turn: 1 } },
    { type: 'user/message', data: { content: [{ type: 'text', text: '继续实现。' }] } },
    { type: 'tool/call', data: { turn: 1, step: 1, callId: 'c1', name: 'apply_patch', arguments: '{}' } },
    { type: 'assistant/message', data: { turn: 1, step: 1, message: { content: [{ type: 'text', text: '新进展完成。' }] } } },
    { type: 'turn/end', data: { turn: 1, reason: { kind: 'completed' } } },
  ]
  const updated = supplementGroupSummary(previous, [], progressTurn)
  // The whole summary stays within the budget and is never cut with "…".
  assert.ok(updated.length <= 240)
  assert.doesNotMatch(updated, /…/)
  // The 进展 line is refreshed; the over-long requirement keeps only leading
  // complete sentences (trailing ones are dropped whole, never split).
  assert.match(updated, /进展：新进展完成。/)
  assert.match(updated, /需求：这是一段非常长的需求背景说明文字，涉及大量细节和约束条件。/)
  assert.ok(updated.indexOf(longSentence.repeat(12)) < 0)
})

test('keeps an auto-updated summary plus a manual notes pane and refreshes after a group conversation', () => {
  assert.match(client, /const LAYERS = \['summary', 'notes'\]/)
  assert.match(client, /notes: '备注'/)
  assert.match(client, /memoryHintNotes/)
  assert.doesNotMatch(client, /changes: '改动点'/)
  assert.doesNotMatch(client, /evidence: '证据'/)
  assert.doesNotMatch(client, /memoryHintDetail/)
  assert.match(client, /onChange: event => onChange\(layer, event.target.value\)/)
  // The pane re-pulls the host state once a group session finishes running.
  assert.match(client, /const runningSessionIds = useMemo/)
  assert.match(client, /loadRemoteData\(\)\.then\(remote =>/)
})

test('sizes the requirement and progress rows in a 4:6 ratio in the summary view', () => {
  assert.match(client, /pw-memoryRichSummary/)
  assert.match(client, /'data-label': current\.label/)
  assert.match(client, /flex:4 1 0/)
  assert.match(client, /flex:6 1 0/)
  // The ratio applies only to the summary view, never to the notes list.
  assert.match(client, /layer === 'summary' \? 'pw-memoryRich pw-memoryRichSummary' : 'pw-memoryRich'/)
})

test('formats the summary and notes for display with a view/edit toggle', () => {
  // Self-contained lightweight markup (no ui-primitives dependency).
  assert.match(client, /function inlineMarkup/)
  assert.match(client, /function renderRichLines/)
  assert.match(client, /function renderSummary/)
  // The summary renders its structured 需求/进展 lines as labeled rows.
  assert.match(client, /className: 'pw-memRow'/)
  assert.match(client, /className: 'pw-memLabel'/)
  // The notes render markdown-lite blocks.
  assert.match(client, /className: 'pw-memCode'/)
  assert.match(client, /pw-memHeading/)
  assert.match(client, /pw-memList/)
  // View mode by default; a toggle switches to the editable textarea.
  assert.match(client, /const \[editing, setEditing\] = useState\(false\)/)
  assert.match(client, /setEditing\(current => !current\)/)
  assert.match(client, /editLayer: '编辑'/)
  assert.match(client, /doneEditing: '完成'/)
  assert.match(client, /'pw-memoryRich'/)
  // The content box fills the column and scrolls; actions stay pinned below.
  assert.match(client, /\.pw-memoryRich\{display:grid;gap:6px;flex:1;min-height:0;overflow:auto/)
  assert.doesNotMatch(client, /max-height:320px/)
  assert.match(client, /\.pw-memoryActions\{display:flex;flex:none;gap:8px;margin-top:12px\}/)
  // Multi-line progress stays inside its 进展 row instead of escaping it.
  assert.match(client, /current\.lines\.push\(line\.trim\(\)\)/)
  // No leftover inline layout styles on the action buttons.
  assert.doesNotMatch(client, /marginTop: '12px'/)
})

test('edits the summary as separate requirement and progress parts in place (4:6)', () => {
  // The stored 需求/进展 digest splits into two independent editors.
  assert.match(client, /function splitSummary/)
  assert.match(client, /function joinSummary/)
  assert.match(client, /const summaryParts = splitSummary\(value\)/)
  assert.match(client, /className: 'pw-summaryEditors'/)
  assert.match(client, /className: 'pw-summaryEditor pw-summaryRequirement'/)
  assert.match(client, /className: 'pw-summaryEditor pw-summaryProgress'/)
  assert.match(client, /copy\.requirement/)
  assert.match(client, /copy\.progress/)
  assert.match(client, /copy\.requirementPlaceholder/)
  assert.match(client, /copy\.progressPlaceholder/)
  // Each part saves on input by rejoining the single 需求/进展 digest.
  assert.match(client, /onChange: event => onChange\(layer, joinSummary\(\{ \.\.\.summaryParts, requirement: event\.target\.value \}\)\)/)
  assert.match(client, /onChange: event => onChange\(layer, joinSummary\(\{ \.\.\.summaryParts, progress: event\.target\.value \}\)\)/)
  // The editors fill the pane and split the remaining height 4:6
  // (requirement 4 / progress 6), each textarea stretching inside its block.
  assert.match(client, /\.pw-memory\{flex:1;min-height:0;display:flex;flex-direction:column\}/)
  assert.match(client, /\.pw-memoryBody\{flex:1;min-height:0;display:flex;flex-direction:column\}/)
  assert.match(client, /\.pw-summaryRequirement\{flex:4\}/)
  assert.match(client, /\.pw-summaryProgress\{flex:6\}/)
  assert.match(client, /\.pw-summaryEditor \.pw-textarea\{flex:1;min-height:0;resize:none\}/)
  // Notes still edit as a single pane-filling textarea.
  assert.match(client, /className: 'pw-singleEditor'/)
  assert.match(client, /onChange: event => onChange\(layer, event\.target\.value\)/)
})
