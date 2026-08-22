/* Browser half of the external Project Workbench bundle. */

window.__ModuleLoader__.load({
  id: 'dsh-project-workbench',
  factory: (require) => {
    const React = require('react')
    const { createElement: h, useEffect, useLayoutEffect, useMemo, useRef, useState } = React
    const STORAGE_KEY = 'dsh-project-workbench.v1'
    const STATE_ENDPOINT = '/project-workbench/state'
    const STATUS = {
      active: { label: '进行中', className: 'active' },
      verify: { label: '待验证', className: 'verify' },
      complete: { label: '已完成', className: 'complete' },
    }
    const LAYERS = [
      ['summary', '摘要'],
      ['changes', '改动点'],
      ['evidence', '证据'],
    ]

    function makeId(prefix) {
      return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    }

    function blankData() {
      return { version: 1, projects: {} }
    }

    function normalize(data) {
      if (data === null || typeof data !== 'object' || data.version !== 1 || data.projects === null
        || typeof data.projects !== 'object') return blankData()
      const projects = {}
      for (const [workspaceId, project] of Object.entries(data.projects)) {
        if (project === null || typeof project !== 'object' || !Array.isArray(project.groups)) continue
        projects[workspaceId] = {
          groups: project.groups
            .filter(group => group !== null && typeof group === 'object' && typeof group.id === 'string')
            .map(group => ({
              id: group.id,
              name: typeof group.name === 'string' && group.name.trim() ? group.name : '未命名需求组',
              status: STATUS[group.status] === undefined ? 'active' : group.status,
              archivedAt: Number.isFinite(group.archivedAt) ? group.archivedAt : null,
              sessionIds: Array.isArray(group.sessionIds) ? group.sessionIds.filter(id => typeof id === 'string') : [],
              memory: {
                summary: typeof group.memory?.summary === 'string' ? group.memory.summary : '',
                changes: typeof group.memory?.changes === 'string' ? group.memory.changes : '',
                evidence: typeof group.memory?.evidence === 'string' ? group.memory.evidence : '',
              },
            })),
        }
      }
      return { version: 1, projects }
    }

    function loadData() {
      try { return normalize(JSON.parse(window.localStorage.getItem(STORAGE_KEY))) } catch { return blankData() }
    }

    function saveData(data) {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch {
        // A browser with storage disabled stays usable for the current page session.
      }
    }

    function hasProjects(data) {
      return Object.keys(data.projects).length > 0
    }

    async function loadRemoteData() {
      const response = await window.fetch(STATE_ENDPOINT, { cache: 'no-store' })
      if (!response.ok) throw new Error(`加载本地工作台数据失败：${response.status}`)
      return normalize(await response.json())
    }

    async function saveRemoteData(data) {
      const response = await window.fetch(STATE_ENDPOINT, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error(`保存本地工作台数据失败：${response.status}`)
    }

    function projectOf(data, workspaceId) {
      return data.projects[workspaceId] ?? { groups: [] }
    }

    function writeProject(data, workspaceId, project) {
      return { ...data, projects: { ...data.projects, [workspaceId]: project } }
    }

    function memoryCount(memory) {
      return Object.values(memory).filter(value => value.trim()).length
    }

    function insertStyles() {
      if (document.getElementById('dsh-project-workbench-styles') !== null) return
      const style = document.createElement('style')
      style.id = 'dsh-project-workbench-styles'
      style.textContent = `
        .pw-panel,.pw-panel *{box-sizing:border-box}.pw-panel{position:absolute;top:0;bottom:0;width:320px;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));border-right:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-text-l1);font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;z-index:1}.pw-header{display:flex;align-items:center;justify-content:space-between;min-height:58px;padding:0 14px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l1)}.pw-title{font-size:16px;font-weight:650;letter-spacing:-.01em}.pw-iconButton,.pw-rowButton,.pw-statusButton,.pw-tab,.pw-primary,.pw-smallButton{font:inherit;color:inherit;cursor:pointer;border:0;background:none}.pw-iconButton{width:32px;height:32px;border-radius:7px;font-size:21px;line-height:1;color:var(--dsw-alias-text-l2)}.pw-iconButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-project{padding:12px 16px 10px}.pw-project select{width:100%;height:36px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit}.pw-statuses{display:grid;grid-template-columns:repeat(3,1fr);margin:0 16px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;background:var(--dsw-alias-bg-base)}.pw-statusButton{padding:9px 5px;color:var(--dsw-alias-text-l2);font-size:12px;border-right:1px solid var(--dsw-alias-border-l1)}.pw-statusButton:last-child{border-right:0}.pw-statusButton b{display:block;color:var(--dsw-alias-text-l1);font-size:15px;line-height:17px}.pw-statusButton[data-active="true"]{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-memoryToggle{margin:0 16px 12px;width:calc(100% - 32px);height:34px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l2);cursor:pointer;font:inherit}.pw-memoryToggle:hover{border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-text-l1)}.pw-count{min-width:20px;padding:1px 6px;border-radius:10px;background:var(--dsw-alias-button-floating-fill);text-align:center;color:var(--dsw-alias-text-l1)}.pw-scroll{min-height:0;flex:1;overflow:auto;padding:0 16px 14px}.pw-section{padding-top:9px}.pw-sectionHeader{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;color:var(--dsw-alias-text-l1);font-weight:600}.pw-smallButton{padding:2px 5px;border-radius:5px;color:var(--dsw-alias-text-l2);font-size:18px;line-height:18px}.pw-smallButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-group{width:100%;display:flex;align-items:center;gap:8px;padding:9px 8px;border-radius:7px;text-align:left;color:var(--dsw-alias-text-l2)}.pw-group:hover{background:var(--dsw-alias-button-floating-hover)}.pw-group[data-selected="true"]{background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 16%,transparent);outline:1px solid color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 66%,transparent);color:var(--dsw-alias-text-l1)}.pw-dot{width:7px;height:7px;flex:0 0 auto;border-radius:50%;background:var(--dsw-alias-text-l3)}.pw-dot.active{background:#5c9fff}.pw-dot.verify{background:#e7b95c}.pw-dot.complete{background:#57b880}.pw-groupName{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-groupTotal{color:var(--dsw-alias-text-l3);font-variant-numeric:tabular-nums}.pw-divider{height:1px;margin:13px 0;border:0;background:var(--dsw-alias-border-l1)}.pw-session{width:100%;display:flex;align-items:center;gap:8px;padding:8px 7px;border-radius:7px;text-align:left;color:var(--dsw-alias-text-l2)}.pw-session:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-sessionTitle{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-sessionTime{color:var(--dsw-alias-text-l3);font-size:11px;white-space:nowrap}.pw-empty{padding:10px 7px;color:var(--dsw-alias-text-l3);font-size:12px}.pw-footer{padding:13px 16px 16px;border-top:1px solid var(--dsw-alias-border-l1)}.pw-primary{width:100%;height:38px;border:1px solid var(--dsw-alias-accent-primary,#4b98ff);border-radius:8px;color:#a9d0ff;background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 12%,transparent);font-weight:600}.pw-primary:hover{background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 24%,transparent)}.pw-primary:disabled{opacity:.45;cursor:not-allowed}.pw-memory{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));z-index:2}.pw-memoryHeader{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}.pw-back{width:28px;height:28px;border:0;border-radius:6px;background:none;color:inherit;cursor:pointer;font-size:19px}.pw-back:hover{background:var(--dsw-alias-button-floating-hover)}.pw-memoryTitle{font-size:15px;font-weight:650}.pw-tabs{display:flex;padding:10px 16px 0;gap:4px}.pw-tab{flex:1;padding:7px 3px;border-radius:6px;color:var(--dsw-alias-text-l2);font-size:12px}.pw-tab[data-active="true"]{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-memoryBody{min-height:0;flex:1;display:flex;flex-direction:column;padding:12px 16px 16px}.pw-memoryHint{margin:0 0 9px;color:var(--dsw-alias-text-l3);font-size:12px}.pw-textarea{min-height:0;flex:1;width:100%;resize:none;padding:10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:13px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace}.pw-copy{margin-top:10px;height:34px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-button-floating-fill);color:var(--dsw-alias-text-l1);cursor:pointer;font:inherit}.pw-copy:hover{background:var(--dsw-alias-button-floating-hover)}.pw-rail{position:absolute;top:72px;bottom:72px;width:34px;display:flex;align-items:center;justify-content:center;border:1px solid var(--dsw-alias-border-l1);border-left:0;border-radius:0 8px 8px 0;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));color:var(--dsw-alias-text-l2);cursor:pointer;writing-mode:vertical-rl;letter-spacing:.08em;z-index:1}.pw-rail:hover{color:var(--dsw-alias-text-l1);background:var(--dsw-alias-button-floating-hover)}
      `
      document.head.appendChild(style)
    }

    function timeLabel(timestamp) {
      if (!Number.isFinite(timestamp)) return ''
      const delta = Date.now() - timestamp
      if (delta < 60 * 60 * 1000) return '刚刚'
      if (delta < 24 * 60 * 60 * 1000) return `${Math.max(1, Math.floor(delta / (60 * 60 * 1000)))}小时前`
      return `${Math.max(1, Math.floor(delta / (24 * 60 * 60 * 1000)))}天前`
    }

    function useSidebarOffset() {
      const panelRef = useRef(null)
      const [left, setLeft] = useState(0)
      useLayoutEffect(() => {
        const panel = panelRef.current
        const overlay = panel?.parentElement
        const frame = overlay?.parentElement
        const sidebar = frame?.firstElementChild
        if (sidebar === undefined || sidebar === null) return undefined
        const update = () => { setLeft(sidebar.getBoundingClientRect().width) }
        update()
        const observer = new ResizeObserver(update)
        observer.observe(sidebar)
        return () => { observer.disconnect() }
      }, [])
      return [panelRef, left]
    }

    function ProjectWorkbench(props) {
      const [data, setData] = useState(loadData)
      const [collapsed, setCollapsed] = useState(false)
      const [workspaceId, setWorkspaceId] = useState(undefined)
      const [groupId, setGroupId] = useState(undefined)
      const [statusFilter, setStatusFilter] = useState(undefined)
      const [memoryOpen, setMemoryOpen] = useState(false)
      const [memoryLayer, setMemoryLayer] = useState('summary')
      const [archiving, setArchiving] = useState(false)
      const [panelRef, left] = useSidebarOffset()
      const workspaces = props.useWorkspaces(state => state.items)
      const sessions = props.useSessions(state => state)

      useEffect(insertStyles, [])
      useEffect(() => {
        const receive = (event) => {
          if (event.key === STORAGE_KEY) setData(loadData())
        }
        window.addEventListener('storage', receive)
        return () => { window.removeEventListener('storage', receive) }
      }, [])
      useEffect(() => {
        let active = true
        void loadRemoteData().then(remote => {
          const local = loadData()
          const next = hasProjects(remote) ? remote : local
          if (!active) return
          setData(next)
          saveData(next)
          if (!hasProjects(remote) && hasProjects(local)) void saveRemoteData(local).catch(() => {})
        }).catch(() => {
          // The cached browser copy remains usable if the host has not reloaded the bundle yet.
        })
        return () => { active = false }
      }, [])

      const currentWorkspaceId = useMemo(() => {
        const current = sessions.current === undefined ? undefined : sessions.byId[sessions.current]
        if (current === undefined) return undefined
        return workspaces.find(item => item.path === current.cwd)?.workspaceId
      }, [sessions, workspaces])

      useEffect(() => {
        if (workspaceId !== undefined && workspaces.some(item => item.workspaceId === workspaceId)) return
        setWorkspaceId(currentWorkspaceId ?? workspaces[0]?.workspaceId)
      }, [workspaceId, workspaces, currentWorkspaceId])

      const project = workspaceId === undefined ? { groups: [] } : projectOf(data, workspaceId)
      const activeGroups = project.groups.filter(group => group.archivedAt === null)
      const visibleGroups = statusFilter === undefined
        ? activeGroups
        : activeGroups.filter(group => group.status === statusFilter)
      const selectedGroup = activeGroups.find(group => group.id === groupId)
        ?? visibleGroups[0]
        ?? activeGroups[0]

      useEffect(() => {
        if (selectedGroup !== undefined && selectedGroup.id !== groupId) setGroupId(selectedGroup.id)
      }, [selectedGroup, groupId])

      const counts = useMemo(() => ({
        active: activeGroups.filter(group => group.status === 'active').length,
        verify: activeGroups.filter(group => group.status === 'verify').length,
        complete: activeGroups.filter(group => group.status === 'complete').length,
      }), [activeGroups])

      const update = (next) => {
        setData(next)
        saveData(next)
        void saveRemoteData(next).catch(() => {})
      }

      const addGroup = () => {
        if (workspaceId === undefined) return
        const name = window.prompt('需求组名称')?.trim()
        if (!name) return
        const group = { id: makeId('group'), name, status: 'active', archivedAt: null, sessionIds: [], memory: { summary: '', changes: '', evidence: '' } }
        update(writeProject(data, workspaceId, { groups: [...project.groups, group] }))
        setGroupId(group.id)
        setStatusFilter(undefined)
      }

      const updateGroup = (id, transform) => {
        if (workspaceId === undefined) return
        update(writeProject(data, workspaceId, {
          groups: project.groups.map(group => group.id === id ? transform(group) : group),
        }))
      }

      const openSession = (id) => { props.onOpenSession(id) }

      const attachCurrent = () => {
        if (selectedGroup === undefined || sessions.current === undefined) return
        updateGroup(selectedGroup.id, group => group.sessionIds.includes(sessions.current)
          ? group
          : { ...group, sessionIds: [...group.sessionIds, sessions.current] })
      }

      const createSession = async () => {
        if (workspaceId === undefined || selectedGroup === undefined) return
        const sessionId = await props.onCreateSession(workspaceId)
        updateGroup(selectedGroup.id, group => group.sessionIds.includes(sessionId)
          ? group
          : { ...group, sessionIds: [...group.sessionIds, sessionId] })
      }

      const updateMemory = (layer, value) => {
        if (selectedGroup === undefined) return
        updateGroup(selectedGroup.id, group => ({ ...group, memory: { ...group.memory, [layer]: value } }))
      }

      const archiveGroup = async () => {
        if (selectedGroup === undefined || archiving) return
        const sessionCount = selectedGroup.sessionIds.length
        if (!window.confirm(`归档“${selectedGroup.name}”及其中 ${sessionCount} 个对话？原生会话将从工作区列表隐藏。`)) return
        setArchiving(true)
        const failures = []
        for (const sessionId of selectedGroup.sessionIds) {
          try { await props.onArchiveSession(sessionId) } catch { failures.push(sessionId) }
        }
        setArchiving(false)
        if (failures.length > 0) {
          window.alert(`已归档 ${sessionCount - failures.length} 个对话；${failures.length} 个对话未能归档。需求组保持未归档，可再次尝试。`)
          return
        }
        updateGroup(selectedGroup.id, group => ({ ...group, archivedAt: Date.now() }))
        setGroupId(undefined)
        setMemoryOpen(false)
      }

      const sessionsInGroup = selectedGroup === undefined ? [] : selectedGroup.sessionIds
        .map(id => sessions.byId[id])
        .filter(Boolean)

      const panelStyle = { left: `${left}px` }
      if (collapsed) {
        return h('button', {
          ref: panelRef, className: 'pw-rail', style: panelStyle, type: 'button',
          onClick: () => setCollapsed(false), 'aria-label': '展开项目工作台',
        }, '项目工作台')
      }

      const summaryCount = selectedGroup === undefined ? 0 : memoryCount(selectedGroup.memory)
      const workspaceOptions = workspaces.map(item => h('option', { key: item.workspaceId, value: item.workspaceId }, item.title))
      const groupRows = visibleGroups.map(group => h('button', {
        key: group.id, type: 'button', className: 'pw-rowButton pw-group',
        'data-selected': group.id === selectedGroup?.id,
        onClick: () => { setGroupId(group.id); setMemoryOpen(false) },
      },
      h('span', { className: `pw-dot ${STATUS[group.status].className}` }),
      h('span', { className: 'pw-groupName' }, group.name),
      h('span', { className: 'pw-groupTotal' }, group.sessionIds.length)))
      const sessionRows = sessionsInGroup.map(session => h('button', {
        key: session.id, type: 'button', className: 'pw-rowButton pw-session', onClick: () => openSession(session.id),
      },
      h('span', { className: `pw-dot ${session.running ? 'active' : 'complete'}` }),
      h('span', { className: 'pw-sessionTitle' }, session.displayTitle),
      h('span', { className: 'pw-sessionTime' }, timeLabel(session.updatedAt))))

      const memory = selectedGroup === undefined ? { summary: '', changes: '', evidence: '' } : selectedGroup.memory
      return h('aside', { ref: panelRef, className: 'pw-panel', style: panelStyle, 'aria-label': '项目工作台' },
        h('header', { className: 'pw-header' },
          h('span', { className: 'pw-title' }, '项目工作台'),
          h('button', { type: 'button', className: 'pw-iconButton', onClick: () => setCollapsed(true), title: '折叠工作台', 'aria-label': '折叠工作台' }, '‹')),
        h('div', { className: 'pw-project' },
          h('select', { value: workspaceId ?? '', onChange: event => { setWorkspaceId(event.target.value); setGroupId(undefined); setStatusFilter(undefined) }, 'aria-label': '选择项目' },
            workspaces.length === 0 ? h('option', { value: '' }, '尚未创建工作区') : workspaceOptions)),
        h('div', { className: 'pw-statuses', role: 'group', 'aria-label': '需求状态总览' },
          ...Object.entries(STATUS).map(([key, status]) => h('button', {
            key, type: 'button', className: 'pw-statusButton', 'data-active': statusFilter === key,
            onClick: () => setStatusFilter(current => current === key ? undefined : key),
          }, h('span', null, status.label), h('b', null, counts[key])))),
        h('button', { type: 'button', className: 'pw-memoryToggle', onClick: () => setMemoryOpen(true), disabled: selectedGroup === undefined },
          h('span', null, '组记忆 · 摘要自动带出'), h('span', { className: 'pw-count' }, summaryCount)),
        h('main', { className: 'pw-scroll' },
          h('section', { className: 'pw-section' },
            h('div', { className: 'pw-sectionHeader' }, h('span', null, '需求组'),
              selectedGroup === undefined
                ? h('button', { type: 'button', className: 'pw-smallButton', onClick: addGroup, title: '新建需求组', 'aria-label': '新建需求组' }, '+')
                : h('span', null,
                  h('select', { value: selectedGroup.status, 'aria-label': '当前需求状态', onChange: event => updateGroup(selectedGroup.id, group => ({ ...group, status: event.target.value })) },
                    ...Object.entries(STATUS).map(([key, status]) => h('option', { key, value: key }, status.label))),
                  h('button', { type: 'button', className: 'pw-smallButton', disabled: archiving, onClick: () => { void archiveGroup() }, title: '归档当前需求组及其对话', 'aria-label': '归档当前需求组及其对话' }, archiving ? '…' : '归档'))),
            groupRows.length === 0 ? h('p', { className: 'pw-empty' }, workspaceId === undefined ? '先在原生工作区中添加项目。' : '创建一个需求组来管理相关会话。') : groupRows),
          h('hr', { className: 'pw-divider' }),
          h('section', { className: 'pw-section' },
            h('div', { className: 'pw-sectionHeader' }, h('span', null, '组内对话'), sessions.current !== undefined && selectedGroup !== undefined
              ? h('button', { type: 'button', className: 'pw-smallButton', onClick: attachCurrent, title: '将当前对话加入此组', 'aria-label': '将当前对话加入此组' }, '+')
              : null),
            sessionRows.length === 0 ? h('p', { className: 'pw-empty' }, '当前组还没有对话。') : sessionRows)),
        h('footer', { className: 'pw-footer' }, h('button', {
          type: 'button', className: 'pw-primary', disabled: workspaceId === undefined || selectedGroup === undefined,
          onClick: () => { void createSession() },
        }, '在当前组中新建对话')),
        memoryOpen ? h(MemoryPane, {
          memory, layer: memoryLayer, setLayer: setMemoryLayer, onClose: () => setMemoryOpen(false), onChange: updateMemory,
        }) : null)
    }

    function MemoryPane({ memory, layer, setLayer, onClose, onChange }) {
      const [copied, setCopied] = useState(false)
      const value = memory[layer]
      const copy = async () => {
        const label = LAYERS.find(item => item[0] === layer)?.[1] ?? '组记忆'
        try {
          await navigator.clipboard.writeText(`【组记忆 / ${label}】\n${value}`)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1600)
        } catch {
          setCopied(false)
        }
      }
      return h('section', { className: 'pw-memory', 'aria-label': '组记忆' },
        h('header', { className: 'pw-memoryHeader' }, h('button', { type: 'button', className: 'pw-back', onClick: onClose, 'aria-label': '返回工作台' }, '‹'), h('span', { className: 'pw-memoryTitle' }, '组记忆')),
        h('div', { className: 'pw-tabs', role: 'tablist' }, ...LAYERS.map(([key, label]) => h('button', {
          key, type: 'button', role: 'tab', className: 'pw-tab', 'data-active': layer === key,
          'aria-selected': layer === key, onClick: () => setLayer(key),
        }, label))),
        h('div', { className: 'pw-memoryBody' },
          h('p', { className: 'pw-memoryHint' }, layer === 'summary'
            ? '摘要会在该组会话的下一次请求中自动带出；其余层按需展开。'
            : '只展开当前层；改动点和证据保留为按需读取的渐进式上下文。'),
          h('textarea', { className: 'pw-textarea', value, placeholder: '记录当前需求的关键信息…', onChange: event => onChange(layer, event.target.value) }),
          h('button', { type: 'button', className: 'pw-copy', onClick: () => { void copy() } }, copied ? '已复制' : '复制当前层到剪贴板'))
      )
    }

    const inject = ['slots', 'sessions', 'workspaces']
    function apply(ctx) {
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'project-workbench',
        inject: () => ({
          onOpenSession: sessionId => { ctx.sessions.open(sessionId) },
          onCreateSession: async workspaceId => {
            const sessionId = await ctx.workspaces.connectWorkspace(workspaceId)
            ctx.sessions.open(sessionId)
            return sessionId
          },
          onArchiveSession: async sessionId => { await ctx.workspaces.archiveSession(sessionId) },
        }),
      }, ProjectWorkbench))
    }

    return { inject, apply }
  },
})
