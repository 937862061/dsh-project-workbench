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
/** A reply at least this long counts as a substantive progress note. */
const PROGRESS_REPLY_MIN_CHARS = 60
/** A sentence at least this long counts as a real progress note. */
const PROGRESS_SENTENCE_MIN_CHARS = 10
/** Acknowledgment openers that never carry progress. */
const ACK_OPENER = /^(好的|好，|明白了|收到|嗯，|让我先|我先)/
/** Total character budget for the generated group summary (需求 + 进展). */
const SUMMARY_MAX_CHARS = 240
/** Per-line sentence budget used while composing each 需求/进展 line. */
const SUMMARY_LINE_MAX_CHARS = 140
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
    memoryMode: value.memoryMode === 'manual' ? 'manual' : 'auto',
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
 * content without inventing anything; the user can refine it afterwards. The
 * text is kept complete — never cut with an ellipsis.
 * @param session - a live host Session (or anything exposing `.events`).
 * @returns the trimmed first-user-message text, or '' when there is none.
 */
export function firstUserMessageSummary(session) {
  if (session === null || typeof session !== 'object' || !Array.isArray(session.events)) return ''
  const first = session.events.find(event => event?.type === 'user/message')
  if (first === undefined) return ''
  return messageText(first.data).trim()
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

/**
 * Reduce a note to its key sentence: collapse whitespace to one line, skip
 * short acknowledgments, and keep a substantive sentence that fits the line
 * budget — or, when no sentence fits, the first substantive one, complete.
 * The summary stays compact, lists no details, and is never cut with an
 * ellipsis. Never invents content.
 * @param text - the raw note text.
 * @param maxChars - per-line character budget.
 * @returns the complete single-line key sentence, or '' when empty.
 */
function condenseText(text, maxChars = SUMMARY_LINE_MAX_CHARS) {
  const singleLine = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (!singleLine) return ''
  const sentences = singleLine.split(/(?<=[。！？!?])/).map(part => part.trim()).filter(Boolean)
  const substantive = sentences.filter(part => part.length >= PROGRESS_SENTENCE_MIN_CHARS && !ACK_OPENER.test(part))
  return substantive.find(part => part.length <= maxChars)
    ?? substantive[0]
    ?? sentences[0]
    ?? ''
}

/**
 * Fit the composed summary into the total budget by dropping whole trailing
 * sentences from the longest line — never cutting mid-sentence and never
 * appending an ellipsis. A single sentence longer than the budget stays
 * complete, so the budget is a soft cap over complete sentences.
 * @param text - the composed summary.
 * @param maxChars - total character budget.
 * @returns the trimmed summary.
 */
function trimToBudget(text, maxChars) {
  let current = text
  let guard = 0
  while (current.length > maxChars && guard++ < 8) {
    const lines = current.split('\n')
    const longestIndex = lines.reduce((best, line, index) => line.length > lines[best].length ? index : best, 0)
    const sentences = lines[longestIndex].match(/[^。！？!?]+[。！？!?]|[^。！？!?]+$/g) ?? []
    if (sentences.length <= 1) break
    lines[longestIndex] = sentences.slice(0, -1).join('')
    current = lines.join('\n')
  }
  return current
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
 * Request text of a session's FIRST progress turn, condensed to its key
 * sentence so the summary stays one line per label.
 * @param events - session events.
 * @returns the complete opening request, or '' when the session never worked on the requirement.
 */
function firstProgressRequest(events) {
  const turn = collectTurns(events).find(turnCountsAsProgress)
  return turn === undefined ? '' : condenseText(turn.request)
}

/**
 * Final reply of a session's LAST progress turn, condensed to its key
 * sentence. Status answers and chit-chat after the last real work never
 * replace the recorded progress, and detail lists are not carried in.
 * @param events - session events.
 * @returns the complete latest progress reply, or '' when the session has no progress turn.
 */
function lastProgressReply(events) {
  const progressTurns = collectTurns(events).filter(turnCountsAsProgress)
  const last = progressTurns[progressTurns.length - 1]
  return last === undefined ? '' : condenseText(last.finalReply)
}

/**
 * Collapse the group digest to a SINGLE 需求/进展 pair and update it in place.
 * 需求 stays the group's original requirement (preserved once set; otherwise
 * taken from the first session's first progress request). 进展 is refreshed
 * only from the conversation that just ended — when its finished turn really
 * advanced the requirement — and otherwise keeps the current value. The final
 * summary always carries exactly one 需求 and one 进展 line, so the model reads
 * it in one glance; it is refined in place, never appended per session.
 * @param previous - the current summary text ('' for a brand-new group).
 * @param sessionEventLists - the events array of each group session (requirement fallback).
 * @param turnSessionEvents - the events of the conversation that just ended (progress source).
 * @returns the updated single-pair summary with complete sentences, or '' when there is nothing to summarize.
 */
export function supplementGroupSummary(previous, sessionEventLists, turnSessionEvents = undefined) {
  const base = typeof previous === 'string' && previous.trim() ? previous.trim() : ''
  let requirement = /^需求：\s*(.*)$/m.exec(base)?.[1]?.trim() ?? ''
  if (!requirement) {
    for (const events of sessionEventLists) {
      if (!Array.isArray(events)) continue
      const opening = firstProgressRequest(events)
      if (opening) { requirement = opening; break }
    }
  }
  let progress = /^进展：\s*(.*)$/m.exec(base)?.[1]?.trim() ?? ''
  if (Array.isArray(turnSessionEvents)) {
    const fresh = lastProgressReply(turnSessionEvents)
    if (fresh) progress = fresh
  } else if (!progress) {
    // No explicit turn source (initial composition): take the last progress
    // reply found across the group sessions.
    for (const events of sessionEventLists) {
      if (!Array.isArray(events)) continue
      const fresh = lastProgressReply(events)
      if (fresh) progress = fresh
    }
  }
  if (!requirement && !progress) return ''
  const lines = []
  if (requirement) lines.push(`需求：${requirement}`)
  lines.push(`进展：${progress || '（尚无回复）'}`)
  return trimToBudget(lines.join('\n'), SUMMARY_MAX_CHARS)
}

/**
 * Initial composition for a brand-new group: same as supplementing from an
 * empty base (first session's opening request plus latest progress reply).
 * @param sessionEventLists - the events array of each group session.
 * @returns the composed single-pair summary, or '' when no session worked on the requirement.
 */
export function deriveGroupSummary(sessionEventLists) {
  return supplementGroupSummary('', sessionEventLists, undefined)
}

/**
 * Resolve the summary generation mode from plugin config. Defaults to the
 * deterministic rule-based mode; only the explicit `"llm"` value opts in.
 * @param config - plugin config.
 * @returns `'llm'` or `'rule'`.
 */
function summaryModeOf(config) {
  return config?.summaryMode === 'llm' ? 'llm' : 'rule'
}

/**
 * Build the one-shot prompt for LLM summary mode. The model returns the same
 * 需求/进展 digest the rule mode maintains: two complete lines within the
 * budget, key progress only, never truncated with an ellipsis.
 * @param groupName - the requirement group name.
 * @param excerpts - per-session material lines (requests + replies).
 * @param maxChars - total character budget for the digest.
 * @returns the prompt text.
 */
export function llmSummaryPrompt(groupName, excerpts, maxChars = SUMMARY_MAX_CHARS) {
  return [
    `你是“项目工作台”的组摘要助手。请根据下面需求组“${groupName}”各会话的对话材料，归纳一份组摘要。`,
    '输出要求：',
    `- 只输出两行：第一行 \`需求：…\`，第二行 \`进展：…\`，不要输出其他内容。`,
    `- “需求”用一句完整的话概括该组要解决的核心问题；“进展”只写最近一次关键进展，不要罗列细节。`,
    `- 整份摘要（含“需求：”“进展：”前缀）不超过 ${maxChars} 字；每一句都必须完整，禁止用“…”截断。`,
    '=== 会话材料 ===',
    ...excerpts,
  ].join('\n')
}

/**
 * Per-session material for the LLM summary: each progress turn's request and
 * final reply, newest first, capped so the one-shot prompt stays bounded.
 * @param events - session events.
 * @param maxTurns - how many progress turns to include.
 * @returns material lines, or [] when the session has no progress turns.
 */
function sessionExcerpts(events, maxTurns = 5) {
  return collectTurns(events)
    .filter(turnCountsAsProgress)
    .slice(-maxTurns)
    .map(turn => `- 请求：${turn.request}\n  回复：${turn.finalReply}`)
}

/**
 * Extract the text delta of one model stream chunk, tolerating the common
 * chunk shapes so the bundle needs no dsh-llm import.
 * @param chunk - one streamed chunk.
 * @returns the text delta, or '' when the chunk carries none.
 */
function chunkText(chunk) {
  const delta = chunk?.delta
  if (typeof delta?.content === 'string') return delta.content
  if (typeof chunk?.text === 'string') return chunk.text
  if (Array.isArray(chunk?.content)) {
    return chunk.content.map(block => block?.type === 'text' ? block.text : '').join('')
  }
  return ''
}

/**
 * Keep only the 需求/进展 lines the model returned and fit them into the
 * budget with complete sentences — never mid-sentence cuts or an ellipsis.
 * @param text - the raw model output.
 * @param maxChars - total character budget.
 * @returns the normalized digest, or '' when no line matched.
 */
function normalizeLlmSummary(text, maxChars) {
  const lines = String(text ?? '').split('\n')
    .map(line => line.trim())
    .filter(line => /^(需求|进展)：/.test(line))
    .slice(0, 2)
  if (lines.length === 0) return ''
  return trimToBudget(lines.join('\n'), maxChars)
}

/**
 * Resolve the model for LLM summary mode: an explicit `config.summaryModel`
 * ("provider/model") wins; otherwise the session's own active model is read
 * from the harness configuration system (apiProxy session models), so the
 * summary uses the same conversation model. Returns undefined when neither is
 * available.
 * @param ctx - Cordis context with the apiProxy service.
 * @param config - plugin config.
 * @param sessionId - the session that just finished its turn.
 * @returns "provider/model", or undefined.
 */
async function resolveSummaryModel(ctx, config, sessionId) {
  const configured = config?.summaryModel
  if (typeof configured === 'string' && configured.includes('/')) return configured
  const apiProxy = ctx?.get?.('apiProxy')
  const models = apiProxy?.sessions?.models
  if (typeof models !== 'function' || typeof sessionId !== 'string') return undefined
  try {
    const response = await models({ rpcId: randomUUID(), payload: { sessionId } })
    const current = response?.result?.value?.current
    if (typeof current?.provider === 'string' && typeof current?.model === 'string') {
      return `${current.provider}/${current.model}`
    }
  } catch {
    // Model resolution is best-effort; the caller falls back to the rule digest.
  }
  return undefined
}

/**
 * LLM summary mode: ask the configured model to condense the group sessions
 * into the 需求/进展 digest. The model is the configured `summaryModel` or,
 * when absent, the session's own active model from the harness config system.
 * Returns undefined when the llm service or a model is unavailable, or when
 * the model returns nothing usable, so the caller falls back to the rule
 * digest.
 * @param ctx - Cordis context with the llm service.
 * @param config - plugin config (`summaryModel` = "provider/model").
 * @param groupName - the requirement group name.
 * @param sessionEventLists - the events array of each group session.
 * @param sessionId - the session that just finished its turn.
 * @returns the model-generated digest, or undefined on any failure.
 */
export async function summarizeWithLlm(ctx, config, groupName, sessionEventLists, sessionId) {
  const llm = ctx?.get?.('llm')
  if (llm === undefined || typeof llm.stream !== 'function') return undefined
  const model = await resolveSummaryModel(ctx, config, sessionId)
  if (typeof model !== 'string') return undefined
  const slash = model.indexOf('/')
  if (slash <= 0 || slash === model.length - 1) return undefined
  const excerpts = []
  for (const events of sessionEventLists) {
    if (Array.isArray(events)) excerpts.push(...sessionExcerpts(events))
  }
  if (excerpts.length === 0) return undefined
  const messages = [{ role: 'user', content: [{ type: 'text', text: llmSummaryPrompt(groupName, excerpts, SUMMARY_MAX_CHARS) }] }]
  let text = ''
  for await (const chunk of llm.stream({
    provider: model.slice(0, slash),
    model: model.slice(slash + 1),
    messages,
    temperature: 0,
    maxTokens: 512,
  })) {
    text += chunkText(chunk)
  }
  return normalizeLlmSummary(text, SUMMARY_MAX_CHARS)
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
export function apply(ctx, config = {}) {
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
        sendJson(res, 200, { summary: condenseText(firstUserMessageSummary(agent?.session)) })
      },
    }), 'project-workbench: session-summary route')
  })

  // Auto-maintained group memory: after a turn that actually worked on the
  // requirement, refresh the group's single 需求/进展 digest — the 需求 line is
  // preserved, the 进展 line is replaced by this conversation's latest progress
  // reply. The summary always keeps exactly one 需求 and one 进展, never a
  // growing per-session log. Status inquiries, chit-chat, and unrelated Q&A
  // never refresh it. It is persisted, and new group sessions start from the
  // freshest background. In `llm` mode the digest is generated by the
  // configured model and falls back to the rule digest on any failure.
  // Best-effort: a failure must never break the loop.
  ctx.on('session/event', async (session, event) => {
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
      const mode = summaryModeOf(config)
      let changed = false
      for (const project of Object.values(state.projects)) {
        for (const group of project.groups) {
          if (group.archivedAt !== null || group.memoryMode === 'manual' || !group.sessionIds.includes(session.id)) continue
          const events = group.sessionIds.map(id => eventsOf(id)).filter(Boolean)
          let next
          if (mode === 'llm') {
            // LLM mode is best-effort: any failure falls back to the rule digest.
            try {
              next = await summarizeWithLlm(ctx, config, group.name, events, String(session.id))
            } catch (error) {
              ctx.logger.warn(`project-workbench: llm summary failed, falling back to rule mode: ${String(error)}`)
            }
          }
          if (next === undefined || !next) {
            next = supplementGroupSummary(group.memory.summary, events, session.events)
          }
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
