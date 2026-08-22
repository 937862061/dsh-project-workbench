import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { memoryMessageForSession, normalizeState } from '../index.js'

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const patch = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8')
const client = await readFile(new URL('../client.js', import.meta.url), 'utf8')

test('declares an installable browser bundle', () => {
  assert.equal(packageJson.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(packageJson.dsh.client.platform, 'web')
  assert.equal(packageJson.exports['./client'], './client.js')
  assert.equal(packageJson.exports['./package.json'], './package.json')
  assert.match(patch, /name: dsh-project-workbench/)
})

test('adds only the additive shell overlay surface', () => {
  assert.match(client, /ctx\.slots\.inject\('shell\.overlay'/)
  assert.doesNotMatch(client, /sidebar\.workspaces/)
  assert.doesNotMatch(client, /name: 'conversation'/)
})

test('persists group memory in the local host and keeps progressive layers in the browser', () => {
  assert.match(client, /localStorage/)
  assert.match(client, /project-workbench\/state/)
  assert.match(client, /复制当前层到剪贴板/)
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
  assert.match(client, /归档当前需求组及其对话/)
  assert.match(client, /props\.onArchiveSession\(sessionId\)/)
  assert.match(client, /ctx\.workspaces\.archiveSession\(sessionId\)/)
})
