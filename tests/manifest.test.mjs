import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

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

test('keeps group memory deliberately user-controlled', () => {
  assert.match(client, /localStorage/)
  assert.match(client, /复制当前层到剪贴板/)
  assert.doesNotMatch(client, /agent\.inject/)
})

test('archives a requirement group only after its native conversations archive', () => {
  assert.match(client, /archivedAt/)
  assert.match(client, /归档当前需求组及其对话/)
  assert.match(client, /props\.onArchiveSession\(sessionId\)/)
  assert.match(client, /ctx\.workspaces\.archiveSession\(sessionId\)/)
})
