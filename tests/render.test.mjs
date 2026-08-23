// Regression: the overlay panel must mount (not crash on render) and the
// sidebar footer launcher must toggle it. Guards the TDZ ordering bug
// ("Cannot access 'claimedSessionIds' before initialization") that made the
// workbench unopenable. Skips when the monorepo react/jsdom aren't resolvable.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import test from 'node:test'

const require = createRequire(import.meta.url)

function resolveStore(pkg, variants) {
  for (const v of variants) {
    try {
      return require.resolve(v)
    } catch {
      // try next candidate
    }
  }
  return undefined
}

const reactPath = resolveStore('react', [
  'D:/Code/github/deepseek-harness-master/node_modules/.pnpm/react@18.3.1/node_modules/react/index.js',
])
const clientPath = resolveStore('react-dom/client', [
  'D:/Code/github/deepseek-harness-master/node_modules/.pnpm/react-dom@18.3.1_react@18.3.1/node_modules/react-dom/client.js',
])
let jsdomPath
try {
  jsdomPath = require.resolve('jsdom')
} catch {
  jsdomPath = undefined
}

test('renders the overlay panel and toggles it from the footer launcher', async (t) => {
  if (reactPath === undefined || clientPath === undefined || jsdomPath === undefined) {
    t.skip('react/jsdom unavailable outside the monorepo dev environment')
    return
  }
  const { JSDOM } = require(jsdomPath)
  const react = require(reactPath)
  const { createRoot } = require(clientPath)

  const dom = new JSDOM('<!doctype html><html lang="zh"><body><div id="root"></div></body></html>', { url: 'http://localhost/' })
  const prevWindow = globalThis.window
  const prevDocument = globalThis.document
  const prevNavigator = globalThis.navigator
  const prevHTMLElement = globalThis.HTMLElement
  const prevMutationObserver = globalThis.MutationObserver
  const prevResizeObserver = globalThis.ResizeObserver
  const prevRaf = globalThis.requestAnimationFrame
  const prevLocalStorage = globalThis.localStorage
  const prevFetch = globalThis.fetch
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true })
  globalThis.HTMLElement = dom.window.HTMLElement
  globalThis.MutationObserver = dom.window.MutationObserver
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
  globalThis.requestAnimationFrame = (fn) => setTimeout(fn, 0)
  globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ version: 1, projects: {} }) })

  try {
    const source = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
    let registration = null
    globalThis.window.__ModuleLoader__ = { load: (r) => { registration = r } }
    new Function('window', 'document', source)(globalThis.window, globalThis.document)
    if (registration === null) throw new Error('bundle did not register')

    const plugin = registration.factory((spec) => {
      if (spec === 'react') return react
      throw new Error(`unexpected require: ${spec}`)
    })

    const registrations = []
    const mockCtx = {
      sessions: {
        list: {
          getSnapshot: () => ({ ids: [], byId: {}, current: undefined, phase: 'ready' }),
          subscribe: () => () => {},
        },
        binding: () => undefined,
        fork: async () => 'forked-1',
        open: () => {},
      },
      workspaces: {
        list: {
          getSnapshot: () => ({
            items: [{ workspaceId: 'w1', path: 'C:/proj', title: 'Proj', sessionIds: [] }],
            archivedSessionIds: [], state: 'idle', phase: 'ready', error: null, baselinesReady: true, recentWorkspaceId: 'w1',
          }),
          subscribe: () => () => {},
        },
        archiveSession: async () => {},
      },
      slots: {
        inject: (name, cb) => {
          const register = cb()
          register((opts, component) => {
            registrations.push({ name, entry: { ...opts, component } })
            return () => {}
          })
          return () => {}
        },
        register: (opts, component) => {
          registrations.push({ name: opts.name, entry: { ...opts, component } })
          return () => {}
        },
      },
    }
    plugin.apply(mockCtx)

    const overlay = registrations.find(r => r.name === 'shell.overlay' && r.entry.id === 'project-workbench')
    const footer = registrations.find(r => r.name === 'sidebar.footer.action' && r.entry.id === 'project-workbench')
    assert.ok(overlay, 'shell.overlay entry registered')
    assert.ok(footer, 'sidebar.footer.action entry registered')
    if (!overlay || !footer) return

    const store = (snapshot) => (selector) => selector(snapshot)
    const props = {
      useWorkspaces: store({
        items: [{ workspaceId: 'w1', path: 'C:/proj', title: 'Proj', sessionIds: [] }],
        archivedSessionIds: [],
      }),
      useSessions: store({ ids: [], byId: {}, current: undefined }),
      onOpenSession: () => {},
      onCreateSession: async () => 'new-1',
      onRenameSession: async () => {},
      onForkSession: async () => 'forked-1',
      onArchiveSession: async () => {},
    }
    const Panel = overlay.entry.component
    const Launcher = footer.entry.component
    const root = createRoot(globalThis.document.getElementById('root'))

    const flush = () => new Promise(resolve => setTimeout(resolve, 40))
    root.render(react.createElement(react.Fragment, null,
      react.createElement(Panel, props),
      react.createElement(Launcher, { wide: true }),
    ))
    // Let the initial render commit AND the useWorkbenchOpen effects register
    // their listeners (React 18 concurrent commit needs an extra tick).
    await flush()
    await flush()
    // The panel opens by default (workbenchOpen = true).
    const panelVisible = () => globalThis.document.querySelector('.pw-panel') !== null
    assert.ok(panelVisible(), 'overlay panel renders while open')

    const launcherButton = globalThis.document.querySelector('.pw-sidebarAction')
    assert.ok(launcherButton, 'footer launcher renders')
    if (!launcherButton) return

    // Click the launcher: the panel must collapse.
    launcherButton.click()
    await flush()
    await flush()
    assert.ok(!panelVisible(), 'panel collapses after clicking the launcher')

    // Click again: the panel must reopen.
    launcherButton.click()
    await flush()
    await flush()
    assert.ok(panelVisible(), 'panel reopens after clicking the launcher again')

    root.unmount()
  } finally {
    globalThis.window = prevWindow
    globalThis.document = prevDocument
    Object.defineProperty(globalThis, 'navigator', { value: prevNavigator, configurable: true })
    globalThis.HTMLElement = prevHTMLElement
    globalThis.MutationObserver = prevMutationObserver
    globalThis.ResizeObserver = prevResizeObserver
    globalThis.requestAnimationFrame = prevRaf
    globalThis.localStorage = prevLocalStorage
    globalThis.fetch = prevFetch
  }
})
