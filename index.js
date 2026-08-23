/** Host half of the Project Workbench browser bundle. */

import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** Cordis plugin identity shown in Loader diagnostics. */
export const name = 'project-workbench'

/** This host also runs without a Web server; the browser route mounts when one is available. */
export const inject = []

const STATE_VERSION = 1
const STATE_PATH = '/project-workbench/state'
const CREATE_SESSION_PATH = '/project-workbench/create-session'
const SESSION_SUMMARY_PATH = '/project-workbench/session-summary'
const MAX_REQUEST_BODY_BYTES = 1_000_000
const MEMORY_SOURCE = 'project-workbench'
/** Longest auto-seeded summary; longer opening requests are truncated with an ellipsis. */
const SUMMARY_MAX_CHARS = 240
/** Hard cap for the composed, auto-maintained group summary. */
const GROUP_SUMMARY_MAX_CHARS = 600
/** Per-session excerpt cap inside the composed group summary. */
const GROUP_SUMMARY_EXCERPT_CHARS = 120
/** A reply at least this long counts as a substantive progress note. */
const PROGRESS_REPLY_MIN_CHARS = 60
/**
 * Request phrases that ask about the project instead of doing work: status
 * inquiries, summaries, and overviews never refresh the summary. Best-effort
 * heuristic; users can still edit the summary manually.
 */
const STATUS_INQUIRY = /(进展|进度|情况如何|什么情况|怎么样|如何了|状态如何|当前状态|目前状态|总结一下|汇总一下|回顾一下|做了什么|完成了什么|还有哪些|做完了吗|完成了吗|到哪一步|进行到哪|讲讲|介绍一下|介绍下|what have you done|where are we|how is it going|any progress|current status|summarize)/i

/**
 * Create an empty durable workbench state.
 * @returns the initial persisted state.
 */
export function blankState() {
  return { version: STATE_VERSION, projects: {} }
}

function asText(value, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function asTimestamp(value) {
  return Number.isFinite(value) ? value : null
}

function normalizeGroup(value) {
  if (value === null || typeof value !== 'object' || typeof value.id !== 'string' || !value.id.trim()) return undefined
  return {
    id: value.id,
    name: asText(value.name, '未命名需求组').trim() || '未命名需求组',
    status: ['active', 'verify', 'complete'].includes(value.status) ? value.status : 'active',
    archivedAt: asTimestamp(value.archivedAt),
    sessionIds: Array.isArray(value.sessionIds) ? [...new Set(value.sessionIds.filter(id => typeof id === 'string' && id.trim()))] : [],
    memory: {
      summary: asText(value.memory?.summary),
      notes: asText(value.memory?.notes),
    },
  }
}

/**
 * Retain only valid, locally supported workbench fields from browser JSON.
 * @param value - untrusted JSON parsed from the local browser request or disk.
 * @returns normalized state suitable for persistence and context lookup.
 */
export function normalizeState(value) {
  if (value === null || typeof value !== 'object' || value.version !== STATE_VERSION
    || value.projects === null || typeof value.projects !== 'object') return blankState()
  const projects = {}
  for (const [workspaceId, project] of Object.entries(value.projects)) {
    if (project === null || typeof project !== 'object' || !Array.isArray(project.groups)) continue
    const groups = project.groups.map(normalizeGroup).filter(Boolean)
    projects[workspaceId] = { groups }
  }
  return { version: STATE_VERSION, projects }
}

function stateFilePath(profileDir) {
  const stateRoot = profileDir ?? (process.env.DSH_HOME?.trim() || join(homedir(), '.dsh'))
  return join(stateRoot, 'project-workbench', 'state.json')
}

/**
 * Load the local workbench state, treating an absent or invalid file as empty.
 * @param filePath - absolute local JSON storage path.
 * @returns normalized persisted state.
 */
export function readState(filePath) {
  try { return normalizeState(JSON.parse(readFileSync(filePath, 'utf8'))) } catch { return blankState() }
}

/**
 * Atomically replace the local workbench state file.
 * @param filePath - absolute local JSON storage path.
 * @param state - normalized state to persist.
 */
export function writeState(filePath, state) {
  mkdirSync(dirname(filePath), { recursive: true })
  const temporaryPath = `${filePath}.${process.pid}.tmp`
  writeFileSync(temporaryPath, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
  renameSync(temporaryPath, filePath)
}

function memoryRevision(group) {
  return createHash('sha256').update(JSON.stringify(group.memory)).digest('hex').slice(0, 16)
}

function memoryMarker(group) {
  return `[project-workbench-memory group=${group.id} revision=${memoryRevision(group)}]`
}

function messageText(message) {
  return message?.content?.filter(block => block?.type === 'text').map(block => block.text).join('\n') ?? ''
}

/**
 * Derive an initial group-memory summary from a session's first user message.
 * Seeding memory with the opening request gives a freshly attached group real
 * content without inventing anything; the user can refine it afterwards.
 * @param session - a live host Session (or anything exposing `.events`).
 * @param maxChars - hard cap; longer texts are truncated with an ellipsis.
 * @returns the trimmed first-user-message text, or '' when there is none.
 */
export function firstUserMessageSummary(session, maxChars = SUMMARY_MAX_CHARS) {
  if (session === null || typeof session !== 'object' || !Array.isArray(session.events)) return ''
  const first = session.events.find(event => event?.type === 'user/message')
  if (first === undefined) return ''
  const text = messageText(first.data).trim()
  if (!text) return ''
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}…`
}

/**
 * Fold a session's events into turns. A turn opens at `turn/start` and runs
 * until the next one; the first non-plugin user message is the request, tool
 * calls flag real actions, and the last assistant text is the final reply.
 * @param events - session events.
 * @returns per-turn summaries in order.
 */
function collectTurns(events) {
  const turns = []
  let current = undefined
  for (const event of events) {
    if (event?.type === 'turn/start') {
      current = { turn: event.data?.turn, request: '', hasTools: false, finalReply: '' }
      turns.push(current)
      continue
    }
    if (current === undefined) continue
    if (event.type === 'user/message' && event.data?.source?.kind !== 'plugin') {
      const text = messageText(event.data).trim()
      if (!current.request && text) current.request = text
    } else if (event.type === 'tool/call') {
      current.hasTools = true
    } else if (event.type === 'assistant/message') {
      const text = messageText(event.data?.message).trim()
      if (text) current.finalReply = text
    }
  }
  return turns
}

function truncateText(text, maxChars) {
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}…`
}

/**
 * Whether a turn counts as progress: the request is not a project status
 * inquiry, and the turn either used a tool or produced a substantive reply.
 * Status inquiries, chit-chat, and unrelated Q&A return false so they never
 * refresh the group summary.
 * @param turn - one fold from {@link collectTurns}.
 * @returns whether the turn advanced the requirement.
 */
function turnCountsAsProgress(turn) {
  if (STATUS_INQUIRY.test(turn.request)) return false
  return turn.hasTools || turn.finalReply.length >= PROGRESS_REPLY_MIN_CHARS
}

/**
 * Whether a finished turn advanced the requirement and should refresh the
 * group summary.
 * @param events - session events.
 * @param turnNumber - the finished turn to classify.
 * @returns whether the turn counts as progress.
 */
export function turnAdvancesRequirement(events, turnNumber) {
  const turn = collectTurns(events).find(item => item.turn === turnNumber)
  return turn !== undefined && turnCountsAsProgress(turn)
}

/**
 * Request text of a session's FIRST progress turn, capped.
 * @param events - session events.
 * @param maxChars - hard cap; longer texts are truncated with an ellipsis.
 * @returns the opening request, or '' when the session never worked on the requirement.
 */
function firstProgressRequest(events, maxChars = GROUP_SUMMARY_EXCERPT_CHARS) {
  const turn = collectTurns(events).find(turnCountsAsProgress)
  return turn === undefined ? '' : truncateText(turn.request, maxChars)
}

/**
 * Final reply of a session's LAST progress turn, capped. Status answers and
 * chit-chat after the last real work never replace the recorded progress.
 * @param events - session events.
 * @param maxChars - hard cap; longer texts are truncated with an ellipsis.
 * @returns the latest progress reply, or '' when the session has no progress turn.
 */
function lastProgressReply(events, maxChars = GROUP_SUMMARY_EXCERPT_CHARS) {
  const progressTurns = collectTurns(events).filter(turnCountsAsProgress)
  const last = progressTurns[progressTurns.length - 1]
  return last === undefined ? '' : truncateText(last.finalReply, maxChars)
}

/**
 * Update an existing group summary ON THE BASIS of its current content. The
 * digest stays a compact structured summary the model can read efficiently:
 * one `需求：` line per session (its first progress request) with the
 * session's `进展：` line refreshed in place to the latest progress reply.
 * Status inquiries and chit-chat never appear. New sessions append their
 * block; the original lines are preserved and refined — never rebuilt from
 * scratch, never simply overwritten.
 * @param previous - the current summary text ('' for a brand-new group).
 * @param sessionEventLists - the events array of each group session.
 * @param maxChars - hard cap; the oldest 进展 lines are dropped first to stay within it.
 * @returns the updated structured summary.
 */
export function supplementGroupSummary(previous, sessionEventLists, maxChars = GROUP_SUMMARY_MAX_CHARS) {
  const lines = typeof previous === 'string' && previous.trim() ? previous.trim().split('\n') : []
  for (const events of sessionEventLists) {
    if (!Array.isArray(events)) continue
    const requirement = firstProgressRequest(events)
    if (!requirement) continue
    const reqLine = `需求：${requirement}`
    const progress = lastProgressReply(events) || '（尚无回复）'
    const progLine = `进展：${progress}`
    const reqIndex = lines.findIndex(line => line === reqLine)
    if (reqIndex >= 0) {
      // The session is already in the digest: refresh its 进展 line in place
      // (the first 进展 line inside its block), so the digest evolves instead
      // of growing unbounded or being overwritten.
      const blockEnd = lines.findIndex((line, index) => index > reqIndex && line.startsWith('需求：'))
      const block = blockEnd < 0 ? lines.slice(reqIndex + 1) : lines.slice(reqIndex + 1, blockEnd)
      const progOffset = block.findIndex(line => line.startsWith('进展：'))
      if (progOffset >= 0) lines[reqIndex + 1 + progOffset] = progLine
      else lines.splice(reqIndex + 1, 0, progLine)
    } else {
      // A session that just joined the group: append its 需求/进展 block.
      lines.push(reqLine, progLine)
    }
  }
  // Stay within the cap: drop the oldest 进展 lines first, keeping every
  // 需求 line and the newest progress.
  let text = lines.join('\n')
  while (text.length > maxChars) {
    const drop = lines.findIndex(line => line.startsWith('进展：'))
    if (drop < 0) break
    lines.splice(drop, 1)
    text = lines.join('\n')
  }
  if (!text) return ''
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}…`
}

/**
 * Initial composition for a brand-new group: same as supplementing from an
 * empty base (per-session opening request plus latest reply).
 * @param sessionEventLists - the events array of each group session.
 * @param maxChars - hard cap for the composed text.
 * @returns the composed summary, or '' when no session has an opening request.
 */
export function deriveGroupSummary(sessionEventLists, maxChars = GROUP_SUMMARY_MAX_CHARS) {
  return supplementGroupSummary('', sessionEventLists, maxChars)
}

function createContextMessage(text) {
  return Object.freeze({
    id: randomUUID(),
    role: 'user',
    content: Object.freeze([Object.freeze({ type: 'text', text })]),
    source: Object.freeze({ kind: 'plugin', plugin: MEMORY_SOURCE }),
  })
}

/**
 * Return the automatic, summary-level context for one active group session.
 * The single auto-maintained summary enters a session's first request once per revision.
 * @param state - current normalized workbench state.
 * @param sessionId - native session identifier.
 * @param existingMessages - messages already visible in this session or entering this step.
 * @returns a durable model-visible context message when a new summary must enter.
 */
export function memoryMessageForSession(state, sessionId, existingMessages = []) {
  for (const project of Object.values(state.projects)) {
    for (const group of project.groups) {
      if (group.archivedAt !== null || !group.sessionIds.includes(sessionId)) continue
      const summary = group.memory.summary.trim()
      if (!summary) continue
      const marker = memoryMarker(group)
      if (existingMessages.some(message => message?.source?.kind === 'plugin'
        && message.source.plugin === MEMORY_SOURCE && messageText(message).includes(marker))) return undefined
      return createContextMessage(`${marker}\n项目工作台自动带入的需求组摘要。将它作为本轮任务的背景与约束；若与用户本轮明确要求冲突，以用户本轮要求为准。\n\n需求组：${group.name}\n\n${summary}`)
    }
  }
  return undefined
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(value))
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0
    const chunks = []
    req.on('data', chunk => {
      bytes += chunk.length
      if (bytes > MAX_REQUEST_BODY_BYTES) {
        reject(new Error('request body is too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.once('error', reject)
    req.once('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))) } catch { reject(new Error('request body is not JSON')) }
    })
  })
}

/**
 * Register local browser persistence and add group-summary context before a model request.
 * @param ctx - Cordis context with the Web server service.
 */
export function apply(ctx) {
  const desktopProfiles = ctx.get('desktopProfiles')
  const filePath = stateFilePath(desktopProfiles?.current.dir)
  let state = readState(filePath)
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: STATE_PATH,
      handler: async (req, res) => {
        if (req.method === 'GET') {
          sendJson(res, 200, state)
          return
        }
        if (req.method !== 'PUT') {
          res.writeHead(405, { allow: 'GET, PUT' })
          res.end()
          return
        }
        try {
          const nextState = normalizeState(await readJson(req))
          writeState(filePath, nextState)
          state = nextState
          sendJson(res, 200, state)
        } catch (error) {
          sendJson(res, 400, { error: error instanceof Error ? error.message : 'invalid request' })
        }
      },
    }), 'project-workbench: local state route')

    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: CREATE_SESSION_PATH,
      handler: async (req, res) => {
        if (req.method !== 'POST') {
          res.writeHead(405, { allow: 'POST' })
          res.end()
          return
        }
        let workspaceId = ''
        try {
          const body = await readJson(req)
          workspaceId = typeof body?.workspaceId === 'string' ? body.workspaceId : ''
        } catch {
          sendJson(res, 400, { error: 'request body is not JSON' })
          return
        }
        if (!workspaceId) {
          sendJson(res, 400, { error: 'workspaceId is required' })
          return
        }
        const apiProxy = ctx.get('apiProxy')
        if (apiProxy === undefined) {
          sendJson(res, 501, { error: 'session creation is unavailable in this profile' })
          return
        }
        try {
          // The gateway's session.create always mints a fresh session (never
          // reuses a blank one); the browser learns it through the normal
          // session/created frame the gateway publishes.
          const response = await apiProxy.sessions.create({
            rpcId: randomUUID(),
            payload: { workspaceId },
          })
          if (!response.result.ok) {
            sendJson(res, 400, {
              error: response.result.error.message,
              code: response.result.error.code,
            })
            return
          }
          sendJson(res, 200, { sessionId: response.result.value.sessionId })
        } catch (error) {
          sendJson(res, 500, { error: error instanceof Error ? error.message : 'failed to create session' })
        }
      },
    }), 'project-workbench: create-session route')

    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: SESSION_SUMMARY_PATH,
      handler: async (req, res) => {
        if (req.method !== 'GET') {
          res.writeHead(405, { allow: 'GET' })
          res.end()
          return
        }
        const sessionId = new URL(req.url ?? '/', 'http://localhost').searchParams.get('sessionId') ?? ''
        if (!sessionId) {
          sendJson(res, 400, { error: 'sessionId is required' })
          return
        }
        const agents = ctx.get('agents')
        const agent = agents === undefined ? undefined : agents.get(sessionId)
        sendJson(res, 200, { summary: firstUserMessageSummary(agent?.session) })
      },
    }), 'project-workbench: session-summary route')
  })

  // Auto-maintained group memory: after a turn that actually worked on the
  // requirement, refresh the group summary ON TOP of its current content —
  // each session's 进展 line is updated in place and newly joined sessions
  // append their block, so the digest evolves instead of being rebuilt from
  // scratch. Status inquiries, chit-chat, and unrelated Q&A never refresh it.
  // It is persisted, and new group sessions start from the freshest
  // background. Best-effort: a failure must never break the session loop.
  ctx.on('session/event', (session, event) => {
    try {
      if (event?.type !== 'turn/end') return
      // Status inquiries, chit-chat, and unrelated Q&A do not change the
      // summary; only turns that actually worked on the requirement do.
      if (!turnAdvancesRequirement(session.events, event.data?.turn)) return
      const agents = ctx.get('agents')
      const eventsOf = (sessionId) => {
        const agent = agents === undefined ? undefined : agents.get(sessionId)
        return agent?.session !== undefined && Array.isArray(agent.session.events)
          ? agent.session.events
          : undefined
      }
      let changed = false
      for (const project of Object.values(state.projects)) {
        for (const group of project.groups) {
          if (group.archivedAt !== null || !group.sessionIds.includes(session.id)) continue
          const next = supplementGroupSummary(
            group.memory.summary,
            group.sessionIds.map(id => eventsOf(id)).filter(Boolean),
          )
          if (next === group.memory.summary) continue
          group.memory = { ...group.memory, summary: next }
          changed = true
        }
      }
      if (changed) writeState(filePath, state)
    } catch (error) {
      ctx.logger.warn(`project-workbench: group memory update failed: ${String(error)}`)
    }
  })

  // Carry the group summary only into a session's FIRST conversation so the
  // session knows the background; later turns rely on the conversation itself.
  ctx.on('agent/pre-step', async ({ agent, messages, turn, step }, next) => {
    const decision = await next()
    if (decision.kind === 'reject' || turn !== 1 || step !== 1 || decision.messages.length === 0) return decision
    const context = memoryMessageForSession(
      state,
      String(agent.session.header.id),
      [...agent.session.events.filter(event => event.type === 'user/message').map(event => event.data), ...decision.messages],
    )
    if (context === undefined) return decision
    const lastClaimedIndex = decision.messages.findLastIndex(message => messages.includes(message))
    return { kind: 'enter', messages: decision.messages.toSpliced(lastClaimedIndex + 1, 0, context) }
  })
}
