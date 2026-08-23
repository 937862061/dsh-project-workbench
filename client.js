/* Browser half of the external Project Workbench bundle. */

window.__ModuleLoader__.load({
  id: 'dsh-project-workbench',
  factory: (require) => {
    const React = require('react')
    const { createElement: h, useEffect, useLayoutEffect, useMemo, useRef, useState } = React
    const STORAGE_KEY = 'dsh-project-workbench.v1'
    const STATE_ENDPOINT = '/project-workbench/state'
    const STATUS = {
      active: { className: 'active' },
      verify: { className: 'verify' },
      complete: { className: 'complete' },
    }
    const LAYERS = ['summary', 'changes', 'evidence']
    const COPY = {
      zh: {
        workbench: '项目工作台', workbenchNav: '项目工作台', chooseProject: '选择项目', noWorkspace: '尚未创建工作区',
        active: '进行中', verify: '待验证', complete: '已完成', statusOverview: '需求状态总览',
        groupMemory: '组记忆', groupMemoryDetail: '组记忆：摘要自动带出', groups: '需求组', conversations: '组内对话',
        unnamedGroup: '未命名需求组', newGroup: '新建需求组', createGroup: '创建需求组', groupName: '需求组名称',
        groupNamePlaceholder: '例如：登录重构', cancel: '取消', create: '创建', editGroup: '编辑需求组', groupActions: '的操作', groupStatus: '进度', archiveGroup: '归档',
        archiveDescription: count => `归档后会同时归档该组的 ${count} 个原生对话，且不会影响其他需求组。`,
        confirmArchive: '确认归档', archiving: '正在归档…', expandWorkbench: '展开项目工作台', collapseWorkbench: '折叠工作台',
        conversationsCount: count => `${count} 个对话`, attachConversation: '加入当前对话',
        noWorkspaceHint: '先在原生工作区中添加项目。', noGroupHint: '创建一个需求组来管理相关会话。', noConversationHint: '当前组还没有对话。',
        creatingConversation: '正在创建…', createConversation: '新建对话', closeNotice: '关闭',
        currentConversationInGroup: '当前对话已在此需求组中。', attachedConversation: '已将当前对话加入需求组。',
        createConversationFailed: '未能创建组内对话，请检查原生工作区后重试。',
        archiveFailed: (done, failed) => `已归档 ${done} 个对话；${failed} 个对话未能归档。需求组保持未归档，可再次尝试。`,
        archivedGroup: (name, count) => `已归档“${name}”及其 ${count} 个对话。`, renamedGroup: name => `已将需求组改名为“${name}”。`,
        summary: '摘要', changes: '改动点', evidence: '证据', memoryHintSummary: '摘要会在该组会话的下一次请求中自动带出；其余层按需展开。',
        memoryHintDetail: '只展开当前层；改动点和证据保留为按需读取的渐进式上下文。', memoryPlaceholder: '记录当前需求的关键信息…',
        copyLayer: '复制', copied: '已复制', backToWorkbench: '返回工作台', justNow: '刚刚', hoursAgo: count => `${count}小时前`, daysAgo: count => `${count}天前`,
      },
      en: {
        workbench: 'Project Workbench', workbenchNav: 'Workbench', chooseProject: 'Choose project', noWorkspace: 'No workspace yet',
        active: 'In progress', verify: 'Review', complete: 'Completed', statusOverview: 'Requirement status overview',
        groupMemory: 'Group memory', groupMemoryDetail: 'Group memory; the summary is carried in', groups: 'Groups', conversations: 'Chats',
        unnamedGroup: 'Untitled group', newGroup: 'New group', createGroup: 'Create group', groupName: 'Group name',
        groupNamePlaceholder: 'For example: Sign-in redesign', cancel: 'Cancel', create: 'Create', editGroup: 'Edit group', groupActions: ' actions', groupStatus: 'Status', archiveGroup: 'Archive',
        archiveDescription: count => `Archiving also archives this group's ${count} native conversation${count === 1 ? '' : 's'} without affecting other groups.`,
        confirmArchive: 'Archive', archiving: 'Archiving…', expandWorkbench: 'Expand project workbench', collapseWorkbench: 'Collapse project workbench',
        conversationsCount: count => `${count} conversation${count === 1 ? '' : 's'}`, attachConversation: 'Add current chat',
        noWorkspaceHint: 'Add a project in the native workspace first.', noGroupHint: 'Create a requirement group to organize related conversations.', noConversationHint: 'There are no conversations in this group yet.',
        creatingConversation: 'Creating…', createConversation: 'New chat', closeNotice: 'Dismiss',
        currentConversationInGroup: 'The current conversation is already in this group.', attachedConversation: 'Added the current conversation to the requirement group.',
        createConversationFailed: 'Could not create a group conversation. Check the native workspace and try again.',
        archiveFailed: (done, failed) => `Archived ${done} conversation${done === 1 ? '' : 's'}; ${failed} could not be archived. The requirement group remains available to retry.`,
        archivedGroup: (name, count) => `Archived “${name}” and its ${count} conversation${count === 1 ? '' : 's'}.`, renamedGroup: name => `Renamed the requirement group to “${name}”.`,
        summary: 'Summary', changes: 'Changes', evidence: 'Evidence', memoryHintSummary: 'The summary is carried into the next request in this group; open the other layers only when needed.',
        memoryHintDetail: 'Only the current layer is open. Changes and evidence stay progressive, on-demand context.', memoryPlaceholder: 'Record the important details for this requirement…',
        copyLayer: 'Copy', copied: 'Copied', backToWorkbench: 'Back to workbench', justNow: 'Just now', hoursAgo: count => `${count}h ago`, daysAgo: count => `${count}d ago`,
      },
    }

    function documentLanguage() {
      return document.documentElement.lang.toLowerCase().startsWith('zh') ? 'zh' : 'en'
    }

    function useDocumentLanguage() {
      const [language, setLanguage] = useState(documentLanguage)
      useEffect(() => {
        const observer = new MutationObserver(() => { setLanguage(documentLanguage()) })
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
        return () => { observer.disconnect() }
      }, [])
      return language
    }

    let workbenchOpen = true
    const workbenchListeners = new Set()

    function setWorkbenchOpen(next) {
      if (workbenchOpen === next) return
      workbenchOpen = next
      for (const listener of workbenchListeners) listener(next)
    }

    function useWorkbenchOpen() {
      const [open, setOpen] = useState(workbenchOpen)
      useEffect(() => {
        workbenchListeners.add(setOpen)
        return () => { workbenchListeners.delete(setOpen) }
      }, [])
      return [open, setWorkbenchOpen]
    }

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

    const ICONS = {
      plus: 'M12 5v14M5 12h14',
      chevronLeft: 'm15 18-6-6 6-6',
      chevronDown: 'm6 9 6 6 6-6',
      edit: 'M4 20h4l10.8-10.8a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4',
      archive: 'M4 7h16v13H4zM3 4h18v3H3zM10 11h4',
      close: 'M6 6l12 12M18 6 6 18',
      folder: 'M3.5 6.5h6l1.7 2H20.5v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z',
      memory: 'M7 3h10v18H7zM10 7h4M10 11h4M10 15h2',
    }

    function Icon({ name, size = 16 }) {
      return h('svg', { className: 'pw-icon', width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: ICONS[name] ?? ICONS.edit }))
    }

    function insertStyles() {
      if (document.getElementById('dsh-project-workbench-styles') !== null) return
      const style = document.createElement('style')
      style.id = 'dsh-project-workbench-styles'
      style.textContent = `
        .pw-panel,.pw-panel *{box-sizing:border-box}.pw-panel{position:absolute;top:0;bottom:0;width:320px;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));border-right:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-text-l1);font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;z-index:1}.pw-header{display:flex;align-items:center;justify-content:space-between;min-height:58px;padding:0 14px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l1)}.pw-title{font-size:16px;font-weight:650;letter-spacing:-.01em}.pw-iconButton,.pw-rowButton,.pw-statusButton,.pw-tab,.pw-primary,.pw-smallButton{font:inherit;color:inherit;cursor:pointer;border:0;background:none}.pw-iconButton{width:32px;height:32px;border-radius:7px;font-size:21px;line-height:1;color:var(--dsw-alias-text-l2)}.pw-iconButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-project{padding:12px 16px 10px}.pw-project select{width:100%;height:36px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit}.pw-statuses{display:grid;grid-template-columns:repeat(3,1fr);margin:0 16px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;background:var(--dsw-alias-bg-base)}.pw-statusButton{padding:9px 5px;color:var(--dsw-alias-text-l2);font-size:12px;border-right:1px solid var(--dsw-alias-border-l1)}.pw-statusButton:last-child{border-right:0}.pw-statusButton b{display:block;color:var(--dsw-alias-text-l1);font-size:15px;line-height:17px}.pw-statusButton[data-active="true"]{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-memoryToggle{margin:0 16px 12px;width:calc(100% - 32px);height:34px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l2);cursor:pointer;font:inherit}.pw-memoryToggle:hover{border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-text-l1)}.pw-count{min-width:20px;padding:1px 6px;border-radius:10px;background:var(--dsw-alias-button-floating-fill);text-align:center;color:var(--dsw-alias-text-l1)}.pw-scroll{min-height:0;flex:1;overflow:auto;padding:0 16px 14px}.pw-section{padding-top:9px}.pw-sectionHeader{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;color:var(--dsw-alias-text-l1);font-weight:600}.pw-smallButton{padding:2px 5px;border-radius:5px;color:var(--dsw-alias-text-l2);font-size:18px;line-height:18px}.pw-smallButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-group{width:100%;display:flex;align-items:center;gap:8px;padding:9px 8px;border-radius:7px;text-align:left;color:var(--dsw-alias-text-l2)}.pw-group:hover{background:var(--dsw-alias-button-floating-hover)}.pw-group[data-selected="true"]{background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 16%,transparent);outline:1px solid color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 66%,transparent);color:var(--dsw-alias-text-l1)}.pw-dot{width:7px;height:7px;flex:0 0 auto;border-radius:50%;background:var(--dsw-alias-text-l3)}.pw-dot.active{background:#5c9fff}.pw-dot.verify{background:#e7b95c}.pw-dot.complete{background:#57b880}.pw-groupName{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-groupTotal{color:var(--dsw-alias-text-l3);font-variant-numeric:tabular-nums}.pw-divider{height:1px;margin:13px 0;border:0;background:var(--dsw-alias-border-l1)}.pw-session{width:100%;display:flex;align-items:center;gap:8px;padding:8px 7px;border-radius:7px;text-align:left;color:var(--dsw-alias-text-l2)}.pw-session:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-sessionTitle{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-sessionTime{color:var(--dsw-alias-text-l3);font-size:11px;white-space:nowrap}.pw-empty{padding:10px 7px;color:var(--dsw-alias-text-l3);font-size:12px}.pw-footer{padding:13px 16px 16px;border-top:1px solid var(--dsw-alias-border-l1)}.pw-primary{width:100%;height:38px;border:1px solid var(--dsw-alias-accent-primary,#4b98ff);border-radius:8px;color:#a9d0ff;background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 12%,transparent);font-weight:600}.pw-primary:hover{background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 24%,transparent)}.pw-primary:disabled{opacity:.45;cursor:not-allowed}.pw-memory{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));z-index:2}.pw-memoryHeader{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}.pw-back{width:28px;height:28px;border:0;border-radius:6px;background:none;color:inherit;cursor:pointer;font-size:19px}.pw-back:hover{background:var(--dsw-alias-button-floating-hover)}.pw-memoryTitle{font-size:15px;font-weight:650}.pw-tabs{display:flex;padding:10px 16px 0;gap:4px}.pw-tab{flex:1;padding:7px 3px;border-radius:6px;color:var(--dsw-alias-text-l2);font-size:12px}.pw-tab[data-active="true"]{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-memoryBody{min-height:0;flex:1;display:flex;flex-direction:column;padding:12px 16px 16px}.pw-memoryHint{margin:0 0 9px;color:var(--dsw-alias-text-l3);font-size:12px}.pw-textarea{min-height:0;flex:1;width:100%;resize:none;padding:10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:13px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace}.pw-copy{margin-top:10px;height:34px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-button-floating-fill);color:var(--dsw-alias-text-l1);cursor:pointer;font:inherit}.pw-copy:hover{background:var(--dsw-alias-button-floating-hover)}.pw-rail{position:absolute;top:72px;bottom:72px;width:34px;display:flex;align-items:center;justify-content:center;border:1px solid var(--dsw-alias-border-l1);border-left:0;border-radius:0 8px 8px 0;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));color:var(--dsw-alias-text-l2);cursor:pointer;writing-mode:vertical-rl;letter-spacing:.08em;z-index:1}.pw-rail:hover{color:var(--dsw-alias-text-l1);background:var(--dsw-alias-button-floating-hover)}
      `
      style.textContent += `
        .pw-panel{--pw-accent:var(--dsw-alias-state-business-primary,#4176e6);--pw-surface:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));--pw-border:var(--dsw-alias-border-l1);--pw-muted:var(--dsw-alias-text-l3);width:320px;background:var(--pw-surface);border-right:1px solid var(--pw-border);font:13px/1.45 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-shadow:none}
        .pw-header{min-height:64px;padding:12px 16px;border-bottom:1px solid var(--pw-border)}.pw-titleBlock{display:flex;min-width:0}.pw-title{font-size:17px;font-weight:700;letter-spacing:-.02em}.pw-iconButton,.pw-smallButton,.pw-groupEdit,.pw-back{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border:0;background:transparent;color:var(--dsw-alias-text-l2);touch-action:manipulation}.pw-iconButton{width:36px;height:36px;border:1px solid transparent;border-radius:9px;font-size:0}.pw-iconButton:hover,.pw-smallButton:hover,.pw-groupEdit:hover,.pw-back:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-smallButton:disabled{opacity:.42;cursor:not-allowed}.pw-iconButton:focus-visible,.pw-smallButton:focus-visible,.pw-groupEdit:focus-visible,.pw-statusButton:focus-visible,.pw-memoryToggle:focus-visible,.pw-rowButton:focus-visible,.pw-primary:focus-visible,.pw-tab:focus-visible,.pw-back:focus-visible,.pw-menuStatus:focus-visible,.pw-archiveAction:focus-visible{outline:2px solid var(--pw-accent);outline-offset:2px}
        .pw-project{padding:14px 16px 10px}.pw-project select{height:40px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);font-weight:500;transition:border-color .16s ease,background .16s ease}.pw-project select:hover,.pw-project select:focus{border-color:var(--pw-accent);outline:0}
        .pw-statuses{margin:0 16px 12px;border:1px solid var(--pw-border);border-radius:10px;background:transparent}.pw-statusButton{min-height:54px;padding:8px 4px;color:var(--pw-muted);font-size:11px;font-weight:600;letter-spacing:.01em;transition:background .16s ease,color .16s ease}.pw-statusButton b{margin-top:2px;font-size:16px;font-variant-numeric:tabular-nums}.pw-statusButton[data-active="true"]{background:color-mix(in srgb,var(--pw-accent) 10%,transparent);color:var(--dsw-alias-text-l1)}
        .pw-memoryToggle{height:38px;margin:0 16px 14px;padding:0 11px;border-color:var(--pw-border);border-radius:10px;background:color-mix(in srgb,var(--pw-accent) 5%,transparent);color:var(--dsw-alias-text-l2);transition:background .16s ease,border-color .16s ease}.pw-memoryToggle:hover{border-color:var(--pw-accent);background:color-mix(in srgb,var(--pw-accent) 10%,transparent)}.pw-memoryLeading{display:inline-flex;min-width:0;align-items:center;gap:7px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.pw-count{min-width:22px;padding:2px 7px;border-radius:999px;background:var(--dsw-alias-button-floating-fill);font-size:11px;font-variant-numeric:tabular-nums}
        .pw-scroll{padding:0 12px 16px}.pw-section{padding-top:10px}.pw-sectionHeader{min-height:32px;margin:0 4px 6px;color:var(--dsw-alias-text-l1);font-size:12px;font-weight:700;letter-spacing:.04em}.pw-smallButton{width:32px;height:32px;border-radius:8px}.pw-divider{margin:14px 4px;border:0;background:var(--pw-border)}
        .pw-groupWrap{position:relative;margin:2px 0}.pw-groupLine{display:flex;align-items:center;border:1px solid transparent;border-radius:10px;transition:background .16s ease,border-color .16s ease}.pw-groupLine:hover{background:var(--dsw-alias-button-floating-hover)}.pw-groupLine[data-selected="true"]{border-color:color-mix(in srgb,var(--pw-accent) 45%,var(--pw-border));background:color-mix(in srgb,var(--pw-accent) 10%,transparent)}.pw-group{min-width:0;min-height:42px;padding:9px 8px 9px 10px;gap:9px;border-radius:9px;color:var(--dsw-alias-text-l2)}.pw-group:hover,.pw-group[data-selected="true"]{background:transparent;outline:0}.pw-groupEdit{width:32px;height:32px;margin-right:4px;border:1px solid transparent;border-radius:8px;color:var(--dsw-alias-text-l2);opacity:1}.pw-groupLine[data-selected="true"] .pw-groupEdit{color:var(--pw-accent)}.pw-dot{width:8px;height:8px;box-shadow:0 0 0 3px color-mix(in srgb,currentColor 10%,transparent)}.pw-dot.active{background:var(--pw-accent);color:var(--pw-accent)}.pw-dot.verify{background:var(--dsw-alias-state-warning-primary,#c97810);color:var(--dsw-alias-state-warning-primary,#c97810)}.pw-dot.complete{background:var(--dsw-alias-state-success-primary,#2c8b57);color:var(--dsw-alias-state-success-primary,#2c8b57)}.pw-groupName{font-weight:600;overflow-wrap:anywhere}.pw-groupTotal{min-width:22px;padding:1px 6px;border-radius:999px;background:var(--dsw-alias-button-floating-fill);color:var(--pw-muted);font-size:11px;text-align:center}
        .pw-createGroup{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;margin:4px 4px 8px;padding:8px;border:1px solid color-mix(in srgb,var(--pw-accent) 36%,var(--pw-border));border-radius:10px;background:var(--dsw-alias-bg-base)}.pw-createGroup input{min-width:0;height:34px;padding:0 9px;border:1px solid var(--pw-border);border-radius:7px;background:transparent;color:var(--dsw-alias-text-l1);font:inherit}.pw-createGroup input:focus{border-color:var(--pw-accent);outline:2px solid color-mix(in srgb,var(--pw-accent) 22%,transparent);outline-offset:1px}.pw-formButton{height:34px;padding:0 10px;border:1px solid var(--pw-border);border-radius:7px;background:transparent;color:var(--dsw-alias-text-l2);font:12px/1 inherit;font-weight:600;cursor:pointer}.pw-formButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-formButton[type="submit"]{border-color:var(--pw-accent);background:var(--pw-accent);color:var(--dsw-alias-bg-base,#fff)}.pw-formButton:disabled{opacity:.45;cursor:not-allowed}.pw-groupMenu{display:grid;gap:8px;margin:4px 4px 8px;padding:10px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base)}.pw-menuLabel{color:var(--pw-muted);font-size:11px;font-weight:700}.pw-statusChoices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}.pw-menuStatus{display:inline-flex;min-width:0;align-items:center;justify-content:center;gap:5px;height:32px;padding:0 5px;border:1px solid var(--pw-border);border-radius:7px;background:transparent;color:var(--dsw-alias-text-l2);font:11px/1 inherit;cursor:pointer}.pw-menuStatus[data-selected="true"]{border-color:var(--pw-accent);background:color-mix(in srgb,var(--pw-accent) 10%,transparent);color:var(--dsw-alias-text-l1)}.pw-menuStatus .pw-dot{width:6px;height:6px;box-shadow:none}.pw-archiveAction{display:flex;align-items:center;justify-content:center;gap:7px;height:34px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 38%,var(--pw-border));border-radius:8px;background:transparent;color:var(--dsw-alias-state-error-primary,#c73a3a);font:12px/1 inherit;font-weight:600;cursor:pointer}.pw-archiveAction:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 9%,transparent)}.pw-archiveAction:disabled{opacity:.48;cursor:not-allowed}
        .pw-session{min-height:38px;padding:8px 10px;gap:9px;border-radius:9px;color:var(--dsw-alias-text-l2);transition:background .16s ease,color .16s ease}.pw-session:hover{background:var(--dsw-alias-button-floating-hover)}.pw-session .pw-dot{width:7px;height:7px;box-shadow:none}.pw-sessionTitle{font-weight:500}.pw-sessionTime{font-size:11px;font-variant-numeric:tabular-nums}.pw-empty{margin:2px 4px;padding:12px 8px;border-left:2px solid var(--pw-border);font-size:12px;line-height:1.6}.pw-footer{padding:12px 16px 16px;border-top:1px solid var(--pw-border)}.pw-primary{height:42px;border-color:var(--pw-accent);border-radius:10px;background:var(--pw-accent);color:var(--dsw-alias-bg-base,#fff);font-size:13px;font-weight:700;transition:filter .16s ease,transform .16s ease}.pw-primary:hover:not(:disabled){filter:brightness(.95)}.pw-primary:active:not(:disabled){transform:scale(.985)}.pw-primary:disabled{opacity:.42}
        .pw-memory{background:var(--pw-surface)}.pw-memoryHeader{min-height:64px;padding:12px 16px;border-bottom:1px solid var(--pw-border)}.pw-back{width:36px;height:36px;border-radius:9px;font-size:0}.pw-memoryTitle{font-size:16px;font-weight:700}.pw-tabs{padding:12px 16px 0;gap:5px}.pw-tab{height:32px;padding:0 4px;border:1px solid transparent;border-radius:8px;font-size:12px;font-weight:600}.pw-tab[data-active="true"]{border-color:var(--pw-border);background:var(--dsw-alias-bg-base)}.pw-memoryBody{padding:14px 16px 16px}.pw-memoryHint{line-height:1.55}.pw-textarea{padding:12px;border-color:var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);line-height:1.55}.pw-textarea:focus{border-color:var(--pw-accent);outline:2px solid color-mix(in srgb,var(--pw-accent) 22%,transparent);outline-offset:1px}.pw-copy{height:38px;border-color:var(--pw-border);border-radius:9px;background:var(--dsw-alias-button-floating-fill);font-weight:600}.pw-copy:hover{background:var(--dsw-alias-button-floating-hover)}
        /* The host renders every sidebar.footer.action entry inside a display:contents [data-slot] anchor, so .pw-sidebarAction is never a DIRECT child of the footer container; the selector must match through the anchor (with a direct-child fallback for hosts that render entries bare). Stacking the container column keeps every footer action visible, one per row, in registration order. */
        [class*="footerActions"]:has(> [data-slot="sidebar.footer.action"]), [class*="footerActions"]:has(> .pw-sidebarAction){flex-direction:column}.pw-sidebarAction{box-sizing:border-box;flex:none;width:calc(100% + 4px);height:42px;display:inline-flex;align-items:center;gap:8px;margin:4px -2px;padding:0 10px 0 8px;overflow:hidden;border:0;border-radius:12px;background:transparent;color:var(--dsw-alias-label-primary,var(--dsw-alias-text-l1));font:inherit;font-size:14px;font-weight:500;line-height:22px;text-align:left;white-space:nowrap;cursor:pointer;transition:background .16s ease}.pw-sidebarAction:hover{background:var(--dsw-alias-button-floating-hover)}.pw-sidebarAction[data-active="true"]{background:var(--dsw-alias-button-floating-hover);font-weight:600}.pw-sidebarAction:focus-visible{outline:2px solid var(--pw-accent);outline-offset:-2px}.pw-sidebarAction[data-wide="false"]{width:36px;height:36px;justify-content:center;gap:0;margin:8px 0 10px;padding:0;border-radius:50%}.pw-sidebarActionLabel{overflow:hidden;text-overflow:ellipsis}.pw-sidebarAction[data-wide="false"] .pw-sidebarActionLabel{display:none}.pw-icon{display:block;flex:0 0 auto}@media (prefers-reduced-motion:reduce){.pw-panel *{transition:none!important}}
      `
      style.textContent += `
        .pw-project{position:relative}.pw-projectPicker{position:relative}.pw-projectTrigger{width:100%;min-height:40px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 11px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l1);font:inherit;font-weight:600;cursor:pointer;transition:border-color .16s ease,background .16s ease}.pw-projectTrigger:hover,.pw-projectTrigger[data-open="true"]{border-color:var(--pw-accent);background:color-mix(in srgb,var(--pw-accent) 5%,var(--dsw-alias-bg-base))}.pw-projectTrigger:focus-visible,.pw-projectOption:focus-visible,.pw-formButton:focus-visible,.pw-confirmArchive:focus-visible,.pw-noticeClose:focus-visible{outline:2px solid var(--pw-accent);outline-offset:2px}.pw-projectName{min-width:0;overflow:hidden;text-align:left;text-overflow:ellipsis;white-space:nowrap}.pw-projectChevron{color:var(--pw-muted);transition:transform .16s ease}.pw-projectTrigger[data-open="true"] .pw-projectChevron{transform:rotate(180deg)}.pw-projectMenu{position:absolute;z-index:4;top:calc(100% + 6px);right:0;left:0;display:grid;gap:3px;max-height:212px;overflow:auto;padding:5px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);box-shadow:0 10px 24px color-mix(in srgb,#0d1117 16%,transparent)}.pw-projectOption{display:flex;min-height:34px;align-items:center;gap:8px;padding:0 8px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-text-l2);font:inherit;text-align:left;cursor:pointer}.pw-projectOption:hover,.pw-projectOption[aria-selected="true"]{background:color-mix(in srgb,var(--pw-accent) 10%,transparent);color:var(--dsw-alias-text-l1)}.pw-projectOption[aria-selected="true"]{font-weight:600}.pw-projectOptionMark{width:6px;height:6px;flex:0 0 auto;border-radius:999px;background:var(--pw-accent)}
        .pw-groupSelect,.pw-groupNameButton{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer}.pw-groupSelect{display:inline-flex;width:14px;height:32px;align-items:center;justify-content:center;padding:0}.pw-groupNameButton{min-width:0;flex:1;padding:0;text-align:left;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-groupNameInput{min-width:0;flex:1;height:30px;padding:0 6px;border:1px solid var(--pw-accent);border-radius:6px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l1);font:inherit;font-weight:600;outline:2px solid color-mix(in srgb,var(--pw-accent) 18%,transparent);outline-offset:1px}
        .pw-archiveConfirm{display:grid;gap:8px;padding:10px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 34%,var(--pw-border));border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 6%,transparent)}.pw-archiveConfirm p{margin:0;color:var(--dsw-alias-text-l2);font-size:12px;line-height:1.55}.pw-confirmActions{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pw-confirmArchive{height:34px;border:1px solid var(--dsw-alias-state-error-primary,#c73a3a);border-radius:7px;background:var(--dsw-alias-state-error-primary,#c73a3a);color:#fff;font:12px/1 inherit;font-weight:700;cursor:pointer}.pw-confirmArchive:disabled{opacity:.48;cursor:not-allowed}.pw-notice{display:flex;align-items:flex-start;gap:8px;margin:0 16px 10px;padding:8px 10px;border:1px solid var(--pw-border);border-radius:8px;background:var(--dsw-alias-button-floating-fill);color:var(--dsw-alias-text-l2);font-size:12px;line-height:1.45}.pw-notice[data-kind="error"]{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 38%,var(--pw-border));color:var(--dsw-alias-state-error-primary,#c73a3a)}.pw-notice[data-kind="success"]{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2c8b57) 38%,var(--pw-border))}.pw-noticeText{min-width:0;flex:1}.pw-noticeClose{width:24px;height:24px;margin:-2px -4px -2px 0;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:inherit;cursor:pointer}.pw-noticeClose:hover{background:var(--dsw-alias-button-floating-hover)}
      `
      document.head.appendChild(style)
    }

    function timeLabel(timestamp, copy) {
      if (!Number.isFinite(timestamp)) return ''
      const delta = Date.now() - timestamp
      if (delta < 60 * 60 * 1000) return copy.justNow
      if (delta < 24 * 60 * 60 * 1000) return copy.hoursAgo(Math.max(1, Math.floor(delta / (60 * 60 * 1000))))
      return copy.daysAgo(Math.max(1, Math.floor(delta / (24 * 60 * 60 * 1000))))
    }

    function useSidebarOffset(collapsed) {
      const panelRef = useRef(null)
      const [left, setLeft] = useState(0)
      useLayoutEffect(() => {
        const panel = panelRef.current
        const overlay = panel?.closest('[data-shell-overlay]')
        const frame = overlay?.parentElement
        const sidebar = frame?.firstElementChild
        const center = sidebar?.nextElementSibling
        if (sidebar === undefined || sidebar === null || center === undefined || center === null) return undefined
        const update = () => { setLeft(sidebar.getBoundingClientRect().width) }
        update()
        const observer = new ResizeObserver(update)
        observer.observe(sidebar)
        const savedPaddingLeft = center.style.paddingLeft
        const savedBoxSizing = center.style.boxSizing
        center.style.boxSizing = 'border-box'
        center.style.paddingLeft = `${collapsed ? 0 : 320}px`
        return () => {
          observer.disconnect()
          center.style.paddingLeft = savedPaddingLeft
          center.style.boxSizing = savedBoxSizing
        }
      }, [collapsed])
      return [panelRef, left]
    }

    function ProjectWorkbench(props) {
      const copy = COPY[useDocumentLanguage()]
      const [data, setData] = useState(loadData)
      const [open, setOpen] = useWorkbenchOpen()
      const collapsed = !open
      const [workspaceId, setWorkspaceId] = useState(undefined)
      const [projectMenuOpen, setProjectMenuOpen] = useState(false)
      const [groupId, setGroupId] = useState(undefined)
      const [statusFilter, setStatusFilter] = useState(undefined)
      const [memoryOpen, setMemoryOpen] = useState(false)
      const [memoryLayer, setMemoryLayer] = useState('summary')
      const [archivingGroupId, setArchivingGroupId] = useState(undefined)
      const [editingGroupId, setEditingGroupId] = useState(undefined)
      const [creatingGroup, setCreatingGroup] = useState(false)
      const [newGroupName, setNewGroupName] = useState('')
      const [renamingGroupId, setRenamingGroupId] = useState(undefined)
      const [renameValue, setRenameValue] = useState('')
      const [confirmingGroupId, setConfirmingGroupId] = useState(undefined)
      const [creatingSession, setCreatingSession] = useState(false)
      const [notice, setNotice] = useState(undefined)
      const groupNameInputRef = useRef(null)
      const renameInputRef = useRef(null)
      const projectPickerRef = useRef(null)
      const [panelRef, left] = useSidebarOffset(collapsed)
      const workspaces = props.useWorkspaces(state => state.items)
      const sessions = props.useSessions(state => state)

      useEffect(insertStyles, [])
      useEffect(() => {
        if (creatingGroup) groupNameInputRef.current?.focus()
      }, [creatingGroup])
      useEffect(() => {
        if (renamingGroupId !== undefined) renameInputRef.current?.focus()
      }, [renamingGroupId])
      useEffect(() => {
        if (!projectMenuOpen) return undefined
        const close = (event) => {
          if (!projectPickerRef.current?.contains(event.target)) setProjectMenuOpen(false)
        }
        window.addEventListener('pointerdown', close)
        return () => { window.removeEventListener('pointerdown', close) }
      }, [projectMenuOpen])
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
      const selectedGroup = visibleGroups.find(group => group.id === groupId)
        ?? visibleGroups[0]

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

      const addGroup = (event) => {
        event.preventDefault()
        if (workspaceId === undefined) return
        const name = newGroupName.trim()
        if (!name) return
        const group = { id: makeId('group'), name, status: 'active', archivedAt: null, sessionIds: [], memory: { summary: '', changes: '', evidence: '' } }
        update(writeProject(data, workspaceId, { groups: [...project.groups, group] }))
        setGroupId(group.id)
        setStatusFilter(undefined)
        setNewGroupName('')
        setCreatingGroup(false)
      }

      const cancelRename = () => {
        setRenamingGroupId(undefined)
        setRenameValue('')
      }

      const saveRename = (group) => {
        const name = renameValue.trim()
        cancelRename()
        if (!name || name === group.name) return
        updateGroup(group.id, current => ({ ...current, name }))
        setNotice({ kind: 'success', text: copy.renamedGroup(name) })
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
        if (selectedGroup.sessionIds.includes(sessions.current)) {
          setNotice({ kind: 'info', text: copy.currentConversationInGroup })
          return
        }
        updateGroup(selectedGroup.id, group => group.sessionIds.includes(sessions.current)
          ? group
          : { ...group, sessionIds: [...group.sessionIds, sessions.current] })
        setNotice({ kind: 'success', text: copy.attachedConversation })
      }

      const createSession = async () => {
        if (workspaceId === undefined || selectedGroup === undefined || creatingSession) return
        setCreatingSession(true)
        setNotice(undefined)
        try {
          const sessionId = await props.onCreateSession(workspaceId)
          updateGroup(selectedGroup.id, group => group.sessionIds.includes(sessionId)
            ? group
            : { ...group, sessionIds: [...group.sessionIds, sessionId] })
        } catch {
          setNotice({ kind: 'error', text: copy.createConversationFailed })
        } finally {
          setCreatingSession(false)
        }
      }

      const updateMemory = (layer, value) => {
        if (selectedGroup === undefined) return
        updateGroup(selectedGroup.id, group => ({ ...group, memory: { ...group.memory, [layer]: value } }))
      }

      const archiveGroup = async (group) => {
        if (archivingGroupId !== undefined) return
        const sessionCount = group.sessionIds.length
        setArchivingGroupId(group.id)
        setNotice(undefined)
        const failures = []
        for (const sessionId of group.sessionIds) {
          try { await props.onArchiveSession(sessionId) } catch { failures.push(sessionId) }
        }
        setArchivingGroupId(undefined)
        if (failures.length > 0) {
          setConfirmingGroupId(undefined)
          setNotice({ kind: 'error', text: copy.archiveFailed(sessionCount - failures.length, failures.length) })
          return
        }
        updateGroup(group.id, current => ({ ...current, archivedAt: Date.now() }))
        if (group.id === selectedGroup?.id) setGroupId(undefined)
        setMemoryOpen(false)
        setEditingGroupId(undefined)
        setRenamingGroupId(undefined)
        setConfirmingGroupId(undefined)
        setNotice({ kind: 'success', text: copy.archivedGroup(group.name, sessionCount) })
      }

      const sessionsInGroup = selectedGroup === undefined ? [] : selectedGroup.sessionIds
        .map(id => sessions.byId[id])
        .filter(Boolean)

      if (collapsed) return null

      const panelStyle = { left: `${left}px` }

      const summaryCount = selectedGroup === undefined ? 0 : memoryCount(selectedGroup.memory)
      const selectedWorkspace = workspaces.find(item => item.workspaceId === workspaceId)
      const projectOptions = workspaces.map(item => h('button', {
        key: item.workspaceId, type: 'button', className: 'pw-projectOption', role: 'option', 'aria-selected': item.workspaceId === workspaceId,
        onClick: () => { setWorkspaceId(item.workspaceId); setGroupId(undefined); setStatusFilter(undefined); setProjectMenuOpen(false) },
      }, item.workspaceId === workspaceId ? h('span', { className: 'pw-projectOptionMark', 'aria-hidden': true }) : null, h('span', { className: 'pw-projectName' }, item.title)))
      const projectMenu = !projectMenuOpen ? null : h('div', {
        id: 'project-workbench-projects', className: 'pw-projectMenu', role: 'listbox', 'aria-label': copy.chooseProject,
      }, workspaces.length === 0 ? h('span', { className: 'pw-empty' }, copy.noWorkspace) : projectOptions)
      const groupRows = visibleGroups.map(group => h('div', { key: group.id, className: 'pw-groupWrap' },
        h('div', { className: 'pw-groupLine', 'data-selected': group.id === selectedGroup?.id },
          h('div', { className: 'pw-group' },
            h('button', {
              type: 'button', className: 'pw-groupSelect', 'aria-label': group.name,
              onClick: () => { setGroupId(group.id); setMemoryOpen(false); setEditingGroupId(undefined); cancelRename(); setConfirmingGroupId(undefined) },
            }, h('span', { className: `pw-dot ${STATUS[group.status].className}` })),
            renamingGroupId === group.id ? h('input', {
              ref: renameInputRef, className: 'pw-groupNameInput', value: renameValue, maxLength: 80, 'aria-label': copy.groupName,
              onChange: event => setRenameValue(event.target.value), onBlur: () => saveRename(group),
              onKeyDown: event => {
                if (event.key === 'Enter') { event.preventDefault(); saveRename(group) }
                if (event.key === 'Escape') { event.preventDefault(); cancelRename() }
              },
            }) : h('button', {
              type: 'button', className: 'pw-groupNameButton', onClick: () => { setGroupId(group.id); setMemoryOpen(false); setEditingGroupId(undefined); cancelRename(); setConfirmingGroupId(undefined) },
            }, group.name),
            h('span', { className: 'pw-groupTotal', 'aria-label': copy.conversationsCount(group.sessionIds.length) }, group.sessionIds.length)),
          h('button', {
            type: 'button', className: 'pw-groupEdit', title: `${copy.editGroup} ${group.name}`, 'aria-label': `${copy.editGroup} ${group.name}`,
            'aria-expanded': editingGroupId === group.id, 'aria-controls': `project-workbench-group-${group.id}`,
            onClick: () => {
              if (editingGroupId === group.id) {
                setEditingGroupId(undefined)
                cancelRename()
                setConfirmingGroupId(undefined)
                return
              }
              setEditingGroupId(group.id)
              setRenamingGroupId(group.id)
              setRenameValue(group.name)
              setConfirmingGroupId(undefined)
            },
          }, h(Icon, { name: 'edit', size: 17 }))),
        editingGroupId === group.id ? h('div', { id: `project-workbench-group-${group.id}`, className: 'pw-groupMenu', role: 'group', 'aria-label': `${group.name}${copy.groupActions}` },
          h('span', { className: 'pw-menuLabel' }, copy.groupStatus),
          h('div', { className: 'pw-statusChoices' }, ...Object.entries(STATUS).map(([key, status]) => h('button', {
            key, type: 'button', className: 'pw-menuStatus', 'data-selected': group.status === key, 'aria-pressed': group.status === key,
            onClick: () => { updateGroup(group.id, current => ({ ...current, status: key })); setEditingGroupId(undefined); setRenamingGroupId(undefined); setConfirmingGroupId(undefined) },
          }, h('span', { className: `pw-dot ${status.className}` }), copy[key]))),
          confirmingGroupId === group.id ? h('div', { className: 'pw-archiveConfirm' },
            h('p', null, copy.archiveDescription(group.sessionIds.length)),
            h('div', { className: 'pw-confirmActions' },
              h('button', { type: 'button', className: 'pw-formButton', disabled: archivingGroupId !== undefined, onClick: () => setConfirmingGroupId(undefined) }, copy.cancel),
              h('button', { type: 'button', className: 'pw-confirmArchive', disabled: archivingGroupId !== undefined, onClick: () => { void archiveGroup(group) } }, archivingGroupId === group.id ? copy.archiving : copy.confirmArchive))) : h('button', {
            type: 'button', className: 'pw-archiveAction', disabled: archivingGroupId !== undefined,
            onClick: () => { setConfirmingGroupId(group.id); setRenamingGroupId(undefined) },
          }, h(Icon, { name: 'archive', size: 16 }), copy.archiveGroup)) : null))
      const sessionRows = sessionsInGroup.map(session => h('button', {
        key: session.id, type: 'button', className: 'pw-rowButton pw-session', onClick: () => openSession(session.id),
      },
      h('span', { className: `pw-dot ${session.running ? 'active' : 'complete'}` }),
      h('span', { className: 'pw-sessionTitle' }, session.displayTitle),
      h('span', { className: 'pw-sessionTime' }, timeLabel(session.updatedAt, copy))))

      const memory = selectedGroup === undefined ? { summary: '', changes: '', evidence: '' } : selectedGroup.memory
      return h('aside', { ref: panelRef, className: 'pw-panel', style: panelStyle, 'aria-label': copy.workbench },
        h('header', { className: 'pw-header' },
          h('div', { className: 'pw-titleBlock' }, h('span', { className: 'pw-title' }, copy.workbench)),
          h('button', { type: 'button', className: 'pw-iconButton', onClick: () => setOpen(false), title: copy.collapseWorkbench, 'aria-label': copy.collapseWorkbench }, h(Icon, { name: 'chevronLeft', size: 18 }))),
        h('div', { className: 'pw-project' },
          h('div', { ref: projectPickerRef, className: 'pw-projectPicker' },
            h('button', {
              type: 'button', className: 'pw-projectTrigger', 'data-open': projectMenuOpen,
              'aria-label': copy.chooseProject, 'aria-haspopup': 'listbox', 'aria-expanded': projectMenuOpen, 'aria-controls': 'project-workbench-projects',
              onClick: () => setProjectMenuOpen(open => !open),
              onKeyDown: event => { if (event.key === 'Escape') setProjectMenuOpen(false); if (event.key === 'ArrowDown') { event.preventDefault(); setProjectMenuOpen(true) } },
            }, h('span', { className: 'pw-projectName' }, selectedWorkspace?.title ?? copy.noWorkspace), h('span', { className: 'pw-projectChevron' }, h(Icon, { name: 'chevronDown', size: 16 }))),
            projectMenu)),
        h('div', { className: 'pw-statuses', role: 'group', 'aria-label': copy.statusOverview },
          ...Object.entries(STATUS).map(([key, status]) => h('button', {
            key, type: 'button', className: 'pw-statusButton', 'data-active': statusFilter === key, 'aria-pressed': statusFilter === key,
            onClick: () => setStatusFilter(current => current === key ? undefined : key),
          }, h('span', null, copy[key]), h('b', null, counts[key])))),
        h('button', { type: 'button', className: 'pw-memoryToggle', onClick: () => setMemoryOpen(true), disabled: selectedGroup === undefined, 'aria-label': copy.groupMemoryDetail },
          h('span', { className: 'pw-memoryLeading' }, h(Icon, { name: 'memory', size: 16 }), copy.groupMemory), h('span', { className: 'pw-count' }, summaryCount)),
        h('main', { className: 'pw-scroll' },
          h('section', { className: 'pw-section' },
            h('div', { className: 'pw-sectionHeader' }, h('span', null, copy.groups),
              h('button', { type: 'button', className: 'pw-smallButton', disabled: workspaceId === undefined, onClick: () => { setCreatingGroup(true); setEditingGroupId(undefined); setRenamingGroupId(undefined) }, title: copy.newGroup, 'aria-label': copy.newGroup }, h(Icon, { name: 'plus', size: 17 }))),
            creatingGroup ? h('form', { className: 'pw-createGroup', onSubmit: addGroup, 'aria-label': copy.createGroup },
              h('input', { ref: groupNameInputRef, value: newGroupName, onChange: event => setNewGroupName(event.target.value), placeholder: copy.groupNamePlaceholder, 'aria-label': copy.groupName, maxLength: 80, onKeyDown: event => { if (event.key === 'Escape') { event.preventDefault(); setCreatingGroup(false); setNewGroupName('') } } }),
              h('button', { type: 'button', className: 'pw-formButton', onClick: () => { setCreatingGroup(false); setNewGroupName('') } }, copy.cancel),
              h('button', { type: 'submit', className: 'pw-formButton', disabled: !newGroupName.trim() }, copy.create)) : null,
            groupRows.length === 0 ? h('p', { className: 'pw-empty' }, workspaceId === undefined ? copy.noWorkspaceHint : copy.noGroupHint) : groupRows),
          h('hr', { className: 'pw-divider' }),
          h('section', { className: 'pw-section' },
            h('div', { className: 'pw-sectionHeader' }, h('span', null, copy.conversations), sessions.current !== undefined && selectedGroup !== undefined
              ? h('button', { type: 'button', className: 'pw-smallButton', onClick: attachCurrent, title: copy.attachConversation, 'aria-label': copy.attachConversation }, h(Icon, { name: 'plus', size: 17 }))
              : null),
            sessionRows.length === 0 ? h('p', { className: 'pw-empty' }, copy.noConversationHint) : sessionRows)),
        notice === undefined ? null : h('div', { className: 'pw-notice', 'data-kind': notice.kind, role: 'status' },
          h('span', { className: 'pw-noticeText' }, notice.text),
          h('button', { type: 'button', className: 'pw-noticeClose', onClick: () => setNotice(undefined), 'aria-label': copy.closeNotice }, h(Icon, { name: 'close', size: 15 }))),
        h('footer', { className: 'pw-footer' }, h('button', {
          type: 'button', className: 'pw-primary', disabled: workspaceId === undefined || selectedGroup === undefined || creatingSession,
          onClick: () => { void createSession() },
        }, creatingSession ? copy.creatingConversation : copy.createConversation)),
        memoryOpen ? h(MemoryPane, {
          memory, layer: memoryLayer, setLayer: setMemoryLayer, onClose: () => setMemoryOpen(false), onChange: updateMemory, copy,
        }) : null)
    }

    function WorkbenchLauncher({ wide }) {
      const copy = COPY[useDocumentLanguage()]
      const [open, setOpen] = useWorkbenchOpen()
      return h('button', {
        type: 'button', className: 'pw-sidebarAction', 'data-wide': wide, 'data-active': open,
        onClick: () => setOpen(!open), 'aria-label': open ? copy.collapseWorkbench : copy.expandWorkbench,
        'aria-pressed': open, 'aria-expanded': open,
      }, h(Icon, { name: 'folder', size: wide ? 16 : 18 }), h('span', { className: 'pw-sidebarActionLabel' }, copy.workbenchNav))
    }

    function MemoryPane({ memory, layer, setLayer, onClose, onChange, copy }) {
      const [copied, setCopied] = useState(false)
      const value = memory[layer]
      const copyLayer = async () => {
        const label = copy[layer] ?? copy.groupMemory
        try {
          await navigator.clipboard.writeText(`${copy.groupMemory} / ${label}\n${value}`)
          setCopied(true)
          window.setTimeout(() => setCopied(false), 1600)
        } catch {
          setCopied(false)
        }
      }
      return h('section', { className: 'pw-memory', 'aria-label': copy.groupMemory },
        h('header', { className: 'pw-memoryHeader' }, h('button', { type: 'button', className: 'pw-back', onClick: onClose, 'aria-label': copy.backToWorkbench }, h(Icon, { name: 'chevronLeft', size: 18 })), h('span', { className: 'pw-memoryTitle' }, copy.groupMemory)),
        h('div', { className: 'pw-tabs', role: 'tablist' }, ...LAYERS.map(key => h('button', {
          key, type: 'button', role: 'tab', className: 'pw-tab', 'data-active': layer === key,
          'aria-selected': layer === key, onClick: () => setLayer(key),
        }, copy[key]))),
        h('div', { className: 'pw-memoryBody' },
          h('p', { className: 'pw-memoryHint' }, layer === 'summary'
            ? copy.memoryHintSummary
            : copy.memoryHintDetail),
          h('textarea', { className: 'pw-textarea', value, placeholder: copy.memoryPlaceholder, onChange: event => onChange(layer, event.target.value) }),
          h('button', { type: 'button', className: 'pw-copy', onClick: () => { void copyLayer() } }, copied ? copy.copied : copy.copyLayer))
      )
    }

    const inject = ['slots', 'sessions', 'workspaces']
    function apply(ctx) {
      // Native sidebar foot action. order: 20 keeps the launcher AFTER the
      // host's default (order 0) entries — it does not force itself to the
      // first seat above Settings. The injected styles above stack the whole
      // footer column, so any earlier registrants (e.g. the Cordis plugin
      // panel) and this launcher each get their own row, top to bottom.
      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'project-workbench',
        order: 20,
      }, WorkbenchLauncher))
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
