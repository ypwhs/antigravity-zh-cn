// ==UserScript==
// @name         Antigravity 界面汉化
// @namespace    https://antigravity.google.com/
// @version      1.4.3
// @description  将 Antigravity 网页端（含远程控制 iframe）界面即时翻译为简体中文，纯本地词典无网络请求
// @homepageURL  https://github.com/ypwhs/antigravity-zh-cn
// @supportURL   https://github.com/ypwhs/antigravity-zh-cn/issues
// @downloadURL  https://raw.githubusercontent.com/ypwhs/antigravity-zh-cn/main/antigravity-zh-cn.user.js
// @updateURL    https://raw.githubusercontent.com/ypwhs/antigravity-zh-cn/main/antigravity-zh-cn.user.js
// @match        https://antigravity.google.com/*
// @match        https://antigravity.google/*
// @match        https://antigravity.static.usercontent.goog/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    const SKIP_TAGS = new Set([
        'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA',
        'CODE', 'PRE', 'KBD', 'SAMP',
        'SVG', 'MATH', 'CANVAS', 'IFRAME', 'OBJECT', 'EMBED'
    ]);

    const SKIP_SELECTOR = [
        '[contenteditable="true"]',
        '.notranslate',
        '[translate="no"]',
        '.monaco-editor',
        '.cm-editor',
        '[data-ag-zh-ui="true"]',
        '.material-icons',
        '.material-icons-outlined',
        '.material-icons-round',
        '.material-icons-sharp',
        '.material-symbols-outlined',
        '.material-symbols-rounded',
        '.material-symbols-sharp',
        '.google-symbols',
        '.codicon'
    ].join(',');

    const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label'];
    const ALLOW_LOWERCASE_SINGLE = new Set(['including']);

    const EXACT_DICT = {
        // 外层页面（antigravity.google.com）
        'skip to main content': '跳到主要内容',
        'connecting to instance...': '正在连接实例...',
        'connected to instance': '已连接实例',
        'disconnected from instance': '已与实例断开连接',
        'reconnecting to instance...': '正在重新连接实例...',
        'connection lost': '连接已断开',
        'send feedback': '意见反馈',
        'give feedback': '意见反馈',
        'provide feedback': '意见反馈',
        'download desktop app': '下载桌面应用',
        'google antigravity': 'Google Antigravity',

        // 侧边栏与主导航
        'sidebar': '侧边栏',
        'toggle sidebar': '切换侧边栏',
        'toggle side panel': '切换右侧面板',
        'toggle overview panel': '切换概览面板',
        'toggle maximize side panel': '最大化/还原右侧面板',
        'new conversation': '新建对话',
        'new conversation in project': '在项目中新建对话',
        'new conversation in workspace': '在工作区中新建对话',
        'search conversations': '搜索对话',
        'search conversations...': '搜索对话...',
        'search for conversations...': '搜索对话...',
        'customizations': '自定义配置',
        'projects': '项目',
        'project': '项目',
        'workspaces': '工作区',
        'workspace': '工作区',
        'add workspace': '添加工作区',
        'create new project': '新建项目',
        'create project': '新建项目',
        'project options': '项目选项',
        'display options': '显示选项',
        'archive conversation': '归档对话',
        'unarchive conversation': '取消归档对话',
        'pin conversation': '固定对话',
        'unpin conversation': '取消固定对话',
        'rename conversation': '重命名对话',
        'delete conversation': '删除对话',
        'pin this conversation': '固定此对话',
        'unpin this conversation': '取消固定此对话',
        'archive this conversation': '归档当前对话',
        'rename this conversation': '重命名此对话',
        'archive project': '归档项目',
        'archive workspace': '归档工作区',
        'more options': '更多选项',
        'more actions': '更多操作',
        'settings': '设置',
        'breadcrumb': '面包屑导航',
        'opens the new conversation screen for this project': '打开该项目的新建对话界面',
        'edits the conversation title': '编辑对话标题',
        'not in project': '未归属项目',
        'conversations': '对话',
        'conversation': '对话',
        'recent conversations': '最近对话',
        'pinned conversations': '已固定对话',
        'untitled conversation': '未命名对话',

        // 显示选项与排序筛选菜单
        'group by': '分组方式',
        'sort conversations': '对话排序',
        'sort projects': '项目排序',
        'sort workspaces': '工作区排序',
        'sort by': '排序方式',
        'last updated': '最近更新',
        'last prompt': '最近提问',
        'last activity': '最近活动',
        'custom order': '自定义顺序',
        'manual order': '手动顺序',
        'only unread': '仅未读',
        'only archived': '仅已归档',
        'only automations': '仅自动化',
        'display': '显示项',
        'subtitles': '副标题',
        'decorations': '状态标记',
        'auto pin': '自动固定',
        'archived only': '仅看已归档',
        'mark all as read': '全部标为已读',
        'mark this conversation as read': '标为已读',
        'mark this conversation as unread': '标为未读',
        'show archived': '显示已归档',
        'hide archived': '隐藏已归档',
        'expand all': '全部展开',
        'collapse all': '全部折叠',
        'expand all folders': '展开全部文件夹',
        'collapse all folders': '折叠全部文件夹',

        // 输入区与欢迎页
        'announcements and tips': '公告与提示',
        'message input': '消息输入框',
        'conversation input': '对话输入框',
        'ask anything, @ to mention, / for actions': '输入消息，@ 提及内容，/ 使用命令',
        'message subagent, @ to mention': '给子智能体发消息，@ 提及内容',
        'ask anything...': '输入消息...',
        'type a message...': '输入消息...',
        'add context': '添加上下文',
        'add files': '添加文件',
        'record voice memo': '录制语音备忘',
        'send message': '发送消息',
        'stop generating': '停止生成',
        'cancel sending message': '取消发送',
        'where should we pick up?': '从哪里继续？',
        'welcome back. where should we pick up?': '欢迎回来，从哪里继续？',
        'hey there, what should we build today?': '你好，今天想做什么？',
        "good to see you. what's next?": '欢迎回来，接下来做什么？',
        'select model': '选择模型',
        'select another model': '选择其他模型',
        'select environment': '选择环境',
        'select worktree': '选择 Worktree',

        // 对话记录、操作与撤销
        'conversation log': '对话记录',
        'conversation turns': '对话轮次',
        'you said': '你说',
        'agent said': '智能体回复',
        'undo': '撤销',
        'undo to this point': '撤销到此处',
        'undo to here': '撤销到此处',
        'confirm undo': '确认撤销',
        'revert file changes': '还原文件改动',
        'view diff': '查看差异',
        'good response': '好评',
        'bad response': '差评',
        'response actions': '回复操作',
        'started': '已启动',
        'review': '查看变更',
        'show plan': '查看计划',
        'hide plan': '隐藏计划',
        'see all': '查看全部',
        'see less': '收起',
        'show less': '收起',
        'show more': '展开更多',
        'load older messages': '加载更早的消息',
        'no more older messages': '没有更早的消息',
        'fork': '分叉',
        'fork conversation': '分叉对话',
        'fork in current folder': '在当前目录分叉',
        'fork in new git worktree': '在新 Git Worktree 中分叉',
        'fork in new workspace': '在新工作区中分叉',
        'copy conversation id': '复制对话 ID',
        'copy conversation markdown': '复制对话 Markdown',
        'copy message': '复制消息',
        'copy link': '复制链接',
        'copy path': '复制路径',
        'copy file path': '复制文件路径',
        'copy file name': '复制文件名',
        'copy command': '复制命令',
        'collapse command': '收起命令',
        'show full command': '展开完整命令',
        'approve': '批准',
        'accept step': '接受步骤',
        'reject step': '拒绝步骤',
        'proceed with plan': '按计划执行',

        // 右侧概览面板与任务状态
        'overview': '概览',
        'customize sections': '自定义板块',
        'files': '文件',
        'terminal': '终端',
        'terminals': '终端',
        'changes': '变更',
        'files changed': '已修改文件',
        'modified files': '已修改文件',
        'staged changes': '暂存的改动',
        'artifacts': '产物',
        'subagents': '子智能体',
        'subagent': '子智能体',
        'stop subagent': '停止子智能体',
        'stop all subagents': '停止全部子智能体',
        'collapse subagents': '折叠子智能体',
        'expand subagents': '展开子智能体',
        'background tasks': '后台任务',
        'cancel task': '取消任务',
        'cancel all tasks': '取消全部任务',
        'side questions': '侧边提问',
        'side question': '侧边提问',
        'goals': '目标',
        'documents': '文档',
        'links': '链接',
        'uploads': '上传文件',
        'notifications': '通知',
        'typeahead menu': '联想菜单',
        'no subagents': '暂无子智能体',
        'no background tasks': '暂无后台任务',
        'no file changes': '暂无文件改动',
        'no artifacts generated': '暂无生成产物',
        'no documents': '暂无文档',
        'no uploads': '暂无上传文件',
        'no conversations yet': '暂无对话',
        'no archived conversations': '暂无已归档对话',
        'no matching conversations': '没有匹配的对话',
        'no notifications': '暂无通知',
        'no results found': '未找到匹配结果',
        'waiting for subagent': '等待子智能体',
        'needs attention': '需要处理',
        'needs you': '需要你确认',
        'waiting on you': '等待你的操作',
        'in progress': '进行中',
        'ready to review': '待审阅',
        'unread': '未读',
        'working': '处理中',
        'thinking': '思考中',
        'running': '运行中',
        'queued': '排队中',
        'waiting': '等待中',
        'completed': '已完成',
        'done': '完成',
        'failed': '失败',
        'error': '错误',
        'errors': '错误',
        'warning': '警告',
        'stopped': '已停止',
        'cancelled': '已取消',
        'canceled': '已取消',
        'canceling': '正在取消',
        'idle': '空闲',
        'offline': '离线',
        'online': '在线',
        'ready': '就绪',
        'starting': '启动中',
        'updating': '更新中',
        'loading': '加载中',
        'loading...': '加载中...',
        'saving...': '保存中...',
        'saved': '已保存',
        'connecting...': '连接中...',
        'reconnecting...': '重新连接中...',
        'cloud conversation': '云端对话',
        'this computer': '本机',

        // 设置弹窗 - 左侧导航
        'general': '通用',
        'application': '应用',
        'app': '应用',
        'appearance': '外观',
        'shortcuts': '快捷键',
        'keyboard shortcuts': '快捷键',
        'models': '模型',
        'browser': '浏览器',
        'account': '账户',
        'accounts': '账户',
        'developer': '开发者',
        'credentials': '凭证',

        // 设置 - 通用
        'configure agent execution, queued message delivery, and permissions.': '配置智能体执行方式、排队消息发送时机和权限。',
        'interface layout': '界面布局',
        'knowledge work': '日常办公',
        'simplified interface for research, writing, and everyday tasks.': '精简界面，适合调研、写作和日常任务。',
        'software engineering': '软件开发',
        'full interface for coding, developer tools, and managing agents.': '完整界面，适合编程、开发工具和智能体管理。',
        'global permissions': '全局权限',
        'configure global allowed and denied resource permissions.': '配置全局允许和禁止的资源权限。',
        'permission preset': '权限预设',
        'controls the actions the agent can take.': '控制智能体可执行的操作范围。',
        'request review': '逐项确认（Request Review）',
        'every command requires approval.': '每条命令都需要手动批准。',
        'default': '默认',
        'ask before sensitive operations.': '敏感操作前询问确认。',
        'auto': '自动（Auto）',
        'automatically decide if commands run.': '自动判断命令是否直接运行。',
        'turbo': '极速（Turbo）',
        'run all commands without restrictions.': '无限制直接运行所有命令。',
        'tool permissions': '工具权限',
        'modify permissions for file, terminal, and mcp tools.': '修改文件、终端和 MCP 工具的权限。',
        'modify permissions for file and terminal tools.': '修改文件和终端工具的权限。',
        'network access rules': '网络访问规则',
        'configure allowed and denied urls for reading.': '配置允许和禁止读取的 URL。',
        'input box': '输入框',
        'queued messages': '排队消息',
        'configure when follow-up messages are sent.': '设置追加消息的发送时机。',
        'queue': '排队发送',
        'send immediately': '立即发送',
        'interrupt the agent and send immediately.': '打断当前任务并立即发送。',
        'queue until after the current turn.': '排队等待本轮完成后发送。',
        'enter to send': '按 Enter 发送',
        "send messages with the keyboard's enter key instead of starting a new line.": '按 Enter 直接发送消息，按 Shift+Enter 换行。',
        'choose which key sends a message in the chat composer.': '选择在输入框中发送消息的快捷键。',
        'press cmd+enter to send, enter for a new line.': '按 Cmd+Enter 发送，Enter 换行。',
        'press ctrl+enter to send, enter for a new line.': '按 Ctrl+Enter 发送，Enter 换行。',
        'press enter to send, shift+enter for a new line.': '按 Enter 发送，Shift+Enter 换行。',
        'voice mode': '语音模式',
        'voice': '语音',
        'microphone': '麦克风',
        'input device for voice mode and dictation.': '语音模式和语音输入的麦克风设备。',
        'system default': '系统默认',
        'dictation languages': '听写语言',
        'save audio recordings': '保存录音',
        'only stored on your machine.': '仅保存在本机。',
        'recordings': '录音记录',
        'voice volume': '语音音量',
        'new conversation button': '新建对话按钮',
        'which workspace the new conversation button and keyboard shortcut start you in.': '设置新建对话按钮和快捷键默认打开的工作区。',
        'new workspace': '新建工作区',
        'no project': '不选项目',
        'last workspace': '上次的工作区',
        'create a new workspace from your first message.': '根据首条消息自动创建新工作区。',
        'start without a workspace, for general questions.': '不关联工作区，直接开始常规问答。',
        'reuse your last workspace.': '复用上次使用的工作区。',
        'command setup script': '命令初始化脚本',
        'a shell setup script run before every command the agent executes.': '每次执行命令前运行的 Shell 初始化脚本。',
        'enable terminal sandbox': '开启终端沙箱',
        'run terminal commands with sandbox restrictions.': '在沙箱限制下运行终端命令。',
        'terminal command auto execution': '终端命令自动执行',
        'controls whether terminal commands require your approval before running.': '控制终端命令运行前是否需要批准。',
        'always proceed': '始终执行',
        'proceed in sandbox': '沙箱内自动执行',
        'require review': '需要确认',
        'enable sandbox mode': '开启沙箱模式',
        'restricts agent tools to a secure, isolated local sandbox.': '将智能体工具限制在隔离的本地沙箱中。',
        'outside of folders file access policy': '工作目录外文件访问策略',
        'configures how the agent tries to access files outside of its working folders.': '配置智能体访问工作目录外文件的方式。',
        'inherit global': '继承全局',
        'always ask': '总是询问',
        'allow': '允许',
        'ask': '询问',
        'deny': '拒绝',
        'security preset': '安全预设',
        'manually customize individual settings.': '手动自定义各项权限。',
        'agent settings': '智能体设置',
        'advanced': '高级',
        'advanced settings': '高级设置',

        // 设置 - 文件/网络/终端/GitHub 权限详情
        'file access rules': '文件访问规则',
        'configure allowed and denied paths for file reads and writes.': '配置允许和禁止读写的文件路径。',
        'file permissions': '文件权限',
        'file reads': '文件读取',
        'file writes': '文件写入',
        'allow/deny agent read access to specific files or directories.': '允许或禁止智能体读取指定文件或目录。',
        'allow/deny agent write access to specific files or directories.': '允许或禁止智能体写入指定文件或目录。',
        'network permissions': '网络权限',
        'read urls': '读取 URL',
        'allow/deny agent read access to specific urls or domains.': '允许或禁止智能体读取指定 URL 或域名。',
        'terminal & tooling permissions': '终端与工具权限',
        'terminal commands': '终端命令',
        'allow/deny specific terminal commands.': '允许或禁止指定终端命令。',
        'configure allowed terminal commands.': '配置允许执行的终端命令。',
        'commands outside sandbox': '沙箱外命令',
        'allow/deny agent command execution outside the sandbox.': '允许或禁止智能体在沙箱外执行命令。',
        'configure allowed commands outside the sandbox.': '配置允许在沙箱外执行的命令。',
        'mcp tools': 'MCP 工具',
        'external tools the agent can call via model context protocol.': '智能体通过 MCP 调用的外部工具。',
        'configure external tools via model context protocol.': '配置通过 MCP 接入的外部工具。',
        'plugin permissions': '插件权限',
        'changes plugins can make without asking.': '插件无需确认即可执行的改动。',
        'configure github access policies.': '配置 GitHub 访问策略。',
        'github permissions': 'GitHub 权限',
        'enter tool name or server...': '输入工具或服务名称...',
        'enter target...': '输入目标...',

        // 设置 - 模型与用量（保留模型名与常见术语）
        'models & usage': '模型与用量',
        'manage your model quota and credits.': '管理模型配额与额度。',
        'plan': '套餐',
        'your plan': '当前套餐',
        'your plan:': '当前套餐：',
        'you are subscribed to the best google ai plan.': '当前已订阅最高级别的 Google AI 套餐。',
        'model credits': '模型额度',
        'enable ai credit overages': '开启 AI 额度超额使用',
        "when toggled on, antigravity will use your ai credits to fulfill model requests once you're out of model quota. antigravity will always use your model quota first before using ai credits.": '开启后，模型配额用完时将使用 AI 额度继续响应请求。系统始终优先消耗模型配额。',
        'enable overages': '开启超额使用',
        'orchestrator settings': 'Orchestrator（编排者）设置',
        'choose the models orchestrator uses. a larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.': '选择 Orchestrator（编排者）使用的模型。用更强的规划模型搭配更快的执行模型，可用更少 token 获得高质量结果。',
        'orchestrator model': 'Orchestrator（编排者）模型',
        'plans the work, makes design decisions, and reviews the result. pick a top-tier model. you can also pick one per conversation from the orchestrator row in the model menu.': '负责制定方案、做设计决策和审查结果，建议选择高阶模型。也可在模型菜单的 Orchestrator 栏按对话单独切换。',
        'executor model': '执行模型（Executor）',
        'carries out the plan: searches, edits, builds, and tests. pick a faster, cheaper model.': '负责按方案搜索、编辑、构建和测试，建议选择更快、更省成本的模型。',
        'gemini models': 'Gemini 模型',
        'claude and gpt models': 'Claude 与 GPT 模型',
        'weekly limit remaining': '本周剩余配额',
        'five hour limit remaining': '5 小时剩余配额',
        'model quota': '模型配额',
        'no quota information available.': '暂无配额信息。',
        'refresh quota and credits data': '刷新配额与额度数据',
        'purchase credits': '购买额度',
        'see plans': '查看套餐',
        'no model selected': '未选择模型',
        'no models available': '暂无可用模型',
        'default uses server-managed routing and orchestrator quota. custom pins specific models for orchestration and execution.': '默认模式使用服务端路由和 Orchestrator 配额；自定义模式可固定规划和执行模型。',

        // 设置 - 应用 / 外观 / 通知 / 浏览器 / 项目
        'manage your plan, credentials, and general preferences.': '管理套餐、凭证和常用偏好。',
        'app version': '应用版本',
        'version': '版本',
        'automatic check for updates': '自动检查更新',
        'check for updates': '检查更新',
        'keep in menu bar': '常驻菜单栏',
        'keep the app accessible from the menu bar and running in the background when all windows are closed.': '关闭所有窗口后仍保留菜单栏入口并在后台运行。',
        'prevent sleep': '防止休眠',
        'prevent the computer from sleeping while the app is running.': '应用运行时阻止电脑休眠。',
        'enable telemetry': '开启遥测数据',
        'marketing emails': '营销邮件',
        'remote control': '远程控制',
        'enable remote control': '开启远程控制',
        'device name': '设备名称',
        'enter device name...': '输入设备名称...',
        'nickname': '别名',
        'remote agents data': '远程智能体数据',
        'delete all remote agents data': '删除全部远程智能体数据',
        'delete all remote agents data?': '确认删除全部远程智能体数据？',
        'delete all data': '删除全部数据',
        'manage your conversations from the companion website.': '在配套网页端管理对话。',
        'sign out': '退出登录',
        'signing out...': '正在退出...',
        'sign in': '登录',
        'not signed in': '未登录',
        'by using this app, you agree to its': '使用本应用即表示同意',
        'terms of service': '服务条款',
        "configure the agent's visual theme and display preferences.": '配置界面主题和显示偏好。',
        'appearance': '外观',
        'theme': '主题',
        'themes': '主题',
        'light': '浅色',
        'dark': '深色',
        'light theme': '浅色主题',
        'dark theme': '深色主题',
        'system': '跟随系统',
        'chat layout': '对话布局',
        'conversation width': '对话区宽度',
        'configure the maximum width of the conversation panel.': '设置对话面板的最大宽度。',
        'narrow': '窄',
        'wide': '宽',
        'fill': '铺满',
        'markdown artifact width': 'Markdown 产物宽度',
        'configure the default width of markdown artifacts.': '设置 Markdown 产物的默认宽度。',
        'terminal placement': '终端位置',
        'choose where terminal sessions appear.': '选择终端窗口的显示位置。',
        'bottom panel': '底部面板',
        'side panel': '右侧面板',
        'context and quota indicator': '上下文与配额指示器',
        'show how full the context window is next to the send button. click it for a breakdown and to see your model quota.': '在发送按钮旁显示上下文窗口占用情况，点击可查看明细与模型配额。',
        'custom context menus': '自定义右键菜单',
        'replace the default browser right-click menu with quick actions.': '用快捷菜单替换浏览器默认右键菜单。',
        'screen reader mode': '屏幕阅读器模式',
        'optimize the interface and terminal output for screen readers.': '针对屏幕阅读器优化界面和终端输出。',
        'font': '字体',
        'font size': '字号',
        'contrast': '对比度',
        'zoom': '缩放',
        'zoom level': '缩放比例',
        'manage your notification preferences.': '管理通知偏好。',
        'notification preferences': '通知偏好',
        'notification settings': '通知设置',
        'enable notifications': '开启通知',
        'enable notifications for agent': '开启智能体通知',
        'show system notifications when your action is needed or the agent finishes.': '需要操作或智能体完成时显示系统通知。',
        'sound': '提示音',
        'enable sounds for agent': '开启智能体提示音',
        'play a sound when your action is needed or the agent finishes.': '需要操作或智能体完成时播放提示音。',
        'chime volume': '提示音音量',
        'set the volume of agent sounds.': '调节智能体提示音音量。',
        "to modify notification settings, open your operating system's system preferences.": '如需修改通知设置，请打开操作系统的系统偏好设置。',
        'open system preferences': '打开系统偏好设置',
        'configure built-in browser, link opening, and browser subagent preferences.': '配置内置浏览器、链接打开方式和浏览器子智能体。',
        'built-in browser': '内置浏览器',
        'browser subagent': '浏览器子智能体',
        'open links in': '链接打开方式',
        'choose where links open by default when clicked.': '选择点击链接时的默认打开位置。',
        'new tab': '新标签页',
        'external browser': '外部浏览器',
        'download location': '下载位置',
        'enable browser agent': '开启浏览器智能体',
        'browser javascript execution policy': '浏览器 JavaScript 执行策略',
        'controls whether the agent can run custom javascript to automate complex browser actions.': '控制智能体是否可运行自定义 JavaScript 以自动执行复杂操作。',
        'browser actuation rules': '浏览器操作规则',
        'browser actuation permissions': '浏览器操作权限',
        'browsing data': '浏览数据',
        'clear history, cookies and site data from the built-in browser, or manage cookies for each site.': '清除内置浏览器的历史记录、Cookie 和站点数据，或按站点管理 Cookie。',
        'browsing history': '浏览历史',
        'cookies and site data': 'Cookie 与站点数据',
        'cookies and other site data': 'Cookie 及其他站点数据',
        'cookies by site': '按站点查看 Cookie',
        'clear browsing data?': '清除浏览数据？',
        'project settings': '项目设置',
        'project general': '项目常规',
        'project folders': '项目目录',
        'project agent': '项目智能体',
        'configure workspace-specific permissions, resources, and customizations.': '配置当前工作区的权限、资源和自定义项。',
        'environment variable': '环境变量',
        'network secret': '网络密钥',
        'allowed hosts': '允许的主机',
        'scope': '作用域',

        // 设置 - 快捷键
        'keyboard shortcuts for quick navigation and control.': '用于快速导航和操作的键盘快捷键。',
        'search shortcuts': '搜索快捷键',
        'search shortcuts...': '搜索快捷键...',
        'reset all to defaults': '全部恢复默认',
        'reset all shortcuts to defaults': '全部恢复默认',
        'no keyboard shortcuts found matching your filter.': '没有匹配的快捷键。',
        'navigation': '导航',
        'layout controls': '布局控制',
        'open conversation picker': '打开对话选择器',
        'open file search': '打开文件搜索',
        'open command palette': '打开命令面板',
        'close tab': '关闭标签页',
        'reopen closed tab': '重新打开已关闭的标签页',
        'select previous conversation': '选择上一个对话',
        'select next conversation': '选择下一个对话',
        'move conversation up': '上移对话',
        'move conversation down': '下移对话',
        'previous side panel tab': '上一个右侧面板标签页',
        'next side panel tab': '下一个右侧面板标签页',
        'open keyboard shortcuts': '打开快捷键设置',
        'open settings': '打开设置',
        'open conversation in new tab': '在新标签页打开对话',
        'focus input': '聚焦输入框',
        'submit prompt (alternate to enter)': '发送消息（备用快捷键）',
        'enter always submits. this adds a second shortcut.': 'Enter 始终可发送，此项用于添加第二组快捷键。',
        'jump to previous prompt': '跳转到上一条提问',
        'jump to next prompt': '跳转到下一条提问',
        'cancel generation': '停止生成',
        'toggle model selector': '切换模型选择器',
        'toggle project selector': '切换项目选择器',
        'toggle environment selector': '切换环境选择器',
        'toggle voice recording': '开启/停止语音录制',
        'find in conversation': '在对话中查找',
        'find in pane': '在当前面板查找',
        'add to chat/quote': '添加到对话/引用',
        'add to chat': '添加到对话',
        'comment on selection': '对选中内容添加批注',
        'side question selection': '对选中内容发起侧边提问',
        'split conversation horizontally': '水平拆分对话',
        'split conversation vertically': '垂直拆分对话',
        'pin / unpin conversation': '固定/取消固定对话',
        'toggle maximize side panel': '最大化/还原右侧面板',
        'toggle terminal': '切换终端',
        'toggle terminal panel': '切换终端面板',
        'split terminal': '拆分终端',
        'new terminal tab': '新建终端标签页',
        'terminal: add to chat': '终端：发送到对话',
        'terminal: select all': '终端：全选',
        'click': '单击',
        'middle click': '中键点击',

        // 自定义配置、插件与 MCP
        'configure default behaviors, skills, and mcp servers.': '配置默认行为、技能和 MCP 服务。',
        'browse the marketplace': '浏览插件市场',
        'explore the plugin marketplace': '探索插件市场',
        'build with google plugins': 'Build With Google 插件',
        'marketplace': '插件市场',
        'plugins': '插件',
        'plugin': '插件',
        'installed': '已安装',
        'available': '可用',
        'currently installed': '当前已安装',
        'installed mcp servers': '已安装的 MCP 服务',
        'mcp servers': 'MCP 服务',
        'add mcp server': '添加 MCP 服务',
        'add mcp servers': '添加 MCP 服务',
        'search mcp servers by name': '按名称搜索 MCP 服务',
        'manage hooks': '管理钩子（Hooks）',
        'hooks': '钩子（Hooks）',
        'custom agents': '自定义智能体',
        'default customizations': '默认配置',
        'customize global skills': '自定义全局技能',
        'active skills': '已启用技能',
        'skills & rules': '技能与规则',
        'skills': '技能',
        'skill': '技能',
        'rules': '规则',
        'workflows': '工作流',
        'workflow': '工作流',
        'automations': '自动化',
        'automation': '自动化',
        'search customizations...': '搜索自定义配置...',
        'filter plugins': '筛选插件',
        'setup required': '需要配置',
        'sign-in required': '需要登录',
        'authenticate': '认证',

        // 通用按钮与词汇
        'save': '保存',
        'cancel': '取消',
        'confirm': '确认',
        'ok': '确定',
        'close': '关闭',
        'open': '打开',
        'edit': '编辑',
        'delete': '删除',
        'remove': '移除',
        'rename': '重命名',
        'add': '添加',
        'create': '创建',
        'new': '新建',
        'update': '更新',
        'refresh': '刷新',
        'reload': '重新加载',
        'retry': '重试',
        'try again': '重试',
        'reset': '重置',
        'reset to default': '恢复默认',
        'clear': '清空',
        'clear search': '清空搜索',
        'clear filter': '清除筛选',
        'search': '搜索',
        'search...': '搜索...',
        'filter': '筛选',
        'filters': '筛选',
        'sort': '排序',
        'copy': '复制',
        'copied': '已复制',
        'copied to clipboard': '已复制到剪贴板',
        'paste': '粘贴',
        'export': '导出',
        'import': '导入',
        'upload': '上传',
        'download': '下载',
        'share': '分享',
        'submit': '提交',
        'apply': '应用',
        'continue': '继续',
        'back': '返回',
        'next': '下一步',
        'previous': '上一步',
        'skip': '跳过',
        'finish': '完成',
        'start': '开始',
        'stop': '停止',
        'pause': '暂停',
        'resume': '恢复',
        'enable': '启用',
        'disable': '禁用',
        'enabled': '已启用',
        'disabled': '已禁用',
        'install': '安装',
        'uninstall': '卸载',
        'global': '全局',
        'local': '本地',
        'remote': '远程',
        'custom': '自定义',
        'output': '输出',
        'actions': '操作',
        'options': '选项',
        'details': '详情',
        'show details': '查看详情',
        'close details': '关闭详情',
        'learn more': '了解更多',
        'read more': '阅读更多',
        'yes': '是',
        'no': '否',
        'all': '全部',
        'none': '无',
        'more': '更多',
        'less': '收起',
        'view all': '查看全部',
        'dismiss': '忽略',
        'got it': '知道了',
        'clear all': '全部清空',
        'delete all': '全部删除',
        'agents': '智能体',
        'agent': '智能体',
        'tools': '工具',
        'usage': '用量',
        'billing': '账单',
        'quota': '配额',
        'upgrade': '升级',
        'free': '免费',
        'team': '团队版',
        'enterprise': '企业版',
        'status': '状态',
        'privacy': '隐私政策',
        'privacy policy': '隐私政策',
        'help': '帮助',
        'support': '支持',

        // 应用设置
        'manage antigravity app settings.': '管理 Antigravity 应用设置。',
        'these settings can only be changed on the computer running the app, not from a remote session.': '这些设置只能在运行应用的电脑上修改，无法在远程会话中更改。',
        'automatically prompt you to restart the app when a new update is available. when disabled, you can check for updates manually from the app menu.': '有新版本时自动提示重启应用。关闭后，可在应用菜单中手动检查更新。',
        'work with local agents from another device.': '从其他设备操作本机智能体。',
        'permanently delete your remote conversations, projects, scheduled tasks, connected plugins and settings. data in the desktop app and your google account are not affected.': '永久删除你的远程对话、项目、定时任务、已连接插件和设置。桌面端应用和 Google 账户中的数据不受影响。',

        // 外观与通知
        'chat': '对话',
        'conversation steps': '对话步骤',
        'choose how much detail is shown during a conversation.': '选择对话过程中显示的详细程度。',
        'verbose': '详细（Verbose）',
        'volume': '音量',

        // 浏览器设置
        'block all browser javascript execution.': '禁止所有浏览器 JavaScript 执行。',
        'prompt for approval before running browser scripts.': '运行浏览器脚本前询问批准。',
        'allow full browser script execution without prompting.': '无需询问直接允许运行所有浏览器脚本。',
        'configure allowed and denied urls for the browser subagent (invoked with /browser). requires': '配置浏览器子智能体（通过 /browser 调用）允许和禁止访问的 URL。需要',
        'configure allowed and denied urls for the browser subagent. it runs in the built-in browser, so no separate browser install is needed.': '配置浏览器子智能体允许和禁止访问的 URL。它直接运行在内置浏览器中，无需另行安装浏览器。',

        // 项目、未归属对话与 Token 明细
        'manage project folders and settings.': '管理项目文件夹和设置。',
        'settings for conversations outside of projects.': '未归属项目的对话设置。',
        'folders': '文件夹',
        'resources': '资源',
        'add folder': '添加文件夹',
        'add resource': '添加资源',
        'the breakdown below shows token usage from customizations like rules, skills, and mcp. if a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.': '下方展示规则、技能和 MCP 等自定义配置的 token 占用明细。超出预算时，较大的规则会转为路径引用，较大的自定义配置会被自动排除。',
        'other customizations': '其他自定义配置',
        'customization token budget exceeded. large customizations are excluded from context.': '自定义配置 token 预算已超限，较大的自定义配置已从上下文中排除。',
        'rules token budget exceeded. large rules are demoted to path pointers.': '规则 token 预算已超限，较大的规则已转为路径引用。',
        'rules and customization token budgets exceeded. large rules are demoted to path pointers and large customizations are excluded from context.': '规则和自定义配置 token 预算均已超限，较大的规则已转为路径引用，较大的自定义配置已从上下文中排除。',
        'hide breakdown': '收起明细',
        'token usage': 'Token 用量',
        'danger zone': '危险操作',
        'delete project': '删除项目',
        'delete workspace': '删除工作区',
        'permanently delete': '永久删除',
        'including': '包含',

        // 权限弹窗与其他设置页
        'local permissions': '本地权限',
        'remote permissions': '远程权限',
        'cloud permissions': '云端权限',
        'permissions': '权限',
        'permission details': '权限详情',
        'permission settings': '权限设置',
        'permissions cannot be changed while the agent is running': '智能体运行期间无法修改权限',
        'this conversation': '当前对话',
        'configure what the agent can do in local and remote conversations.': '配置智能体在本地和远程对话中的操作权限。',
        'configure hooks that run on agent lifecycle events.': '配置在智能体生命周期事件中运行的钩子（Hooks）。',
        'configure global network secrets and environment variables for your remote environments.': '为远程环境配置全局网络密钥和环境变量。',
        'configure global network secrets for your remote environments.': '为远程环境配置全局网络密钥。',
        'environment variables': '环境变量',
        'network secrets': '网络密钥',
        'manage fine-grained permissions for github.': '管理 GitHub 细粒度权限。',
        'keybinding scheme': '快捷键方案',
        'customize shortcuts': '自定义快捷键',
        'manage your keybinding scheme and customize shortcuts in vs code.': '在 VS Code 中管理快捷键方案并自定义快捷键。',
        'developer-only tools. these settings do not affect other users.': '仅供开发者使用的工具，不影响其他用户。',
        'workspace settings': '工作区设置',
        'select your license': '选择许可证',
        'organization allowed domains (read-only)': '组织允许的域名（只读）',
        'github personal access token': 'GitHub 个人访问令牌',
        'github policies': 'GitHub 策略',

        // 双语概念与补充词条（v1.4.3）
        'orchestrator': 'Orchestrator（编排者）',
        'google account': 'Google 账户',
        'google membership': 'Google 会员',
        'antigravity starter quota': 'Antigravity 基础配额',
        'remote control instances': '远程控制实例',
        'remote conversations': '远程对话',
        'browse and enable plugins from the build with google catalog.': '从 Build With Google 目录浏览并启用插件。',
        'ask a quick question without interrupting the main conversation.': '在不打断主对话的情况下快速提问。',

        // 外观与配色
        'default dark': '默认深色',
        'default light': '默认浅色',
        'accent': '强调色',
        'accent color picker': '强调色选择器',
        'background': '背景色',
        'background color picker': '背景色选择器',
        'foreground': '前景色',
        'foreground color picker': '前景色选择器',
        'customize': '自定义',
        'preset': '预设',
        'strong': '高对比度',
        'code preview': '代码预览',

        // 反馈弹窗、账号说明与帮助
        'feedback type': '反馈类型',
        'bug report': '问题反馈',
        'feature request': '功能建议',
        'general feedback': '一般反馈',
        'remote control issue': '远程控制问题',
        'auth and billing': '账号与账单',
        'description': '详细描述',
        'actual behavior': '实际表现',
        'expected behavior': '预期表现',
        'steps to reproduce': '复现步骤',
        'steps to reproduce the issue': '请描述复现该问题的步骤',
        'any error messages': '相关报错信息',
        'any relevant information': '其他相关信息',
        'attach antigravity server logs': '附带 Antigravity 服务日志',
        'attach a screenshot (optional)': '附带截图（可选）',
        'legal help': '法律帮助',
        'see our': '查看',
        'troubleshooting guide': '故障排查指南',
        'for more help.': '获取更多帮助。',
        'visit': '访问',
        'to ask for content changes for legal reasons.': '以提交法律相关的内容变更请求。',
        'receive product updates, tips, and promotions from google antigravity via email.': '通过电子邮件接收 Google Antigravity 的产品更新、使用技巧和活动通知。',
        'when toggled on, antigravity collects usage data to help google enhance performance and features.': '开启后，Antigravity 会收集使用数据，帮助 Google 改进性能和功能。',
        'email': '邮箱',
        'author': '作者',
        'release': '版本',

        // 对话状态、报错、加载与操作
        'agent working': '智能体处理中',
        'agent terminated due to error': '智能体因错误终止',
        'agent execution terminated due to error.': '智能体执行因错误终止。',
        'you can prompt the model to try again or start a new conversation if the error persists.': '你可以让模型重试；如果错误持续出现，请新建对话。',
        'error id:': '错误 ID：',
        'copy debug info': '复制调试信息',
        'compacting': '压缩上下文中',
        'exploring': '检索中',
        'explored': '已检索',
        'ran': '已执行',
        'ran commands, edited file': '执行了命令并编辑了文件',
        'not started': '未开始',
        'loading instances...': '正在加载实例...',
        'loading older messages...': '正在加载更早的消息...',
        'loading token usage...': '正在加载 token 用量...',
        'loading workspace customizations...': '正在加载工作区自定义配置...',
        'no token data available.': '暂无 token 用量数据。',
        'scroll to bottom': '滚动到底部',
        'expand message': '展开消息',
        'edit title': '编辑标题',
        'pin': '固定',
        'pinned actions': '固定操作',
        'quote': '引用',
        'mentions': '提及',
        'branch': '分支',
        'record audio': '录制语音',
        'upload to agent': '上传给智能体',
        'table options': '表格选项',
        'media actions': '媒体操作',
        'copy image': '复制图片',
        'download image': '下载图片',
        'close (esc)': '关闭 (Esc)',
        'cancel (ctrl+d)': '取消 (Ctrl+D)',
        'reset zoom (0)': '重置缩放 (0)',
        'zoom in (+)': '放大 (+)',
        'zoom out (-)': '缩小 (-)',
        'zoom 100%, reset to fit': '缩放 100%，适应窗口',
        '(opens in a new tab)': '（在新标签页打开）',

        // 内置斜杠命令说明
        'compact the conversation now (summarize history to free up the context window).': '立即压缩当前对话（总结历史记录以释放上下文窗口）。',
        'compact the current conversation into a handoff document for another agent to pick up.': '将当前对话整理为交接文档，便于其他智能体继续处理。',
        'interview me to align on a plan.': '通过问答对齐方案细节。',
        'invoke a browser agent for web tasks.': '调用浏览器智能体执行网页任务。',
        'invoke a team of agents to autonomously tackle large projects.': '调用多智能体协作团队处理大型项目。',
        'invoke the boost multi-agent orchestrator for complex tasks.': '调用 Boost 多智能体编排模式处理复杂任务。',
        'plan carefully before executing a task.': '执行任务前先制定详细计划。',
        'reflect on recent successes or corrections to capture reusable skills or rules.': '总结近期的成功经验或纠正记录，沉淀为可复用的技能或规则。',
        'run an instruction on a recurring schedule or as a one-time timer.': '按定时计划循环执行或定时执行一次指令。',
        'run until the specified goal is completely finished.': '持续运行直至彻底完成指定目标。',
        'teach the user a new skill or concept, within this workspace.': '在当前工作区中讲解新技能或概念。'
    };

    const ACTION_DICT = Object.assign({}, EXACT_DICT);

    function translateActionName(action) {
        const key = normalizeKey(action).toLowerCase();
        if (Object.prototype.hasOwnProperty.call(ACTION_DICT, key)) {
            return ACTION_DICT[key];
        }
        return action.trim();
    }

    function translateDuration(text) {
        return text
            .replace(/,\s*/g, ' ')
            .replace(/\b(\d+)\s+days?\b/gi, '$1 天')
            .replace(/\b(\d+)\s+hours?\b/gi, '$1 小时')
            .replace(/\b(\d+)\s+minutes?\b/gi, '$1 分钟')
            .replace(/\b(\d+)\s+seconds?\b/gi, '$1 秒')
            .replace(/\b(\d+)\s+weeks?\b/gi, '$1 周')
            .replace(/\b(\d+)\s+months?\b/gi, '$1 个月')
            .replace(/\b(\d+)\s+years?\b/gi, '$1 年')
            .replace(/\s+/g, ' ')
            .trim();
    }

    const REGEX_RULES = [
        {
            pattern: /^Welcome back,\s*(.+?)\.\s*Where should we pick up\?$/i,
            replace: (match, user) => `欢迎回来，${user}，从哪里继续？`
        },
        {
            pattern: /^Welcome back,\s*(.+?)\.?$/i,
            replace: (match, user) => `欢迎回来，${user}`
        },
        {
            pattern: /^Welcome back,?$/i,
            replace: () => '欢迎回来'
        },
        {
            pattern: /^\.?\s*Where should we pick up\?$/i,
            replace: () => '，从哪里继续？'
        },
        {
            pattern: /^Your plan:\s*(.+)$/i,
            replace: (match, plan) => `当前套餐：${plan}`
        },
        {
            pattern: /^You have used some of your weekly limit,\s*it will fully refresh in (.+)\.$/i,
            replace: (match, dur) => `已使用部分本周配额，将在 ${translateDuration(dur)} 后完全刷新。`
        },
        {
            pattern: /^You have used some of your 5-hour limit,\s*it will fully refresh in (.+)\.$/i,
            replace: (match, dur) => `已使用部分 5 小时配额，将在 ${translateDuration(dur)} 后完全刷新。`
        },
        {
            pattern: /^Project:\s*(.+)$/i,
            replace: (match, name) => `项目：${name}`
        },
        {
            pattern: /^Conversation:\s*(.+)$/i,
            replace: (match, title) => `对话：${title}`
        },
        {
            pattern: /^Select project,\s*current:\s*(.+)$/i,
            replace: (match, name) => `选择项目，当前：${name}`
        },
        {
            pattern: /^Branch,\s*current:\s*(.+)$/i,
            replace: (match, branch) => `分支，当前：${branch}`
        },
        {
            pattern: /^Select model,\s*current:\s*(.+)$/i,
            replace: (match, model) => `选择模型，当前：${model}`
        },
        {
            pattern: /^Agent permissions preset selector,\s*current:\s*(.+)$/i,
            replace: (match, preset) => `智能体权限预设，当前：${preset}`
        },
        {
            pattern: /^Turn (\d+) of (\d+)$/i,
            replace: (match, cur, total) => `第 ${cur} / ${total} 轮`
        },
        {
            pattern: /^Loading older messages\.\.\.,\s*showing (\d+) of (\d+)$/i,
            replace: (match, shown, total) => `正在加载更早的消息…（已显示 ${shown} / ${total} 条）`
        },
        {
            pattern: /^No more older messages,\s*showing (\d+) of (\d+)$/i,
            replace: (match, shown, total) => `没有更早的消息，已显示 ${shown} / ${total} 条`
        },
        {
            pattern: /^Shortcut (.+?) for (.+)$/i,
            replace: (match, keys, action) => `快捷键 ${keys}：${translateActionName(action)}`
        },
        {
            pattern: /^Remove shortcut (.+?) for (.+)$/i,
            replace: (match, keys, action) => `移除快捷键 ${keys}（${translateActionName(action)}）`
        },
        {
            pattern: /^Add shortcut for (.+)$/i,
            replace: (match, action) => `添加快捷键（${translateActionName(action)}）`
        },
        {
            pattern: /^Worked for (\d+)h\s*(\d+)m$/i,
            replace: (match, h, m) => `耗时 ${h} 小时 ${m} 分`
        },
        {
            pattern: /^Worked for (\d+)m\s*(\d+)s$/i,
            replace: (match, m, s) => `耗时 ${m} 分 ${s} 秒`
        },
        {
            pattern: /^Worked for (\d+)s$/i,
            replace: (match, s) => `耗时 ${s} 秒`
        },
        {
            pattern: /^Worked for (\d+)m$/i,
            replace: (match, m) => `耗时 ${m} 分钟`
        },
        {
            pattern: /^(\d+)s ago$/i,
            replace: (match, n) => `${n} 秒前`
        },
        {
            pattern: /^(\d+)m ago$/i,
            replace: (match, n) => `${n} 分钟前`
        },
        {
            pattern: /^(\d+)h ago$/i,
            replace: (match, n) => `${n} 小时前`
        },
        {
            pattern: /^(\d+)d ago$/i,
            replace: (match, n) => `${n} 天前`
        },
        {
            pattern: /^(\d+)w ago$/i,
            replace: (match, n) => `${n} 周前`
        },
        {
            pattern: /^(\d+)\/(\d+) steps\.\s*Show plan$/i,
            replace: (match, done, total) => `已完成 ${done}/${total} 步 · 查看计划`
        },
        {
            pattern: /^(\d+)\/(\d+) steps\.\s*Hide plan$/i,
            replace: (match, done, total) => `已完成 ${done}/${total} 步 · 隐藏计划`
        },
        {
            pattern: /^(\d+)\/(\d+) steps$/i,
            replace: (match, done, total) => `已完成 ${done}/${total} 步`
        },
        {
            pattern: /^(\d+) files? changed$/i,
            replace: (match, n) => `修改了 ${n} 个文件`
        },
        {
            pattern: /^(\d+) tasks? running$/i,
            replace: (match, n) => `${n} 个任务运行中`
        },
        {
            pattern: /^(\d+) subagents? running$/i,
            replace: (match, n) => `${n} 个子智能体运行中`
        },
        {
            pattern: /^(\d+) subagents?\/tasks? running$/i,
            replace: (match, n) => `${n} 个子智能体/任务运行中`
        },
        {
            pattern: /^Open Subagent:\s*(.+)$/i,
            replace: (match, name) => `打开子智能体：${name}`
        },
        {
            pattern: /^Updated\s+(.+)$/i,
            replace: (match, time) => `更新于 ${time}`
        },
        {
            pattern: /^Subagents\s+(\d+)$/i,
            replace: (match, n) => `子智能体 ${n}`
        },
        {
            pattern: /^Background Tasks\s+(\d+)$/i,
            replace: (match, n) => `后台任务 ${n}`
        },
        {
            pattern: /^See all \((\d+)\)$/i,
            replace: (match, n) => `查看全部（${n}）`
        },
        {
            pattern: /^Review (\d+) lines? added,\s*(\d+) lines? removed$/i,
            replace: (match, added, removed) => `变更查看：+${added} / -${removed} 行`
        },
        {
            pattern: /^(\d+) lines? added,\s*(\d+) lines? removed$/i,
            replace: (match, added, removed) => `新增 ${added} 行，删除 ${removed} 行`
        },
        {
            pattern: /^just now$/i,
            replace: () => '刚刚'
        },
        {
            pattern: /^(\d+)\s+seconds?\s+ago$/i,
            replace: (match, n) => `${n} 秒前`
        },
        {
            pattern: /^(\d+)\s+minutes?\s+ago$/i,
            replace: (match, n) => `${n} 分钟前`
        },
        {
            pattern: /^(\d+)\s+hours?\s+ago$/i,
            replace: (match, n) => `${n} 小时前`
        },
        {
            pattern: /^(\d+)\s+days?\s+ago$/i,
            replace: (match, n) => `${n} 天前`
        },
        {
            pattern: /^(\d+)\s+weeks?\s+ago$/i,
            replace: (match, n) => `${n} 周前`
        },
        {
            pattern: /^(\d+)\s+months?\s+ago$/i,
            replace: (match, n) => `${n} 个月前`
        },
        {
            pattern: /^(\d+)\s+years?\s+ago$/i,
            replace: (match, n) => `${n} 年前`
        },
        {
            pattern: /^search\s+(.+)$/i,
            replace: (match, target) => `搜索 ${target}`
        },
        {
            pattern: /^version\s+([0-9][^\s]*)$/i,
            replace: (match, ver) => `版本 ${ver}`
        },
        {
            pattern: /^v([0-9]+\.[0-9]+[^\s]*)$/i,
            replace: (match, ver) => `版本 ${ver}`
        },
        {
            pattern: /^(\d+)\s+items?$/i,
            replace: (match, n) => `${n} 项`
        },
        {
            pattern: /^(\d+)\s+files?$/i,
            replace: (match, n) => `${n} 个文件`
        },
        {
            pattern: /^(\d+)\s+results?$/i,
            replace: (match, n) => `${n} 条结果`
        },
        {
            pattern: /^step\s+(\d+)\s+of\s+(\d+)$/i,
            replace: (match, cur, total) => `第 ${cur} / ${total} 步`
        },
        {
            pattern: /^Manage (.+?) app settings\.$/i,
            replace: (match, name) => `管理 ${name} 应用设置。`
        },
        {
            pattern: /^Manage (.+?) folders and settings\.$/i,
            replace: () => '管理项目文件夹和设置。'
        },
        {
            pattern: /^Settings for conversations outside of (.+?)\.$/i,
            replace: () => '未归属项目的对话设置。'
        },
        {
            pattern: /^Show (\d+) breakdowns?$/i,
            replace: (match, n) => `展开 ${n} 项明细`
        },
        {
            pattern: /^Hide (\d+) breakdowns?$/i,
            replace: (match, n) => `收起 ${n} 项明细`
        },
        {
            pattern: /^(\d+) active conversations? and (\d+) archived conversations?$/i,
            replace: (match, active, archived) => `${active} 个活跃对话和 ${archived} 个已归档对话`
        },
        {
            pattern: /^(\d+) active conversations?$/i,
            replace: (match, active) => `${active} 个活跃对话`
        },
        {
            pattern: /^(\d+) archived conversations?$/i,
            replace: (match, archived) => `${archived} 个已归档对话`
        },
        {
            pattern: /^Plan,\s*(\d+)\s+of\s+(\d+)\s+steps?\s+done$/i,
            replace: (match, done, total) => `计划：已完成 ${done} / ${total} 步`
        },
        {
            pattern: /^Still thinking,\s*(\d+)\s+seconds?$/i,
            replace: (match, sec) => `仍在思考（已耗时 ${sec} 秒）`
        },
        {
            pattern: /^Thinking for (\d+)m\s*(\d+)s$/i,
            replace: (match, m, s) => `思考耗时 ${m} 分 ${s} 秒`
        },
        {
            pattern: /^Thinking for (\d+)s$/i,
            replace: (match, s) => `思考耗时 ${s} 秒`
        },
        {
            pattern: /^Thinking for (\d+)m$/i,
            replace: (match, m) => `思考耗时 ${m} 分钟`
        },
        {
            pattern: /^Load older messages,\s*showing (\d+) of (\d+)$/i,
            replace: (match, shown, total) => `加载更早的消息（已显示 ${shown} / ${total} 条）`
        },
        {
            pattern: /^Agent permissions preset:\s*(.+?),\s*Permissions cannot be changed while the agent is running$/i,
            replace: (match, preset) => `智能体权限预设：${translateActionName(preset)}（运行期间无法修改权限）`
        },
        {
            pattern: /^Message from (.+?)\s*\(([^)]+)\)$/i,
            replace: (match, sender, role) => `来自 ${sender}（${role}）的消息`
        },
        {
            pattern: /^Mcp Tools:\s*([\d,]+)\s+tokens$/i,
            replace: (match, count) => `MCP 工具：${count} tokens`
        },
        {
            pattern: /^Skills:\s*([\d,]+)\s+tokens$/i,
            replace: (match, count) => `技能：${count} tokens`
        },
        {
            pattern: /^Rules:\s*([\d,]+)\s+tokens$/i,
            replace: (match, count) => `规则：${count} tokens`
        },
        {
            pattern: /^Reading\s+(.+)$/i,
            replace: (match, target) => `正在读取 ${target}`
        },
        {
            pattern: /^Editing\s+(.+)$/i,
            replace: (match, target) => `正在编辑 ${target}`
        },
        {
            pattern: /^Running\s+(.+)$/i,
            replace: (match, target) => `正在运行 ${target}`
        },
        {
            pattern: /^Open\s+([^\s]+\.(?:png|jpe?g|gif|webp|svg|pdf|mp4))$/i,
            replace: (match, file) => `打开 ${file}`
        },
        {
            pattern: /^Remove\s+([^\s]+\.(?:png|jpe?g|gif|webp|svg|pdf|mp4))$/i,
            replace: (match, file) => `移除 ${file}`
        },
        {
            pattern: /^Send Message\s+(Enter|Ctrl\+Enter|Cmd\+Enter)$/i,
            replace: (match, key) => `发送消息 (${key})`
        }
    ];

    const IS_TOP_WINDOW = window.top === window.self;

    const state = {
        enabled: GM_getValue('enabled', true),
        showFloatingButton: GM_getValue('showFloatingButtonV2', false),
        isApplyingDom: false
    };

    const textRecords = new WeakMap();
    const attrRecords = new WeakMap();
    const iconFontCache = new WeakMap();
    const observedRoots = new WeakSet();
    const missedTerms = new Set();

    let toggleButton = null;
    let exportCollectActive = false;
    let exportCollectedTerms = null;

    function normalizeKey(text) {
        return text.trim().replace(/\s+/g, ' ');
    }

    function shouldSkipText(rawText) {
        if (!rawText || typeof rawText !== 'string') {
            return true;
        }
        const trimmed = normalizeKey(rawText);
        if (trimmed.length < 2 || trimmed.length > 1500) {
            return true;
        }
        if (!/[A-Za-z]/.test(trimmed)) {
            return true;
        }
        if (/\S+@\S+\.\S+/.test(trimmed)) {
            return true;
        }
        if (/^(https?:\/\/|mailto:|file:\/\/|\/{1,2}[A-Za-z0-9._~/-]+)/i.test(trimmed)) {
            return true;
        }
        if (/^[A-Za-z]:\\/.test(trimmed)) {
            return true;
        }
        if (/^--?[A-Za-z0-9][A-Za-z0-9-_]*(?:=[^\s]+)?$/.test(trimmed)) {
            return true;
        }
        if (/^[A-Za-z0-9_./:-]+(?:\(\))?$/.test(trimmed) && (/[_./:]/.test(trimmed) || /\(\)$/.test(trimmed))) {
            return true;
        }
        return false;
    }

    function recordMissedTerm(normalized) {
        if (
            normalized.length >= 2 &&
            normalized.length <= 120 &&
            !/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(normalized) &&
            !/\S+@\S+\.\S+/.test(normalized) &&
            !/^(?:Ctrl|Alt|Shift|Cmd|Meta)(?:\+[^\s]+)+$/i.test(normalized)
        ) {
            missedTerms.add(normalized);
        }
    }

    function isIconFontElement(el) {
        if (!el || el.nodeType !== Node.ELEMENT_NODE) {
            return false;
        }
        if (iconFontCache.has(el)) {
            return iconFontCache.get(el);
        }
        let result = false;
        try {
            const style = window.getComputedStyle(el);
            if (style && style.fontFamily) {
                const primaryFont = style.fontFamily.split(',')[0].trim();
                result = /material\s*(icons|symbols)|google\s*symbols|codicon/i.test(primaryFont);
            }
        } catch (err) {
            result = false;
        }
        iconFontCache.set(el, result);
        return result;
    }

    function isElementExcluded(el) {
        if (!el) {
            return true;
        }
        if (el.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
            return false;
        }
        if (el.nodeType !== Node.ELEMENT_NODE) {
            return true;
        }
        if (SKIP_TAGS.has(el.tagName)) {
            return true;
        }
        if (typeof el.matches === 'function' && el.matches(SKIP_SELECTOR)) {
            return true;
        }
        if (typeof el.closest === 'function' && el.closest(SKIP_SELECTOR)) {
            return true;
        }
        if (isIconFontElement(el)) {
            return true;
        }
        return false;
    }

    function lookupTranslation(normalized) {
        const canonical = normalized.replace(/…/g, '...');
        const lower = canonical.toLowerCase();
        if (Object.prototype.hasOwnProperty.call(EXACT_DICT, lower)) {
            if (!lower.includes(' ') && /^[a-z]/.test(canonical) && !ALLOW_LOWERCASE_SINGLE.has(lower)) {
                return null;
            }
            return EXACT_DICT[lower];
        }
        for (let i = 0; i < REGEX_RULES.length; i += 1) {
            const rule = REGEX_RULES[i];
            const match = canonical.match(rule.pattern);
            if (match) {
                return rule.replace(...match);
            }
        }
        return null;
    }

    function preserveWhitespace(originalRaw, translatedCore) {
        const leadingMatch = originalRaw.match(/^\s*/);
        const trailingMatch = originalRaw.match(/\s*$/);
        const leading = leadingMatch ? leadingMatch[0] : '';
        const trailing = trailingMatch ? trailingMatch[0] : '';
        return `${leading}${translatedCore}${trailing}`;
    }

    function setNodeValueSafely(node, value) {
        if (node.nodeValue === value) {
            return;
        }
        state.isApplyingDom = true;
        try {
            node.nodeValue = value;
        } finally {
            state.isApplyingDom = false;
        }
    }

    function setAttrSafely(el, attrName, value) {
        if (el.getAttribute(attrName) === value) {
            return;
        }
        state.isApplyingDom = true;
        try {
            el.setAttribute(attrName, value);
        } finally {
            state.isApplyingDom = false;
        }
    }

    function processTextNode(node) {
        const parent = node.parentElement || node.parentNode;
        if (!parent || isElementExcluded(parent)) {
            return;
        }

        const currentVal = node.nodeValue || '';
        let record = textRecords.get(node);

        if (!record) {
            if (shouldSkipText(currentVal)) {
                return;
            }
            record = { original: currentVal, translated: null };
            textRecords.set(node, record);
        } else if (currentVal !== record.original && currentVal !== record.translated) {
            if (shouldSkipText(currentVal)) {
                textRecords.delete(node);
                return;
            }
            record.original = currentVal;
            record.translated = null;
        }

        if (!state.enabled) {
            if (node.isConnected) {
                setNodeValueSafely(node, record.original);
            }
            return;
        }

        const normalized = normalizeKey(record.original);
        const translatedCore = lookupTranslation(normalized);
        if (!translatedCore) {
            recordMissedTerm(normalized);
            return;
        }

        const nextValue = preserveWhitespace(record.original, translatedCore);
        record.translated = nextValue;
        if (node.isConnected) {
            setNodeValueSafely(node, nextValue);
        }
    }

    function processElementAttrs(el) {
        if (!el || el.nodeType !== Node.ELEMENT_NODE || isElementExcluded(el)) {
            return;
        }
        let attrMap = attrRecords.get(el);

        for (let i = 0; i < TRANSLATABLE_ATTRS.length; i += 1) {
            const attrName = TRANSLATABLE_ATTRS[i];
            if (!el.hasAttribute(attrName)) {
                continue;
            }
            const currentVal = el.getAttribute(attrName) || '';
            let record = attrMap ? attrMap.get(attrName) : undefined;

            if (!record) {
                if (shouldSkipText(currentVal)) {
                    continue;
                }
                if (!attrMap) {
                    attrMap = new Map();
                    attrRecords.set(el, attrMap);
                }
                record = { original: currentVal, translated: null };
                attrMap.set(attrName, record);
            } else if (currentVal !== record.original && currentVal !== record.translated) {
                if (shouldSkipText(currentVal)) {
                    attrMap.delete(attrName);
                    continue;
                }
                record.original = currentVal;
                record.translated = null;
            }

            if (!state.enabled) {
                if (el.isConnected) {
                    setAttrSafely(el, attrName, record.original);
                }
                continue;
            }

            const normalized = normalizeKey(record.original);
            const translatedCore = lookupTranslation(normalized);
            if (!translatedCore) {
                recordMissedTerm(normalized);
                continue;
            }

            const nextValue = preserveWhitespace(record.original, translatedCore);
            record.translated = nextValue;
            if (el.isConnected) {
                setAttrSafely(el, attrName, nextValue);
            }
        }
    }

    function restoreRoot(root) {
        if (!root) {
            return;
        }
        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
            null
        );
        let current = walker.currentNode;
        while (current) {
            if (current.nodeType === Node.TEXT_NODE) {
                const record = textRecords.get(current);
                if (record && current.isConnected) {
                    setNodeValueSafely(current, record.original);
                }
            } else if (current.nodeType === Node.ELEMENT_NODE) {
                const attrMap = attrRecords.get(current);
                if (attrMap && current.isConnected) {
                    attrMap.forEach((record, attrName) => {
                        setAttrSafely(current, attrName, record.original);
                    });
                }
                if (current.shadowRoot) {
                    restoreRoot(current.shadowRoot);
                }
            }
            current = walker.nextNode();
        }
    }

    function scanSubtree(root) {
        if (!root) {
            return;
        }
        if (root.nodeType === Node.TEXT_NODE) {
            processTextNode(root);
            return;
        }
        if (root.nodeType === Node.ELEMENT_NODE && isElementExcluded(root)) {
            return;
        }

        if (root.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
            observeRoot(root);
        }

        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
            null
        );
        let current = walker.currentNode;
        while (current) {
            if (current.nodeType === Node.TEXT_NODE) {
                processTextNode(current);
            } else if (current.nodeType === Node.ELEMENT_NODE) {
                if (!isElementExcluded(current)) {
                    processElementAttrs(current);
                    if (current.shadowRoot) {
                        scanSubtree(current.shadowRoot);
                    }
                }
            }
            current = walker.nextNode();
        }
    }

    function handleMutations(mutations) {
        if (state.isApplyingDom || !state.enabled) {
            return;
        }
        for (let i = 0; i < mutations.length; i += 1) {
            const mutation = mutations[i];
            if (mutation.type === 'childList') {
                const added = mutation.addedNodes;
                for (let j = 0; j < added.length; j += 1) {
                    const node = added[j];
                    if (node.nodeType === Node.TEXT_NODE) {
                        processTextNode(node);
                    } else if (node.nodeType === Node.ELEMENT_NODE) {
                        scanSubtree(node);
                    }
                }
            } else if (mutation.type === 'characterData') {
                if (mutation.target && mutation.target.nodeType === Node.TEXT_NODE) {
                    processTextNode(mutation.target);
                }
            } else if (mutation.type === 'attributes') {
                if (mutation.target && mutation.target.nodeType === Node.ELEMENT_NODE) {
                    processElementAttrs(mutation.target);
                }
            }
        }
    }

    function observeRoot(root) {
        if (!root || observedRoots.has(root)) {
            return;
        }
        observedRoots.add(root);
        const observer = new MutationObserver(handleMutations);
        observer.observe(root, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: TRANSLATABLE_ATTRS
        });
    }

    function runFullScan() {
        const targetRoot = document.body || document.documentElement;
        if (!targetRoot) {
            return;
        }
        if (!state.enabled) {
            restoreRoot(targetRoot);
            return;
        }
        scanSubtree(targetRoot);
    }

    function updateToggleButtonUI() {
        if (!toggleButton) {
            return;
        }
        toggleButton.style.display = state.showFloatingButton ? 'flex' : 'none';
        toggleButton.textContent = state.enabled ? '中' : 'EN';
        toggleButton.title = state.enabled
            ? '当前：中文界面（点击切换英文）'
            : '当前：英文原文（点击切换中文）';
        toggleButton.style.background = state.enabled ? '#1a73e8' : '#3c4043';
    }

    function createFloatingButton() {
        if (!IS_TOP_WINDOW || !state.showFloatingButton || toggleButton || !document.body) {
            return;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-ag-zh-ui', 'true');
        Object.assign(btn.style, {
            position: 'fixed',
            right: '18px',
            bottom: '18px',
            zIndex: '2147483647',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            color: '#ffffff',
            fontSize: '13px',
            fontWeight: '600',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25)',
            opacity: '0.88',
            transition: 'opacity 0.15s ease, background 0.15s ease',
            padding: '0'
        });

        btn.addEventListener('mouseenter', () => {
            btn.style.opacity = '1';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.opacity = '0.88';
        });
        btn.addEventListener('click', () => {
            toggleTranslationEnabled();
        });

        document.body.appendChild(btn);
        toggleButton = btn;
        updateToggleButtonUI();
    }

    function toggleTranslationEnabled() {
        state.enabled = !state.enabled;
        GM_setValue('enabled', state.enabled);
        updateToggleButtonUI();
        runFullScan();
    }

    function toggleFloatingButton() {
        state.showFloatingButton = !state.showFloatingButton;
        GM_setValue('showFloatingButtonV2', state.showFloatingButton);
        if (state.showFloatingButton && !toggleButton) {
            createFloatingButton();
        }
        updateToggleButtonUI();
    }

    function finishExportMissedTerms() {
        exportCollectActive = false;
        const merged = Array.from(exportCollectedTerms || missedTerms).sort();
        exportCollectedTerms = null;
        const payload = JSON.stringify(merged, null, 2);
        console.log('[Antigravity 汉化] 未命中本地词典词条:', merged);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(payload).then(() => {
                alert(`已导出 ${merged.length} 条未命中本地词典的词条到剪贴板（同时输出到控制台）。`);
            }).catch(() => {
                alert(`共 ${merged.length} 条未命中本地词典的词条，已输出到浏览器控制台。`);
            });
        } else {
            alert(`共 ${merged.length} 条未命中本地词典的词条，已输出到浏览器控制台。`);
        }
    }

    function exportMissedTerms() {
        if (!IS_TOP_WINDOW) {
            return;
        }
        exportCollectedTerms = new Set(missedTerms);
        exportCollectActive = true;
        GM_setValue('agZhExportReq', `${Date.now()}-${Math.random()}`);
        setTimeout(finishExportMissedTerms, 150);
    }

    function registerMenuCommands() {
        if (!IS_TOP_WINDOW) {
            return;
        }
        GM_registerMenuCommand('切换界面翻译（中 / 英）', toggleTranslationEnabled);
        GM_registerMenuCommand('显示/隐藏 右下角切换按钮', toggleFloatingButton);
        GM_registerMenuCommand('导出未命中本地词典词条（含子框架）', exportMissedTerms);
    }

    function syncCrossFrameState() {
        if (typeof GM_addValueChangeListener !== 'function') {
            return;
        }
        GM_addValueChangeListener('enabled', (name, oldVal, newVal, remote) => {
            if (!remote) {
                return;
            }
            state.enabled = Boolean(newVal);
            updateToggleButtonUI();
            runFullScan();
        });
        GM_addValueChangeListener('showFloatingButtonV2', (name, oldVal, newVal, remote) => {
            if (!remote) {
                return;
            }
            state.showFloatingButton = Boolean(newVal);
            if (state.showFloatingButton && !toggleButton) {
                createFloatingButton();
            }
            updateToggleButtonUI();
        });
        GM_addValueChangeListener('agZhExportReq', (name, oldVal, newVal, remote) => {
            if (!remote || IS_TOP_WINDOW) {
                return;
            }
            GM_setValue('agZhFrameMissed', {
                ts: Date.now(),
                nonce: Math.random(),
                items: Array.from(missedTerms)
            });
        });
        GM_addValueChangeListener('agZhFrameMissed', (name, oldVal, newVal, remote) => {
            if (!remote || !IS_TOP_WINDOW || !exportCollectActive || !exportCollectedTerms) {
                return;
            }
            if (newVal && Array.isArray(newVal.items)) {
                for (let i = 0; i < newVal.items.length; i += 1) {
                    exportCollectedTerms.add(newVal.items[i]);
                }
            }
        });
    }

    function hookHistoryNavigation() {
        const rawPushState = history.pushState;
        const rawReplaceState = history.replaceState;

        history.pushState = function (...args) {
            const ret = rawPushState.apply(this, args);
            runFullScan();
            return ret;
        };

        history.replaceState = function (...args) {
            const ret = rawReplaceState.apply(this, args);
            runFullScan();
            return ret;
        };

        window.addEventListener('popstate', runFullScan);
    }

    function onDomReady() {
        createFloatingButton();
        runFullScan();
    }

    function init() {
        registerMenuCommands();
        syncCrossFrameState();
        hookHistoryNavigation();
        observeRoot(document.documentElement || document);

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
        } else {
            onDomReady();
        }
    }

    init();
})();
