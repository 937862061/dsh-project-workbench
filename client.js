/* Browser half of the external Project Workbench bundle. */

window.__ModuleLoader__.load({
  id: 'dsh-project-workbench',
  factory: (require) => {
    const React = require('react')
    const { createElement: h, useEffect, useLayoutEffect, useMemo, useRef, useState } = React
    const STORAGE_KEY = 'dsh-project-workbench.v1'
    const STATE_ENDPOINT = '/project-workbench/state'
    const CREATE_SESSION_ENDPOINT = '/project-workbench/create-session'
    const SESSION_SUMMARY_ENDPOINT = '/project-workbench/session-summary'
    const STATUS = {
      active: { className: 'active' },
      verify: { className: 'verify' },
      complete: { className: 'complete' },
    }
    const LAYERS = ['summary', 'notes']
    const COPY = {
      zh: {
        workbench: '项目工作台', workbenchNav: '项目工作台', chooseProject: '选择项目', noWorkspace: '尚未创建工作区',
        active: '进行中', verify: '待验证', complete: '已完成', statusOverview: '需求状态总览',
        groupMemory: '组记忆', groupMemoryDetail: '组记忆：摘要自动带出', groups: '需求组', conversations: '组内对话',
        unnamedGroup: '未命名需求组', newSession: '新会话', newGroup: '新建需求组', createGroup: '创建需求组', groupName: '需求组名称',
        groupNamePlaceholder: '例如：登录重构', cancel: '取消', create: '创建', editGroup: '编辑需求组', groupActions: '的操作', groupStatus: '进度', archiveGroup: '归档',
        archiveDescription: count => `归档后会同时归档该组的 ${count} 个原生对话，且不会影响其他需求组。`,
        confirmArchive: '确认归档', archiving: '正在归档…', expandWorkbench: '展开项目工作台', collapseWorkbench: '折叠工作台',
        conversationsCount: count => `${count} 个对话`, attachConversation: '加入当前对话', addConversation: '添加对话',
        sessionActions: '会话操作', rename: '重命名', forkSession: '分叉会话', archiveSession: '归档会话',
        renamedSession: name => `已将对话改名为“${name}”。`, forkedSession: name => `已分叉“${name}”，并加入当前需求组。`, archivedSession: name => `已归档“${name}”。`,
        renameSessionFailed: '未能重命名会话。', forkFailed: '未能分叉会话。', archiveSessionFailed: '未能归档该会话。',
        noWorkspaceHint: '先在原生工作区中添加项目。', noGroupHint: '创建一个需求组来管理相关会话。', noConversationHint: '当前组还没有对话。',
        creatingConversation: '正在创建…', createConversation: '新建对话', closeNotice: '关闭',
        currentConversationInGroup: '当前对话已在此需求组中。', attachedConversation: '已将当前对话加入需求组。',
        createConversationFailed: '未能创建组内对话，请检查原生工作区后重试。',
        archiveFailed: (done, failed) => `已归档 ${done} 个对话；${failed} 个对话未能归档。需求组保持未归档，可再次尝试。`,
        archivedGroup: (name, count) => `已归档“${name}”及其 ${count} 个对话。`, renamedGroup: name => `已将需求组改名为“${name}”。`,
        summary: '摘要', notes: '备注', memoryModeLabel: '自动更新摘要', memoryHintAuto: '自动更新：推进需求后自动刷新，并在组内每个会话的第一次对话时带入背景。', memoryHintManual: '手动维护：摘要由你维护，不会被自动更新覆盖。', memoryHintNotes: '手动记录需要长期保留的信息；不会自动带入对话。', memoryPlaceholder: '记录当前需求的关键信息…',
        requirement: '需求', progress: '进展', requirementPlaceholder: '例如：登录模块重构…', progressPlaceholder: '例如：已完成登录改造并通过测试…',
        copyLayer: '复制', copied: '已复制', editLayer: '编辑', doneEditing: '完成', backToWorkbench: '返回工作台', justNow: '刚刚', minutesAgo: count => `${count}分钟`, hoursAgo: count => `${count}小时`, daysAgo: count => `${count}天`, monthsAgo: count => `${count}个月`, yearsAgo: count => `${count}年`,
        removeFromGroup: '移出需求组', removedFromGroup: name => `已将“${name}”移出需求组，可添加到其他需求组。`,
      },
      en: {
        workbench: 'Project Workbench', workbenchNav: 'Workbench', chooseProject: 'Choose project', noWorkspace: 'No workspace yet',
        active: 'In progress', verify: 'Review', complete: 'Completed', statusOverview: 'Requirement status overview',
        groupMemory: 'Group memory', groupMemoryDetail: 'Group memory; the summary is carried in', groups: 'Groups', conversations: 'Chats',
        unnamedGroup: 'Untitled group', newSession: 'New Session', newGroup: 'New group', createGroup: 'Create group', groupName: 'Group name',
        groupNamePlaceholder: 'For example: Sign-in redesign', cancel: 'Cancel', create: 'Create', editGroup: 'Edit group', groupActions: ' actions', groupStatus: 'Status', archiveGroup: 'Archive',
        archiveDescription: count => `Archiving also archives this group's ${count} native conversation${count === 1 ? '' : 's'} without affecting other groups.`,
        confirmArchive: 'Archive', archiving: 'Archiving…', expandWorkbench: 'Expand project workbench', collapseWorkbench: 'Collapse project workbench',
        conversationsCount: count => `${count} conversation${count === 1 ? '' : 's'}`, attachConversation: 'Add current chat', addConversation: 'Add chat',
        sessionActions: 'Session actions', rename: 'Rename', forkSession: 'Fork session', archiveSession: 'Archive session',
        renamedSession: name => `Renamed the conversation to “${name}”.`, forkedSession: name => `Forked “${name}” and added it to this group.`, archivedSession: name => `Archived “${name}”.`,
        renameSessionFailed: 'Could not rename the conversation.', forkFailed: 'Could not fork the conversation.', archiveSessionFailed: 'Could not archive the conversation.',
        noWorkspaceHint: 'Add a project in the native workspace first.', noGroupHint: 'Create a requirement group to organize related conversations.', noConversationHint: 'There are no conversations in this group yet.',
        creatingConversation: 'Creating…', createConversation: 'New chat', closeNotice: 'Dismiss',
        currentConversationInGroup: 'The current conversation is already in this group.', attachedConversation: 'Added the current conversation to the requirement group.',
        createConversationFailed: 'Could not create a group conversation. Check the native workspace and try again.',
        archiveFailed: (done, failed) => `Archived ${done} conversation${done === 1 ? '' : 's'}; ${failed} could not be archived. The requirement group remains available to retry.`,
        archivedGroup: (name, count) => `Archived “${name}” and its ${count} conversation${count === 1 ? '' : 's'}.`, renamedGroup: name => `Renamed the requirement group to “${name}”.`,
        summary: 'Summary', notes: 'Notes', memoryModeLabel: 'Auto-update summary', memoryHintAuto: 'Auto: refreshes after progress and is carried into the first conversation of each group session.', memoryHintManual: 'Manual: you maintain the summary; auto-updates never overwrite it.', memoryHintNotes: 'Manually maintained information that is never carried into conversations.', memoryPlaceholder: 'Record the important details for this requirement…',
        requirement: 'Requirement', progress: 'Progress', requirementPlaceholder: 'For example: Sign-in module redesign…', progressPlaceholder: 'For example: Sign-in rework done and tests pass…',
        copyLayer: 'Copy', copied: 'Copied', editLayer: 'Edit', doneEditing: 'Done', backToWorkbench: 'Back to workbench', justNow: 'now', minutesAgo: count => `${count}min`, hoursAgo: count => `${count}h`, daysAgo: count => `${count}d`, monthsAgo: count => `${count}mo`, yearsAgo: count => `${count}y`,
        removeFromGroup: 'Remove from group', removedFromGroup: name => `Removed “${name}” from the group; it can be added to another group.`,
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
              memoryMode: group.memoryMode === 'manual' ? 'manual' : 'auto',
              memory: {
                summary: typeof group.memory?.summary === 'string' ? group.memory.summary : '',
                notes: typeof group.memory?.notes === 'string' ? group.memory.notes : '',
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
      ellipsis: 'M5 12h.01M12 12h.01M19 12h.01',
      branch: 'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9v3a6 6 0 0 1-6 6',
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
        .pw-panel,.pw-panel *{box-sizing:border-box}.pw-panel{position:absolute;top:0;bottom:0;width:320px;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));border-right:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-text-l1);font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;z-index:1}.pw-header{display:flex;align-items:center;justify-content:space-between;min-height:58px;padding:0 14px 0 18px;border-bottom:1px solid var(--dsw-alias-border-l1)}.pw-title{font-size:16px;font-weight:650;letter-spacing:-.01em}.pw-iconButton,.pw-rowButton,.pw-statusButton,.pw-tab,.pw-primary,.pw-smallButton{font:inherit;color:inherit;cursor:pointer;border:0;background:none}.pw-iconButton{width:32px;height:32px;border-radius:7px;font-size:21px;line-height:1;color:var(--dsw-alias-text-l2)}.pw-iconButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-project{padding:12px 16px 10px}.pw-project select{width:100%;height:36px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:inherit}.pw-statuses{display:grid;grid-template-columns:repeat(3,1fr);margin:0 16px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;background:var(--dsw-alias-bg-base)}.pw-statusButton{padding:9px 5px;color:var(--dsw-alias-text-l2);font-size:12px;border-right:1px solid var(--dsw-alias-border-l1)}.pw-statusButton:last-child{border-right:0}.pw-statusButton b{display:block;color:var(--dsw-alias-text-l1);font-size:15px;line-height:17px}.pw-statusButton[data-active="true"]{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-memoryToggle{margin:0 16px 12px;width:calc(100% - 32px);height:34px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l2);cursor:pointer;font:inherit}.pw-memoryToggle:hover{border-color:var(--dsw-alias-border-l3);color:var(--dsw-alias-text-l1)}.pw-count{min-width:20px;padding:1px 6px;border-radius:10px;background:var(--dsw-alias-button-floating-fill);text-align:center;color:var(--dsw-alias-text-l1)}.pw-scroll{min-height:0;flex:1;overflow:auto;padding:0 16px 14px}.pw-section{padding-top:9px}.pw-sectionHeader{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;color:var(--dsw-alias-text-l1);font-weight:600}.pw-smallButton{padding:2px 5px;border-radius:5px;color:var(--dsw-alias-text-l2);font-size:18px;line-height:18px}.pw-smallButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-group{width:100%;display:flex;align-items:center;gap:8px;padding:9px 8px;border-radius:7px;text-align:left;color:var(--dsw-alias-text-l2)}.pw-group:hover{background:var(--dsw-alias-button-floating-hover)}.pw-group[data-selected="true"]{background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 16%,transparent);outline:1px solid color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 66%,transparent);color:var(--dsw-alias-text-l1)}.pw-dot{width:7px;height:7px;flex:0 0 auto;border-radius:50%;background:var(--dsw-alias-text-l3)}.pw-dot.active{background:#5c9fff}.pw-dot.verify{background:#e7b95c}.pw-dot.complete{background:#57b880}.pw-groupName{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-groupTotal{color:var(--dsw-alias-text-l3);font-variant-numeric:tabular-nums}.pw-divider{height:1px;margin:13px 0;border:0;background:var(--dsw-alias-border-l1)}.pw-session{width:100%;display:flex;align-items:center;gap:8px;padding:8px 7px;border-radius:7px;text-align:left;color:var(--dsw-alias-text-l2)}.pw-session:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-sessionTitle{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-sessionTime{color:var(--dsw-alias-text-l3);font-size:11px;white-space:nowrap}.pw-empty{padding:10px 7px;color:var(--dsw-alias-text-l3);font-size:12px}.pw-footer{padding:13px 16px 16px;border-top:1px solid var(--dsw-alias-border-l1)}.pw-primary{width:100%;height:38px;border:1px solid var(--dsw-alias-accent-primary,#4b98ff);border-radius:8px;color:#a9d0ff;background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 12%,transparent);font-weight:600}.pw-primary:hover{background:color-mix(in srgb,var(--dsw-alias-accent-primary,#4b98ff) 24%,transparent)}.pw-primary:disabled{opacity:.45;cursor:not-allowed}.pw-memory{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill,var(--dsw-alias-bg-base));z-index:2}.pw-memoryHeader{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}.pw-back{width:28px;height:28px;border:0;border-radius:6px;background:none;color:inherit;cursor:pointer;font-size:19px}.pw-back:hover{background:var(--dsw-alias-button-floating-hover)}.pw-memoryTitle{font-size:15px;font-weight:650}.pw-tabs{display:flex;padding:10px 16px 0;gap:4px}.pw-tab{flex:1;padding:7px 3px;border-radius:6px;color:var(--dsw-alias-text-l2);font-size:12px}.pw-tab[data-active="true"]{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-memoryBody{min-height:0;flex:1;display:flex;flex-direction:column;padding:12px 16px 16px}.pw-memoryHint{margin:0 0 9px;color:var(--dsw-alias-text-l3);font-size:12px}.pw-textarea{min-height:0;flex:1;width:100%;resize:none;padding:10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:inherit;font:13px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace}.pw-copy{height:34px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-button-floating-fill);color:var(--dsw-alias-text-l1);cursor:pointer;font:inherit}.pw-copy:hover{background:var(--dsw-alias-button-floating-hover)}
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
        /* Sidebar footer action, styled to match the native footer buttons
           exactly (Cordis plugin panel badge / Settings trigger): 42px row in
           the expanded sidebar, 36px circle in the rail. The host wraps every
           footer action in a display:contents [data-slot] anchor, so the
           stacking rule must select through that anchor; stacking the footer
           column keeps the workbench and the plugin panel each on their own
           row, one per line, above Settings. */
        [class*="footerActions"]:has(> [data-slot="sidebar.footer.action"]){flex-direction:column}.pw-sidebarAction{box-sizing:border-box;flex:none;width:calc(100% + 4px);height:42px;display:inline-flex;align-items:center;gap:8px;margin:4px -2px;padding:0 10px 0 8px;overflow:hidden;border:0;border-radius:12px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:22px;white-space:nowrap;cursor:pointer}.pw-sidebarAction:hover{background:var(--dsw-alias-interactive-bg-hover)}.pw-sidebarAction[data-active="true"]{background:var(--dsw-alias-interactive-bg-hover)}.pw-sidebarAction:focus-visible{outline:2px solid var(--pw-accent);outline-offset:-2px}.pw-sidebarAction[data-wide="false"]{width:36px;height:36px;justify-content:center;gap:0;margin:8px 0 10px;padding:0;border-radius:50%}.pw-sidebarActionLabel{overflow:hidden;text-overflow:ellipsis}.pw-sidebarAction[data-wide="false"] .pw-sidebarActionLabel{display:none}.pw-icon{display:block;flex:0 0 auto}@media (prefers-reduced-motion:reduce){.pw-panel *{transition:none!important}}
      `
      style.textContent += `
        .pw-project{position:relative}.pw-projectPicker{position:relative}.pw-projectTrigger{width:100%;min-height:40px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 11px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l1);font:inherit;font-weight:600;cursor:pointer;transition:border-color .16s ease,background .16s ease}.pw-projectTrigger:hover,.pw-projectTrigger[data-open="true"]{border-color:var(--pw-accent);background:color-mix(in srgb,var(--pw-accent) 5%,var(--dsw-alias-bg-base))}.pw-projectTrigger:focus-visible,.pw-projectOption:focus-visible,.pw-formButton:focus-visible,.pw-confirmArchive:focus-visible,.pw-noticeClose:focus-visible{outline:2px solid var(--pw-accent);outline-offset:2px}.pw-projectName{min-width:0;overflow:hidden;text-align:left;text-overflow:ellipsis;white-space:nowrap}.pw-projectChevron{color:var(--pw-muted);transition:transform .16s ease}.pw-projectTrigger[data-open="true"] .pw-projectChevron{transform:rotate(180deg)}.pw-projectMenu{position:absolute;z-index:4;top:calc(100% + 6px);right:0;left:0;display:grid;gap:3px;max-height:212px;overflow:auto;padding:5px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);box-shadow:0 10px 24px color-mix(in srgb,#0d1117 16%,transparent)}.pw-projectOption{display:flex;min-height:34px;align-items:center;gap:8px;padding:0 8px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-text-l2);font:inherit;text-align:left;cursor:pointer}.pw-projectOption:hover,.pw-projectOption[aria-selected="true"]{background:color-mix(in srgb,var(--pw-accent) 10%,transparent);color:var(--dsw-alias-text-l1)}.pw-projectOption[aria-selected="true"]{font-weight:600}.pw-projectOptionMark{width:6px;height:6px;flex:0 0 auto;border-radius:999px;background:var(--pw-accent)}
        .pw-groupSelect,.pw-groupNameButton{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer}.pw-groupSelect{display:inline-flex;width:14px;height:32px;align-items:center;justify-content:center;padding:0}.pw-groupNameButton{min-width:0;flex:1;padding:0;text-align:left;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-groupNameInput{min-width:0;flex:1;height:30px;padding:0 6px;border:1px solid var(--pw-accent);border-radius:6px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l1);font:inherit;font-weight:600;outline:2px solid color-mix(in srgb,var(--pw-accent) 18%,transparent);outline-offset:1px}
        .pw-archiveConfirm{display:grid;gap:8px;padding:10px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 34%,var(--pw-border));border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 6%,transparent)}.pw-archiveConfirm p{margin:0;color:var(--dsw-alias-text-l2);font-size:12px;line-height:1.55}.pw-confirmActions{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pw-confirmArchive{height:34px;border:1px solid var(--dsw-alias-state-error-primary,#c73a3a);border-radius:7px;background:var(--dsw-alias-state-error-primary,#c73a3a);color:#fff;font:12px/1 inherit;font-weight:700;cursor:pointer}.pw-confirmArchive:disabled{opacity:.48;cursor:not-allowed}.pw-notice{display:flex;align-items:flex-start;gap:8px;margin:0 16px 10px;padding:8px 10px;border:1px solid var(--pw-border);border-radius:8px;background:var(--dsw-alias-button-floating-fill);color:var(--dsw-alias-text-l2);font-size:12px;line-height:1.45}.pw-notice[data-kind="error"]{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#c73a3a) 38%,var(--pw-border));color:var(--dsw-alias-state-error-primary,#c73a3a)}.pw-notice[data-kind="success"]{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2c8b57) 38%,var(--pw-border))}.pw-noticeText{min-width:0;flex:1}.pw-noticeClose{width:24px;height:24px;margin:-2px -4px -2px 0;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:6px;background:transparent;color:inherit;cursor:pointer}.pw-noticeClose:hover{background:var(--dsw-alias-button-floating-hover)}
      `
      style.textContent += `
        /* Running-session indicator: the native sidebar's ongoing pixel chase
           (3x3 matrix, 2px cells lighting up clockwise with a stepped trail). */
        .pw-chase{flex:none;color:var(--dsw-static-deepseek-450,#4176e6)}.pw-chaseCell{fill:currentColor;opacity:.15;animation:pw-chase 1s infinite}@keyframes pw-chase{0%,12.4%{opacity:1}12.5%,24.9%{opacity:.6}25%,37.4%{opacity:.35}37.5%,100%{opacity:.15}}
        .pw-addMenu{display:grid;gap:2px;margin:2px 4px 10px;padding:5px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);box-shadow:0 10px 24px color-mix(in srgb,#0d1117 16%,transparent)}.pw-addOption{display:flex;min-width:0;min-height:32px;align-items:center;gap:8px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-text-l1);font:inherit;text-align:left;cursor:pointer}.pw-addOption:hover{background:var(--dsw-alias-button-floating-hover)}.pw-addOption:disabled{opacity:.45;cursor:not-allowed}.pw-addOptionTitle{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pw-addOptionTime{flex:none;font-size:11px;color:var(--pw-muted);font-variant-numeric:tabular-nums}.pw-addOption:focus-visible,.pw-menuItem:focus-visible{outline:2px solid var(--pw-accent);outline-offset:-2px}
        /* Native-style three-dot session row menu: rename / fork / archive. */
        .pw-sessionWrap{position:relative;display:flex;align-items:stretch;margin:2px 0}.pw-sessionWrap .pw-session{flex:1;min-width:0}.pw-sessionMenuWrap{position:relative;flex:none;display:flex;align-items:center}.pw-sessionMenuButton{flex:none;width:28px;min-height:38px;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--pw-muted);cursor:pointer}.pw-sessionMenuButton:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-sessionMenu{position:absolute;z-index:5;top:calc(100% - 4px);right:0;display:grid;gap:2px;min-width:150px;padding:5px;border:1px solid var(--pw-border);border-radius:10px;background:var(--dsw-alias-bg-base);box-shadow:0 10px 24px color-mix(in srgb,#0d1117 16%,transparent)}.pw-menuItem{display:flex;min-height:32px;align-items:center;gap:8px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-text-l1);font:inherit;text-align:left;cursor:pointer}.pw-menuItem:hover{background:var(--dsw-alias-button-floating-hover)}.pw-sessionRenameInput{min-width:0;flex:1;height:34px;margin:3px 0;padding:0 9px;border:1px solid var(--pw-accent);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l1);font:inherit;outline:2px solid color-mix(in srgb,var(--pw-accent) 18%,transparent);outline-offset:1px}
      `
      style.textContent += `
        /* Formatted memory display: labeled 需求/进展 rows for the summary and
           lightweight markdown for notes. */
        .pw-memoryRich{display:grid;gap:6px;flex:1;min-height:0;overflow:auto;line-height:1.6;color:var(--dsw-alias-text-l1)}.pw-memRow{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border:1px solid var(--pw-border);border-radius:8px;background:var(--dsw-alias-bg-base)}.pw-memLabel{flex:none;margin-top:1px;padding:1px 8px;border-radius:999px;background:color-mix(in srgb,var(--pw-accent) 12%,transparent);color:var(--pw-accent);font-size:11px;font-weight:700;line-height:18px}.pw-memContent{min-width:0;flex:1;overflow-wrap:anywhere;white-space:pre-wrap}.pw-memPara{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}.pw-memPara.pw-memEmpty{color:var(--pw-muted)}.pw-memHeading{margin:2px 0;font-weight:700}.pw-memH1{font-size:15px}.pw-memH2{font-size:14px}.pw-memH3{font-size:13px}.pw-memList{margin:0;padding-left:18px}.pw-memList li{margin:2px 0}.pw-memCode{overflow:auto;padding:8px 10px;border:1px solid var(--pw-border);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-text-l1);font-family:var(--dsh-font-mono,monospace);font-size:12px;line-height:1.5;white-space:pre}.pw-memoryRich code{font-family:var(--dsh-font-mono,monospace);font-size:12px;background:var(--dsw-alias-button-floating-fill);padding:1px 4px;border-radius:4px}.pw-memoryRich strong{font-weight:700}.pw-memoryRich em{font-style:italic}.pw-memoryHint{flex:none;line-height:1.55}.pw-memoryActions{display:flex;flex:none;gap:8px;margin-top:12px}.pw-memoryActions .pw-copy,.pw-memoryActions .pw-edit,.pw-memAction{flex:1;min-width:0;height:38px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 10px;border:1px solid var(--pw-border);border-radius:9px;font:inherit;font-size:13px;font-weight:600;line-height:1;cursor:pointer;transition:background .16s ease;background:transparent;color:var(--dsw-alias-text-l2)}.pw-memAction:hover{background:var(--dsw-alias-button-floating-hover);color:var(--dsw-alias-text-l1)}.pw-memoryMode{display:flex;flex:none;align-items:center;justify-content:space-between;gap:8px}.pw-memoryModeLabel{color:var(--dsw-alias-text-l2);font-size:12px;font-weight:600}.pw-switch{flex:none;position:relative;width:36px;height:20px;padding:0;border:1px solid var(--pw-border);border-radius:999px;background:var(--dsw-alias-button-floating-fill);cursor:pointer;transition:background .16s ease}.pw-switch[data-on="true"]{background:var(--pw-accent);border-color:var(--pw-accent)}.pw-switchKnob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-bg-base,#fff);box-shadow:0 1px 2px color-mix(in srgb,#0d1117 24%,transparent);transition:left .16s ease}.pw-switch[data-on="true"] .pw-switchKnob{left:20px}.pw-memoryRichSummary{display:flex;flex-direction:column;gap:6px}.pw-memoryRichSummary .pw-memRow{flex:0 1 auto;min-height:0;overflow:auto}.pw-memoryRichSummary .pw-memRow[data-label="需求"]{flex:4 1 0}.pw-memoryRichSummary .pw-memRow[data-label="进展"]{flex:6 1 0}
      `
      style.textContent += `
        /* Summary editing: independent 需求 / 进展 editors filling the pane.
           The memory pane stretches over the panel and the two editors split
           the remaining height 4:6 (requirement 4 / progress 6); the notes
           editor fills the same space. */
        .pw-memory{flex:1;min-height:0;display:flex;flex-direction:column}.pw-memoryBody{flex:1;min-height:0;display:flex;flex-direction:column}.pw-summaryEditors{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px}.pw-summaryEditor{display:flex;flex-direction:column;gap:6px;min-height:0}.pw-summaryEditorLabel{flex:none;font-size:11px;font-weight:700;color:var(--pw-muted)}.pw-summaryEditor .pw-textarea{flex:1;min-height:0;resize:none}.pw-summaryRequirement{flex:4}.pw-summaryProgress{flex:6}.pw-singleEditor{flex:1;min-height:0;display:flex;flex-direction:column}.pw-singleEditor .pw-textarea{flex:1;min-height:0;resize:none}
      `
      document.head.appendChild(style)
    }

    // Native session-row relative time buckets (ui-workspace relativeTime):
    // 刚刚 / {n}分钟 / {n}小时 / {n}天 / {n}个月 / {n}年 (en: now / {n}min / {n}h / {n}d / {n}mo / {n}y).
    function timeLabel(timestamp, copy) {
      if (!Number.isFinite(timestamp)) return ''
      const MIN = 60 * 1000
      const HOUR = 3600 * 1000
      const DAY = 86400 * 1000
      const delta = Math.max(0, Date.now() - timestamp)
      if (delta < MIN) return copy.justNow
      if (delta < HOUR) return copy.minutesAgo(Math.floor(delta / MIN))
      if (delta < DAY) return copy.hoursAgo(Math.floor(delta / HOUR))
      if (delta < 30 * DAY) return copy.daysAgo(Math.floor(delta / DAY))
      if (delta < 365 * DAY) return copy.monthsAgo(Math.floor(delta / (30 * DAY)))
      return copy.yearsAgo(Math.floor(delta / (365 * DAY)))
    }

    // Position the workbench column and reserve room in the center column.
    // The sidebar/center/details columns are located as the siblings preceding
    // the shell.overlay in BOTH shells (web AppFrame and desktop advanced
    // frame), so this never depends on guessing the frame's first child.
    function useSidebarOffset(collapsed) {
      const panelRef = useRef(null)
      const [left, setLeft] = useState(0)
      useLayoutEffect(() => {
        const panel = panelRef.current
        const overlay = panel?.closest('[data-shell-overlay]')
        if (overlay === undefined || overlay === null) return undefined
        const details = overlay.previousElementSibling
        const center = details?.previousElementSibling
        const sidebarCell = center?.previousElementSibling
        if (sidebarCell === undefined || sidebarCell === null || center === undefined || center === null) return undefined
        const update = () => {
          const overlayRect = overlay.getBoundingClientRect()
          setLeft(sidebarCell.getBoundingClientRect().right - overlayRect.left)
        }
        update()
        const observer = new ResizeObserver(update)
        observer.observe(sidebarCell)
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
      // Latest committed data for composing sequential mutations in one tick
      // (e.g. attach a conversation and seed memory right after): every write
      // path starts from dataRef.current, never a stale render closure.
      const dataRef = useRef(data)
      dataRef.current = data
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
      const [conversationsAddOpen, setConversationsAddOpen] = useState(false)
      const [sessionMenuId, setSessionMenuId] = useState(undefined)
      const [renamingSessionId, setRenamingSessionId] = useState(undefined)
      const [renameSessionValue, setRenameSessionValue] = useState('')
      const [notice, setNotice] = useState(undefined)
      const groupNameInputRef = useRef(null)
      const renameInputRef = useRef(null)
      const projectPickerRef = useRef(null)
      const conversationsAddRef = useRef(null)
      const sessionMenuRef = useRef(null)
      const renameSessionInputRef = useRef(null)
      const [panelRef, left] = useSidebarOffset(collapsed)
      const workspaces = props.useWorkspaces(state => state.items)
      const archivedSessionIds = props.useWorkspaces(state => state.archivedSessionIds)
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
        if (!conversationsAddOpen) return undefined
        const close = (event) => {
          if (!conversationsAddRef.current?.contains(event.target)) setConversationsAddOpen(false)
        }
        window.addEventListener('pointerdown', close)
        return () => { window.removeEventListener('pointerdown', close) }
      }, [conversationsAddOpen])
      useEffect(() => {
        if (sessionMenuId === undefined) return undefined
        const close = (event) => {
          if (!sessionMenuRef.current?.contains(event.target)) setSessionMenuId(undefined)
        }
        window.addEventListener('pointerdown', close)
        return () => { window.removeEventListener('pointerdown', close) }
      }, [sessionMenuId])
      useEffect(() => {
        if (renamingSessionId !== undefined) renameSessionInputRef.current?.focus()
      }, [renamingSessionId])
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

      // After a group conversation finishes (running -> idle), pull the host's
      // auto-updated group memory so the pane reflects the latest summary.
      const runningSessionIds = useMemo(() => sessions.ids.filter(id => sessions.byId[id]?.running === true), [sessions])
      const wasRunningRef = useRef(new Set())
      useEffect(() => {
        const nowRunning = new Set(runningSessionIds)
        const groupSessionIds = new Set(selectedGroup?.sessionIds ?? [])
        const finished = [...wasRunningRef.current].filter(id => groupSessionIds.has(id) && !nowRunning.has(id))
        wasRunningRef.current = nowRunning
        if (finished.length === 0) return
        void loadRemoteData().then(remote => {
          if (!hasProjects(remote)) return
          setData(remote)
          saveData(remote)
        }).catch(() => {})
      }, [runningSessionIds, selectedGroup])

      const counts = useMemo(() => ({
        active: activeGroups.filter(group => group.status === 'active').length,
        verify: activeGroups.filter(group => group.status === 'verify').length,
        complete: activeGroups.filter(group => group.status === 'complete').length,
      }), [activeGroups])

      const update = (next) => {
        dataRef.current = next
        setData(next)
        saveData(next)
        void saveRemoteData(next).catch(() => {})
      }

      const addGroup = (event) => {
        event.preventDefault()
        if (workspaceId === undefined) return
        const name = newGroupName.trim()
        if (!name) return
        const current = dataRef.current
        const project = projectOf(current, workspaceId)
        const group = { id: makeId('group'), name, status: 'active', archivedAt: null, sessionIds: [], memoryMode: 'auto', memory: { summary: '', notes: '' } }
        update(writeProject(current, workspaceId, { groups: [...project.groups, group] }))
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
        const current = dataRef.current
        const project = projectOf(current, workspaceId)
        update(writeProject(current, workspaceId, {
          groups: project.groups.map(group => group.id === id ? transform(group) : group),
        }))
      }

      const openSession = (id) => { props.onOpenSession(id) }

      // Best-effort memory seeding: when a group has no summary yet, derive an
      // initial one from the first user message of the conversation being
      // attached, so a freshly built group has real content to carry into the
      // next request. Never overwrites a summary the user already wrote. The
      // seed uses the same structured 需求： line the host maintains, so later
      // auto-updates refresh it instead of duplicating it.
      const seedMemoryFromSession = async (group, sessionId) => {
        if (group === undefined || group.memoryMode === 'manual' || group.memory.summary.trim()) return
        try {
          const response = await window.fetch(
            `${SESSION_SUMMARY_ENDPOINT}?sessionId=${encodeURIComponent(sessionId)}`,
            { cache: 'no-store' },
          )
          if (!response.ok) return
          const body = await response.json()
          const summary = typeof body?.summary === 'string' ? body.summary.trim() : ''
          if (!summary) return
          const seeded = `需求：${summary}`
          updateGroup(group.id, current => current.memory.summary.trim()
            ? current
            : { ...current, memory: { ...current.memory, summary: seeded } })
        } catch {
          // Seeding is best-effort; the group stays usable with empty memory.
        }
      }

      const attachSession = (group, sessionId, message) => {
        updateGroup(group.id, current => current.sessionIds.includes(sessionId)
          ? current
          : { ...current, sessionIds: [...current.sessionIds, sessionId] })
        void seedMemoryFromSession(group, sessionId)
        setNotice({ kind: 'success', text: message })
        setConversationsAddOpen(false)
      }

      const addExisting = (sessionId) => {
        if (selectedGroup === undefined) return
        attachSession(selectedGroup, sessionId, copy.attachedConversation)
      }

      // Session ids claimed by ANY requirement group (all projects): the add
      // menu only offers conversations that belong to no group, so a session
      // already attached elsewhere is never offered again.
      const claimedSessionIds = useMemo(() => {
        const claimed = new Set()
        for (const project of Object.values(data.projects)) {
          for (const group of project.groups) {
            for (const id of group.sessionIds) claimed.add(id)
          }
        }
        return claimed
      }, [data])

      // Native New Chat semantics: reuse the workspace's blank session when one
      // exists (blank, not archived, not claimed by any group), so clicking
      // 新建 generates a session right below without minting a new one — a
      // conversation only really exists once a message is sent in it.
      const reusableBlank = useMemo(() => {
        if (workspaceId === undefined) return undefined
        const workspace = workspaces.find(item => item.workspaceId === workspaceId)
        if (workspace === undefined) return undefined
        const archived = new Set(archivedSessionIds)
        return workspace.sessionIds
          .map(id => sessions.byId[id])
          .find(session => session !== undefined && session.blank
            && !claimedSessionIds.has(session.id)
            && !archived.has(session.id))
      }, [workspaceId, workspaces, archivedSessionIds, claimedSessionIds, sessions])

      const createSession = async () => {
        if (workspaceId === undefined || selectedGroup === undefined || creatingSession) return
        setCreatingSession(true)
        setNotice(undefined)
        try {
          const sessionId = reusableBlank !== undefined
            ? reusableBlank.id
            : await props.onCreateSession(workspaceId)
          props.onOpenSession(sessionId)
          const group = selectedGroup
          updateGroup(group.id, current => current.sessionIds.includes(sessionId)
            ? current
            : { ...current, sessionIds: [...current.sessionIds, sessionId] })
          void seedMemoryFromSession(group, sessionId)
          setConversationsAddOpen(false)
        } catch {
          setNotice({ kind: 'error', text: copy.createConversationFailed })
        } finally {
          setCreatingSession(false)
        }
      }

      // Unclaimed, non-archived sessions of the current workspace — the add
      // menu's "existing conversations" entries (first entry is 新建).
      const candidateSessions = useMemo(() => {
        if (selectedGroup === undefined || workspaceId === undefined) return []
        const workspace = workspaces.find(item => item.workspaceId === workspaceId)
        if (workspace === undefined) return []
        const archived = new Set(archivedSessionIds)
        // Real conversations only: the workspace blank New Session placeholder
        // is not an existing conversation (native keeps it list-hidden except
        // as the selected row), so it is never offered or attached via add.
        return workspace.sessionIds
          .map(id => sessions.byId[id])
          .filter(session => session !== undefined
            && !session.blank
            && !claimedSessionIds.has(session.id)
            && !archived.has(session.id))
          .sort((a, b) => b.updatedAt - a.updatedAt)
      }, [selectedGroup, workspaceId, workspaces, archivedSessionIds, claimedSessionIds, sessions])

      // ---- Native-style session row actions: rename / fork / archive ----

      const startRenameSession = (session) => {
        setSessionMenuId(undefined)
        setRenamingSessionId(session.id)
        setRenameSessionValue(session.displayTitle)
      }

      const cancelRenameSession = () => {
        setRenamingSessionId(undefined)
        setRenameSessionValue('')
      }

      const saveRenameSession = async (session) => {
        const title = renameSessionValue.trim()
        cancelRenameSession()
        if (!title || title === session.displayTitle) return
        try {
          await props.onRenameSession(session.id, title)
          setNotice({ kind: 'success', text: copy.renamedSession(title) })
        } catch {
          setNotice({ kind: 'error', text: copy.renameSessionFailed })
        }
      }

      const forkSession = async (session) => {
        setSessionMenuId(undefined)
        try {
          const childId = await props.onForkSession(session.id)
          props.onOpenSession(childId)
          const group = selectedGroup
          if (group !== undefined) {
            updateGroup(group.id, current => current.sessionIds.includes(childId)
              ? current
              : { ...current, sessionIds: [...current.sessionIds, childId] })
            void seedMemoryFromSession(group, childId)
          }
          setNotice({ kind: 'success', text: copy.forkedSession(session.displayTitle) })
        } catch {
          setNotice({ kind: 'error', text: copy.forkFailed })
        }
      }

      const archiveOneSession = async (session) => {
        setSessionMenuId(undefined)
        try {
          await props.onArchiveSession(session.id)
          const group = selectedGroup
          if (group !== undefined) {
            updateGroup(group.id, current => current.sessionIds.includes(session.id)
              ? { ...current, sessionIds: current.sessionIds.filter(id => id !== session.id) }
              : current)
          }
          setNotice({ kind: 'success', text: copy.archivedSession(session.displayTitle) })
        } catch {
          setNotice({ kind: 'error', text: copy.archiveSessionFailed })
        }
      }

      // Remove the conversation from this group WITHOUT archiving it, so it
      // becomes unclaimed and can be added to another requirement group.
      const removeFromGroup = (session) => {
        setSessionMenuId(undefined)
        const group = selectedGroup
        if (group === undefined) return
        updateGroup(group.id, current => current.sessionIds.includes(session.id)
          ? { ...current, sessionIds: current.sessionIds.filter(id => id !== session.id) }
          : current)
        setNotice({ kind: 'success', text: copy.removedFromGroup(session.displayTitle) })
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

      // The sidebar entry is the native footer action (WorkbenchLauncher),
      // styled identically to the plugin panel and Settings buttons; the
      // panel itself only renders while expanded.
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
      // Blank rows are the provisional New Session placeholder; show the
      // localized label instead of the stored (project-derived) title.
      const sessionTitle = (session) => session.blank ? copy.newSession : session.displayTitle
      const sessionStatusIndicator = (session) => session.running
        ? h('svg', { className: 'pw-chase', width: 10, height: 10, viewBox: '0 0 10 10', shapeRendering: 'crispEdges', 'aria-hidden': true },
          ...[[0, 0], [4, 0], [8, 0], [8, 4], [8, 8], [4, 8], [0, 8], [0, 4]].map(([x, y], index) => h('rect', {
            key: `${x}-${y}`, className: 'pw-chaseCell', x, y, width: 2, height: 2,
            style: { animationDelay: `${(index - 8) * 125}ms` },
          })))
        : h('span', { className: 'pw-dot complete' })
      const sessionRowActions = (session) => h('div', {
        ref: sessionMenuId === session.id ? sessionMenuRef : null, className: 'pw-sessionMenuWrap',
      },
      h('button', {
        type: 'button', className: 'pw-sessionMenuButton', 'aria-label': `${copy.sessionActions} ${sessionTitle(session)}`,
        'aria-expanded': sessionMenuId === session.id, 'aria-haspopup': 'menu',
        onClick: (event) => { event.stopPropagation(); setSessionMenuId(current => current === session.id ? undefined : session.id) },
      }, h(Icon, { name: 'ellipsis', size: 16 })),
      sessionMenuId === session.id ? h('div', { className: 'pw-sessionMenu', role: 'menu', 'aria-label': copy.sessionActions },
        !session.blank ? h('button', { type: 'button', role: 'menuitem', className: 'pw-menuItem', onClick: () => startRenameSession(session) }, h(Icon, { name: 'edit', size: 15 }), copy.rename) : null,
        !session.blank ? h('button', { type: 'button', role: 'menuitem', className: 'pw-menuItem', onClick: () => { void forkSession(session) } }, h(Icon, { name: 'branch', size: 15 }), copy.forkSession) : null,
        !session.blank ? h('button', { type: 'button', role: 'menuitem', className: 'pw-menuItem', onClick: () => { void archiveOneSession(session) } }, h(Icon, { name: 'archive', size: 15 }), copy.archiveSession) : null,
        h('button', { type: 'button', role: 'menuitem', className: 'pw-menuItem', onClick: () => removeFromGroup(session) }, h(Icon, { name: 'close', size: 15 }), copy.removeFromGroup)) : null)
      const sessionRows = sessionsInGroup.map(session => renamingSessionId === session.id
        ? h('div', { key: session.id, className: 'pw-sessionWrap' },
          h('input', {
            ref: renameSessionInputRef, className: 'pw-sessionRenameInput', value: renameSessionValue, maxLength: 80, 'aria-label': copy.rename,
            onChange: event => setRenameSessionValue(event.target.value), onBlur: () => { void saveRenameSession(session) },
            onKeyDown: event => {
              if (event.key === 'Enter') { event.preventDefault(); void saveRenameSession(session) }
              if (event.key === 'Escape') { event.preventDefault(); cancelRenameSession() }
            },
          }))
        : h('div', { key: session.id, className: 'pw-sessionWrap' },
          h('button', {
            type: 'button', className: 'pw-rowButton pw-session', onClick: () => openSession(session.id),
          },
          sessionStatusIndicator(session),
          h('span', { className: 'pw-sessionTitle' }, sessionTitle(session)),
          // Blank conversations (no message sent yet) show no timestamp, like native.
          !session.blank ? h('span', { className: 'pw-sessionTime' }, timeLabel(session.updatedAt, copy)) : null),
          sessionRowActions(session)))

      const memory = selectedGroup === undefined ? { summary: '', notes: '' } : selectedGroup.memory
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
            h('div', { className: 'pw-sectionHeader' }, h('span', null, copy.conversations), selectedGroup !== undefined
              ? h('button', { type: 'button', className: 'pw-smallButton', onClick: () => setConversationsAddOpen(value => !value), 'aria-expanded': conversationsAddOpen, title: copy.addConversation, 'aria-label': copy.addConversation }, h(Icon, { name: 'plus', size: 17 }))
              : null),
            conversationsAddOpen && selectedGroup !== undefined ? h('div', { ref: conversationsAddRef, className: 'pw-addMenu', role: 'menu', 'aria-label': copy.addConversation },
              h('button', { type: 'button', role: 'menuitem', className: 'pw-addOption', disabled: creatingSession, onClick: () => { void createSession() } },
                h(Icon, { name: 'plus', size: 15 }), copy.createConversation),
              ...candidateSessions.map(session => h('button', {
                key: session.id, type: 'button', role: 'menuitem', className: 'pw-addOption', onClick: () => addExisting(session.id),
              }, h(Icon, { name: 'folder', size: 15 }), h('span', { className: 'pw-addOptionTitle' }, session.displayTitle),
              h('span', { className: 'pw-addOptionTime' }, timeLabel(session.updatedAt, copy))))) : null,
            sessionRows.length === 0 ? h('p', { className: 'pw-empty' }, copy.noConversationHint) : sessionRows)),
        notice === undefined ? null : h('div', { className: 'pw-notice', 'data-kind': notice.kind, role: 'status' },
          h('span', { className: 'pw-noticeText' }, notice.text),
          h('button', { type: 'button', className: 'pw-noticeClose', onClick: () => setNotice(undefined), 'aria-label': copy.closeNotice }, h(Icon, { name: 'close', size: 15 }))),
        h('footer', { className: 'pw-footer' }, h('button', {
          type: 'button', className: 'pw-primary', disabled: workspaceId === undefined || selectedGroup === undefined || creatingSession,
          onClick: () => { void createSession() },
        }, creatingSession ? copy.creatingConversation : copy.createConversation)),
        memoryOpen ? h(MemoryPane, {
          memory, memoryMode: selectedGroup?.memoryMode ?? 'auto', onMemoryModeChange: (mode) => {
            if (selectedGroup === undefined) return
            updateGroup(selectedGroup.id, current => ({ ...current, memoryMode: mode }))
          }, layer: memoryLayer, setLayer: setMemoryLayer, onClose: () => setMemoryOpen(false), onChange: updateMemory, copy,
        }) : null)
    }

    // Native sidebar footer action, visually identical to the plugin panel and
    // Settings buttons (42px row expanded / 36px rail circle). order: 20 keeps
    // it after the host's default (order 0) entries, and the injected stacking
    // rule gives the workbench and the plugin panel each their own row.
    function WorkbenchLauncher({ wide }) {
      const copy = COPY[useDocumentLanguage()]
      const [open, setOpen] = useWorkbenchOpen()
      // Inject styles from the launcher too: the footer button must render
      // styled even if the overlay panel has not mounted yet.
      useEffect(insertStyles, [])
      return h('button', {
        type: 'button', className: 'pw-sidebarAction', 'data-wide': wide, 'data-active': open,
        onClick: () => setOpen(!open), 'aria-label': open ? copy.collapseWorkbench : copy.expandWorkbench,
        'aria-pressed': open, 'aria-expanded': open,
      }, h(Icon, { name: 'folder', size: wide ? 16 : 18 }), h('span', { className: 'pw-sidebarActionLabel' }, copy.workbenchNav))
    }

    // ---- Lightweight rich-text rendering for the memory layers ----
    // Self-contained (no ui-primitives dependency): **bold**, *italic*,
    // `inline code`, ``` code fences ```, #/# #/# # # headings, - / 1. lists.

    // Inline markup on one text run; returns a string when there is none.
    function inlineMarkup(text, keyPrefix) {
      const pattern = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g
      const parts = []
      let last = 0
      let match = null
      let index = 0
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > last) parts.push(text.slice(last, match.index))
        const token = match[0]
        if (token.startsWith('**')) parts.push(h('strong', { key: `${keyPrefix}-s${index++}` }, token.slice(2, -2)))
        else if (token.startsWith('`')) parts.push(h('code', { key: `${keyPrefix}-c${index++}` }, token.slice(1, -1)))
        else parts.push(h('em', { key: `${keyPrefix}-e${index++}` }, token.slice(1, -1)))
        last = match.index + token.length
      }
      if (last < text.length) parts.push(text.slice(last))
      if (parts.length === 0) return ''
      if (parts.length === 1 && typeof parts[0] === 'string') return parts[0]
      return h(React.Fragment, { key: keyPrefix }, ...parts)
    }

    // Block-level rendering of free-form text (notes and summary extras).
    function renderRichLines(text) {
      const blocks = []
      const lines = String(text ?? '').split('\n')
      let listType = null
      let listItems = []
      const flushList = () => {
        if (listType === null) return
        blocks.push(h(listType === 'ul' ? 'ul' : 'ol', { className: 'pw-memList', key: `pw-mem-list-${blocks.length}` },
          ...listItems.map((item, itemIndex) => h('li', { key: itemIndex }, item))))
        listType = null
        listItems = []
      }
      let index = 0
      while (index < lines.length) {
        const line = lines[index]
        const trimmed = line.trim()
        if (trimmed.startsWith('```')) {
          flushList()
          const code = []
          index += 1
          while (index < lines.length && !lines[index].trim().startsWith('```')) { code.push(lines[index]); index += 1 }
          index += 1
          blocks.push(h('pre', { className: 'pw-memCode', key: `pw-mem-code-${blocks.length}` }, h('code', null, code.join('\n'))))
          continue
        }
        const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed)
        if (heading !== null) {
          flushList()
          blocks.push(h('div', { className: `pw-memHeading pw-memH${heading[1].length}`, key: `pw-mem-h-${blocks.length}` },
            inlineMarkup(heading[2], `pw-mem-h-${blocks.length}`)))
          index += 1
          continue
        }
        const bullet = /^[-*]\s+(.*)$/.exec(trimmed)
        const numbered = /^\d+[.)]\s+(.*)$/.exec(trimmed)
        if (bullet !== null || numbered !== null) {
          const type = bullet !== null ? 'ul' : 'ol'
          if (listType !== type) flushList()
          listType = type
          listItems.push(inlineMarkup((bullet ?? numbered)[1], `pw-mem-li-${index}`))
          index += 1
          continue
        }
        flushList()
        if (!trimmed) { index += 1; continue }
        blocks.push(h('p', { className: 'pw-memPara', key: `pw-mem-p-${blocks.length}` }, inlineMarkup(line, `pw-mem-p-${blocks.length}`)))
        index += 1
      }
      flushList()
      if (blocks.length === 0) blocks.push(h('p', { className: 'pw-memPara pw-memEmpty', key: 'pw-mem-empty' }, '—'))
      return blocks
    }

    // The auto-maintained summary is structured (需求：… / 进展：…): render those
    // labels as rows whose content keeps every following line inside the same
    // box (multi-line progress stays under its 进展 label), everything else as
    // rich paragraphs.
    function renderSummary(text) {
      const rows = []
      const extra = []
      let current = null
      let rowIndex = 0
      const flush = () => {
        if (current === null) return
        rows.push(h('div', { className: 'pw-memRow', 'data-label': current.label, key: `pw-mem-row-${rowIndex}` },
          h('span', { className: 'pw-memLabel' }, current.label),
          h('span', { className: 'pw-memContent' }, inlineMarkup(current.lines.join('\n'), `pw-mem-row-${rowIndex}`))))
        rowIndex += 1
        current = null
      }
      for (const line of String(text ?? '').split('\n')) {
        const structured = /^(需求|进展)：\s*(.*)$/.exec(line)
        if (structured !== null) {
          flush()
          current = { label: structured[1], lines: [structured[2]] }
        } else if (current !== null && line.trim()) {
          current.lines.push(line.trim())
        } else if (current === null && line.trim()) {
          extra.push(line)
        }
      }
      flush()
      const nodes = [...rows]
      if (extra.length > 0) nodes.push(...renderRichLines(extra.join('\n')))
      if (nodes.length === 0) nodes.push(h('p', { className: 'pw-memPara pw-memEmpty', key: 'pw-mem-empty' }, '—'))
      return nodes
    }

    // The summary is edited as two INDEPENDENT parts (需求 / 进展), each in its
    // own editor filling 4:6 of the pane. splitSummary pulls the first
    // 需求/进展 pair out of the stored digest and keeps any remaining lines, so
    // re-joining round-trips without losing content. An unstructured (manual)
    // summary lives whole in the requirement box and is saved verbatim — editing
    // never invents labels.
    function splitSummary(text) {
      const lines = String(text ?? '').split('\n')
      let requirement = ''
      let progress = ''
      let structured = false
      const extra = []
      for (const line of lines) {
        const match = /^(需求|进展)：\s*(.*)$/.exec(line)
        if (match === null) {
          if (line.trim() !== '') extra.push(line)
          continue
        }
        structured = true
        if (match[1] === '需求' && requirement === '') requirement = match[2].trim()
        else if (match[1] === '进展' && progress === '') progress = match[2].trim()
        else extra.push(line)
      }
      if (!structured && extra.length > 0) {
        requirement = extra.join('\n')
        extra.length = 0
      }
      return { requirement, progress, extra, structured }
    }

    function joinSummary(parts) {
      const { requirement, progress, extra, structured } = parts
      const req = requirement.trim()
      const pro = progress.trim()
      if (!structured && pro === '') return req
      const lines = []
      if (req !== '') lines.push(`需求：${req}`)
      if (pro !== '') lines.push(`进展：${pro}`)
      lines.push(...extra)
      return lines.join('\n')
    }

    function MemoryPane({ memory, memoryMode, onMemoryModeChange, layer, setLayer, onClose, onChange, copy }) {
      const [copied, setCopied] = useState(false)
      const [editing, setEditing] = useState(false)
      const value = memory[layer] ?? ''
      const summaryParts = splitSummary(value)
      const stopEditing = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          setEditing(false)
        }
      }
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
          'aria-selected': layer === key, onClick: () => { setLayer(key); setEditing(false) },
        }, copy[key]))),
        h('div', { className: 'pw-memoryBody' },
          layer === 'summary' ? h('div', { className: 'pw-memoryMode' },
            h('span', { className: 'pw-memoryModeLabel' }, copy.memoryModeLabel),
            h('button', {
              type: 'button', role: 'switch', className: 'pw-switch', 'data-on': memoryMode === 'auto',
              'aria-checked': memoryMode === 'auto', 'aria-label': copy.memoryModeLabel,
              onClick: () => onMemoryModeChange(memoryMode === 'auto' ? 'manual' : 'auto'),
            }, h('span', { className: 'pw-switchKnob', 'aria-hidden': true }))) : null,
          h('p', { className: 'pw-memoryHint' }, layer === 'summary'
            ? (memoryMode === 'manual' ? copy.memoryHintManual : copy.memoryHintAuto)
            : copy.memoryHintNotes),
          editing
            ? (layer === 'summary'
              // The summary edits as two independent parts in place, filling
              // 4:6 of the pane (需求 4 / 进展 6), each saving on input.
              ? h('div', { className: 'pw-summaryEditors', 'aria-label': copy.summary },
                h('label', { className: 'pw-summaryEditor pw-summaryRequirement' },
                  h('span', { className: 'pw-summaryEditorLabel' }, copy.requirement),
                  h('textarea', {
                    className: 'pw-textarea', value: summaryParts.requirement, placeholder: copy.requirementPlaceholder, autoFocus: true,
                    onChange: event => onChange(layer, joinSummary({ ...summaryParts, requirement: event.target.value })),
                    onKeyDown: stopEditing,
                  })),
                h('label', { className: 'pw-summaryEditor pw-summaryProgress' },
                  h('span', { className: 'pw-summaryEditorLabel' }, copy.progress),
                  h('textarea', {
                    className: 'pw-textarea', value: summaryParts.progress, placeholder: copy.progressPlaceholder,
                    onChange: event => onChange(layer, joinSummary({ ...summaryParts, progress: event.target.value })),
                    onKeyDown: stopEditing,
                  })))
              : h('div', { className: 'pw-singleEditor' },
                h('textarea', {
                  className: 'pw-textarea', value, placeholder: copy.memoryPlaceholder, autoFocus: true,
                  onChange: event => onChange(layer, event.target.value),
                  onKeyDown: stopEditing,
                })))
            : h('div', { className: layer === 'summary' ? 'pw-memoryRich pw-memoryRichSummary' : 'pw-memoryRich', 'data-layer': layer },
              layer === 'summary' ? renderSummary(value) : renderRichLines(value)),
          h('div', { className: 'pw-memoryActions' },
            h('button', { type: 'button', className: 'pw-copy pw-memAction', onClick: () => { void copyLayer() } },
              copied ? copy.copied : copy.copyLayer),
            h('button', { type: 'button', className: 'pw-edit pw-memAction', onClick: () => setEditing(current => !current) },
              editing ? copy.doneEditing : copy.editLayer)))
      )
    }

    const inject = ['slots', 'sessions', 'workspaces']

    function apply(ctx) {
      // Mint a fresh session through the host route (the gateway's session.create
      // never reuses a blank one — unlike workspaces.connectWorkspace). The host
      // publishes the new session through the ordinary session/created frame, so
      // the browser learns it via the sessions list feed.
      async function createHostSession(workspaceId) {
        const response = await window.fetch(CREATE_SESSION_ENDPOINT, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ workspaceId }),
        })
        if (!response.ok) {
          const body = await response.json().catch(() => null)
          throw new Error(typeof body?.error === 'string' ? body.error : `创建会话失败：${response.status}`)
        }
        const body = await response.json()
        if (typeof body?.sessionId !== 'string') throw new Error('创建会话失败：无效的宿主响应')
        return body.sessionId
      }

      // Bound wait for a freshly created session to enter the sessions list
      // (the host frame arrives asynchronously after session/created).
      function waitForSession(sessionId, timeoutMs = 8000) {
        return new Promise((resolve, reject) => {
          const list = ctx.sessions.list
          if (list.getSnapshot().byId[sessionId] !== undefined) { resolve(); return }
          let settled = false
          let unsubscribe = () => {}
          const timer = window.setTimeout(() => {
            if (settled) return
            settled = true
            unsubscribe()
            reject(new Error('等待新会话就绪超时'))
          }, timeoutMs)
          unsubscribe = list.subscribe(() => {
            if (settled || list.getSnapshot().byId[sessionId] === undefined) return
            settled = true
            window.clearTimeout(timer)
            unsubscribe()
            resolve()
          })
        })
      }

      // Sidebar footer action, unified with the plugin panel and Settings:
      // order 20 places it after the host's default (order 0) entries, and
      // the injected styles stack the footer column so every entry gets its
      // own row, top to bottom, above Settings.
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
            // Mint a fresh session only (the component opens it after deciding
            // whether a reusable workspace blank already exists).
            const sessionId = await createHostSession(workspaceId)
            await waitForSession(sessionId)
            return sessionId
          },
          onRenameSession: async (sessionId, title) => {
            // Same verb as the native row menu: rename is a per-session verb
            // on the session face, resolved through the sessions binding.
            const session = ctx.sessions.binding(sessionId)?.session
            if (session === undefined) throw new Error(`unknown session "${sessionId}"`)
            const result = await session.rename(title)
            if (!result.ok) throw new Error(result.error.message)
          },
          onForkSession: async sessionId => {
            // Same verb as the native row menu: fork at the last completed
            // turn with an inherited title; the child lands in the list.
            return ctx.sessions.fork({ sessionId, increaseTitle: true })
          },
          onArchiveSession: async sessionId => { await ctx.workspaces.archiveSession(sessionId) },
        }),
      }, ProjectWorkbench))
    }

    return { inject, apply }
  },
})
