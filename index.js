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
const MAX_REQUEST_BODY_BYTES = 1_000_000
const MEMORY_SOURCE = 'project-workbench'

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
      changes: asText(value.memory?.changes),
      evidence: asText(value.memory?.evidence),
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
 * The detailed change and evidence layers intentionally remain progressive disclosure.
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
  })

  ctx.on('agent/pre-step', async ({ agent, messages, step }, next) => {
    const decision = await next()
    if (decision.kind === 'reject' || step !== 1 || decision.messages.length === 0) return decision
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
