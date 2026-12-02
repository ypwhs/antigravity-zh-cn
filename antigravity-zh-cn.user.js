// ==UserScript==
// @name         Antigravity 界面汉化
// @namespace    https://antigravity.google.com/
// @version      1.6.2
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
        'orchestrator settings': '主控（Orchestrator）设置',
        'choose the models orchestrator uses. a larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.': '选择主控（Orchestrator）使用的模型。用更强的规划模型搭配更快的执行模型，可用更少 token 获得高质量结果。',
        'orchestrator model': '主控模型（Orchestrator）',
        'plans the work, makes design decisions, and reviews the result. pick a top-tier model. you can also pick one per conversation from the orchestrator row in the model menu.': '负责制定方案、做设计决策和审查结果，建议选择高阶模型。也可在模型菜单的 Orchestrator 栏按对话单独切换。',
        'executor model': '执行模型（Executor）',
        'carries out the plan: searches, edits, builds, and tests. pick a faster, cheaper model.': '负责按方案搜索、编辑、构建和测试，建议选择更快、更省成本的模型。',
        'gemini models': 'Gemini 模型',
        'claude and gpt models': 'Claude 与 GPT 模型',
        'weekly limit remaining': '本周剩余配额',
        'five hour limit remaining': '5 小时剩余配额',
        'daily limit remaining': '每日剩余配额',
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
        'orchestrator': '主控（Orchestrator）',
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
        'interview me to align on a plan.': '通过问答明确方案细节。',
        'invoke a browser agent for web tasks.': '调用浏览器智能体执行网页任务。',
        'invoke a team of agents to autonomously tackle large projects.': '调用多智能体协作团队处理大型项目。',
        'invoke the boost multi-agent orchestrator for complex tasks.': '调用 Boost 多智能体协作模式处理复杂任务。',
        'plan carefully before executing a task.': '执行任务前先制定详细计划。',
        'reflect on recent successes or corrections to capture reusable skills or rules.': '总结近期的成功经验或纠正记录，沉淀为可复用的技能或规则。',
        'run an instruction on a recurring schedule or as a one-time timer.': '按定时计划循环执行或定时执行一次指令。',
        'run until the specified goal is completely finished.': '持续运行直至彻底完成指定目标。',
        'teach the user a new skill or concept, within this workspace.': '在当前工作区中讲解新技能或概念。',

        // 前端资源包全量补齐词条（v1.5.0）
        'a license or project selection is required to use antigravity.': '使用 Antigravity 需要先选择许可证或项目。',
        'account connected.': '账户已连接。',
        'account connection was not completed.': '未完成账户连接。',
        'action required': '需要操作',
        'admin escalation': '管理员权限提升',
        'administrator access (uac)': '管理员权限（UAC）',
        'antigravity would like to use the browser.': 'Antigravity 请求使用浏览器。',
        'any error messages seen when trying to log in': '登录时看到的报错信息',
        'apps connected to your account': '已连接到账户的应用',
        'authenticated as': '当前已登录为',
        'authentication required': '需要身份验证',
        'authentication expired': '身份验证已过期',
        'authorization code': '授权码',
        'authorization code sign-in is unavailable in this version.': '当前版本不支持授权码登录。',
        'available licenses': '可用许可证',
        'baseline model quota reached': '基础模型配额已用完',
        'billing model': '计费模式',
        'business account sign in': '企业账户登录',
        'choose a subscription': '选择订阅方案',
        'choose region': '选择地区',
        'connect an account so the agent can run automations.': '连接账户以便智能体运行自动化任务。',
        'connect an account so the agent can use this app.': '连接账户以便智能体使用该应用。',
        'connect github': '连接 GitHub',
        'connect your account to browse': '连接账户以浏览',
        'contact your administrator to set up gemini enterprise for this project': '请联系管理员为此项目配置 Gemini Enterprise',
        'continue with google': '使用 Google 账号继续',
        'continue with google cloud': '使用 Google Cloud 继续',
        'copy gh auth login command': '复制 gh auth login 命令',
        'could not create project': '无法创建项目',
        'couldn\'t switch accounts:': '无法切换账户：',
        'create a token': '创建令牌',
        'daily conversation limit reached': '已达每日对话次数上限',
        'daily environment time used': '今日环境使用时长',
        'deny setting up browser': '拒绝配置浏览器',
        'describe your auth or billing issue...': '请描述你遇到的账号或账单问题...',
        'enable fine-grained github permissions and define the org, repository, and resource-level access the agent is allowed to use.': '启用细粒度 GitHub 权限，指定允许智能体访问的组织、仓库及资源级别权限。',
        'enable the plugin to sign in.': '启用插件后即可登录。',
        'enable this plugin to manage its accounts.': '启用此插件以管理其账户。',
        'enter google cloud project details': '输入 Google Cloud 项目信息',
        'enter authorization code...': '输入授权码...',
        'execution identity': '执行身份',
        'failed to inspect license for this project': '检查此项目的许可证失败',
        'failed to refresh credentials': '刷新凭据失败',
        'failed to save token to ~/.env': '保存令牌到 ~/.env 失败',
        'failed to validate the saved github token.': '验证已保存的 GitHub 令牌失败。',
        'finish signing in in your browser.': '请在浏览器中完成登录。',
        'finish signing in to': '完成登录：',
        'for antigravity business consumption options, see': '有关 Antigravity Business 的用量计费选项，请参阅',
        'github api rate limit exceeded. try again shortly.': 'GitHub API 请求速率超出限制，请稍后再试。',
        'github rejected `gh_token`. update or unset it, then restart the app.': 'GitHub 拒绝了 `GH_TOKEN`，请更新或取消设置后重启应用。',
        'github: not signed in': 'GitHub：未登录',
        'go to accounts': '前往账户设置',
        'google (internal)': 'Google（内部）',
        'google antigravity terms of service': 'Google Antigravity 服务条款',
        'google cloud project id': 'Google Cloud 项目 ID',
        'google one referral': 'Google One 推荐',
        'google privacy policy': 'Google 隐私政策',
        'having trouble signing in?': '登录遇到问题？',
        'insufficient ai credits': 'AI 额度不足',
        'log back in': '重新登录',
        'log in': '登录',
        'log in to use the agent': '登录后即可使用智能体',
        'manage license': '管理许可证',
        'managed by enterprise gateway': '由企业网关统一管理',
        'model quota reached': '模型配额已用完',
        'needs re-auth': '需要重新认证',
        'needs reconnect': '需要重新连接',
        'no license': '无许可证',
        'no models are available for your current project or account. please check your project settings and iam permissions.': '当前项目或账户没有可用模型，请检查项目设置和 IAM 权限。',
        'no sign-in needed': '无需登录',
        'no sign-in required. this app is ready to use.': '无需登录，该应用已可直接使用。',
        'non-admin': '非管理员',
        'organization prepaid wallet is empty': '组织预付费余额已用完',
        'organizations': '组织',
        'other license': '其他许可证',
        'other sign-in options': '其他登录方式',
        'paste auth code': '粘贴授权码',
        'paste authorization code': '粘贴授权码',
        'paste code': '粘贴授权码',
        'paste the code shown after you sign in.': '粘贴登录后显示的授权码。',
        'pay as you go': '按量付费',
        'pay only for the tokens you use, billed through gemini platform.': '仅按实际使用的 token 计费，通过 Gemini 平台结算。',
        'plan upgrade required': '需要升级订阅套餐',
        'platform token': '平台令牌',
        'please sign in using the antigravity sidebar panel to view this page.': '请通过 Antigravity 侧边栏面板登录以查看此页面。',
        'please verify your account to continue using': '请先验证你的账户以继续使用',
        'please verify your account, then sign in again to continue. learn more by visiting our': '请验证账户后重新登录以继续使用。了解更多请访问我们的',
        'pricing is based on public api pricing': '定价基于公开 API 费率',
        'prohibited use policy': '禁止使用政策',
        'provide google cloud project': '填写 Google Cloud 项目',
        'reason for opting out': '退出原因',
        'refresh all credentials': '刷新全部凭据',
        'refresh gcert credentials': '刷新 gcert 凭据',
        'refreshed credentials for all automations.': '已刷新所有自动化任务的凭据。',
        'select billing model': '选择计费模式',
        'select license': '选择许可证',
        'share your referral link with friends': '与好友分享你的邀请链接',
        'sign in again': '重新登录',
        'sign in in your browser, then paste the authorization code shown on the callback page.': '请在浏览器中登录，然后将回调页面显示的授权码粘贴到此处。',
        'sign in required': '需要登录',
        'sign in required.': '需要登录。',
        'sign in to an app once and your agent can use it on any device. open an app to see the account it uses or to disconnect it.': '只需登录一次应用，智能体即可在任意设备上使用。打开应用可查看当前登录账户或断开连接。',
        'sign in to finish setting up this plugin.': '请登录以完成此插件配置。',
        'sign-in didn\'t finish. try again.': '登录未完成，请重试。',
        'sign-in failed:': '登录失败：',
        'signed-in accounts': '已登录账户',
        'sorry, this account is ineligible to use': '抱歉，当前账户暂无资格使用',
        'subscription': '订阅套餐',
        'telemetry is disabled in settings': '设置中已关闭遥测统计',
        'telemetry is off for this conversation.': '当前对话已关闭遥测统计。',
        'telemetry is turned off for your account.': '当前账户已关闭遥测统计。',
        'terms and privacy:': '服务条款与隐私声明：',
        'terms of service & data use': '服务条款与数据使用说明',
        'there was an error with your authentication. to log in, click': '身份验证出现错误，请点击登录',
        'there was an unexpected issue setting up your account.': '配置账户时发生意外问题。',
        'this google cloud project is not supported. input a different project, or sign in with another account.': '不支持此 Google Cloud 项目，请输入其他项目 ID 或切换其他账户登录。',
        'to use the agent, please login': '请先登录以使用智能体',
        'toggle google cloud projects': '切换 Google Cloud 项目',
        'unauthenticated': '未验证',
        'use advanced sso config': '使用高级 SSO 配置',
        'use antigravity through your gemini subscription.': '通过 Gemini 订阅套餐使用 Antigravity。',
        'use this if your admin gave you a wif config. paste it below to sign in.': '如果管理员为你提供了 WIF 配置，请粘贴到下方进行登录。',
        'verification required': '需要验证',
        'verify that these licenses were provided by your administrator and that you trust the project id before proceeding. account activity and data may be logged by your organization.': '继续前请确认这些许可证由管理员提供且你信任该项目 ID。组织可能会记录账户活动与数据。',
        'waiting for you to finish signing in...': '等待你完成登录...',
        'what functionality you expect your account tier to have available that is missing': '当前账户等级缺少了哪些你期望可用的功能',
        'what quota or feature is being incorrectly limited': '哪些配额或功能被错误限制了',
        'wif config': 'WIF 配置',
        'your antigravity use will be associated with provided project.': '你的 Antigravity 使用记录将关联到所提供的项目。',
        'your antigravity use will be associated with provided project. make sure you trust the project id before proceeding. account activity and data may be logged by your organization.': '你的 Antigravity 使用记录将关联到所提供的项目。继续前请确认信任该项目 ID，组织可能会记录账户活动与数据。',
        'your organization has run out of antigravity funds. prompt generation is paused until your administrator adds funds.': '所在组织的 Antigravity 额度已耗尽，在管理员充值前提示词生成已暂停。',
        'your quota for this model has been reached.': '该模型的配额已用完。',
        'your session has expired. please log back in to continue.': '会话已过期，请重新登录以继续。',
        'your sign-in needs an update.': '登录状态需要更新。',
        'a label for this computer when you connect from another device. changing it reconnects.': '从其他设备连接时用于标识此电脑的名称。修改后会重新建立连接。',
        'a nickname for identifying this application in the companion website. changing this will restart the connection.': '在配套网页端中用于识别此应用的昵称。修改后会重启连接。',
        'a shell setup script run before every command the agent executes in this project. overrides the global script.': '智能体在此项目中执行每条命令前都会运行的 Shell 初始化脚本，会覆盖全局脚本。',
        'accessibility': '辅助功能',
        'active environment: os=': '当前环境：os=',
        'add shortcut': '添加快捷键',
        'all active antigravity shortcuts and user keybinding overrides are managed directly by vs code.': '所有已启用的 Antigravity 快捷键和用户键位覆盖均由 VS Code 直接管理。',
        'all terminal commands require review. the agent can read or write to any file in the machine.': '所有终端命令都需要人工确认。智能体可读写本机上的任意文件。',
        'antigravity (agy) style': 'Antigravity（AGY）风格',
        'app update required': '需要更新应用',
        'application menu': '应用菜单',
        'auto (detected)': '自动（已检测）',
        'auto-detect (browser defaults)': '自动检测（跟随浏览器默认）',
        'automatically pin conversations when you send a message. unpin as needed to keep your pinned list focused.': '发送消息时自动固定对话。需要精简置顶列表时可手动取消固定。',
        'available dictation languages': '可用听写语言',
        'background tasks and terminals agents left running, across all conversations.': '所有对话中智能体仍在后台运行的任务与终端。',
        'built to help, not hurt': '以助力而非干扰为原则',
        'by default, agents work in folders you choose and ask before sensitive changes. adjust this anytime in settings.': '默认情况下，智能体只在你选择的文件夹中工作，并在敏感修改前询问。可随时在设置中调整。',
        'change vcs in general settings, under advanced': '请在“通用设置 → 高级”中更改版本控制系统',
        'check that the microphone is unmuted and the right input device is selected.': '请检查麦克风是否未静音，并已选择正确的输入设备。',
        'choose between non-colliding vs code defaults or standalone antigravity chords.': '在不冲突的 VS Code 默认快捷键与独立 Antigravity 组合键之间选择。',
        'command palette': '命令面板',
        'constrain voice dictation to selected languages in priority order. leave empty to auto-detect.': '将语音听写限制为按优先级排列的所选语言；留空则自动检测。',
        'controls permissions for remote conversations.': '控制远程对话的权限级别。',
        'controls whether terminal commands require your approval before running. note: a change to this setting will only apply to new messages sent to the agent. in-progress responses will use the previous setting value.': '控制终端命令运行前是否需要人工确认。注意：此设置的更改仅对后续新发送的消息生效，正在进行中的回复将继续沿用原有设置。',
        'controls whether terminal commands require your approval before running. note: a change to this setting will only apply to new messages sent to the agent. in-progress responses will use the previous setting value': '控制终端命令运行前是否需要人工确认。注意：此设置的更改仅对后续新发送的消息生效，正在进行中的回复将继续沿用原有设置',
        'controls how much time and quota the model spends reasoning before responding. higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use.': '控制模型在回复前投入推理的时间与配额。更高的思考力度可提升难题准确率，但回复会更慢且消耗更多配额。',
        'create a new jj workspace from your initial prompt. customize in general settings, under advanced.': '根据首条提示词创建新的 JJ 工作区，可在“通用设置 → 高级”中自定义。',
        'custom flags': '自定义特性开关',
        'custom flag to turn on': '要开启的自定义特性开关',
        'customize sidebar': '自定义侧边栏',
        'dark mode': '深色模式',
        'default (gemini pro)': '默认（Gemini Pro）',
        'default workspace vcs': '默认工作区版本控制（VCS）',
        'dictation language options': '听写语言选项',
        'disables all safety barriers for maximal iteration velocity.': '关闭所有安全拦截，追求最大执行效率。',
        'downloading update': '正在下载更新',
        'edit shortcut': '编辑快捷键',
        'electron (android desktop)': 'Electron（Android 桌面端）',
        'electron (desktop)': 'Electron（桌面端）',
        'electron (gemini app)': 'Electron（Gemini 应用）',
        'enable telemetry in settings before changing per-conversation telemetry.': '更改单个对话的遥测设置前，请先在设置中启用遥测。',
        'extension': '扩展',
        'extension (antigravity ide)': '扩展（Antigravity IDE）',
        'extension (cider)': '扩展（Cider）',
        'extension (eclipse)': '扩展（Eclipse）',
        'extension (vs code)': '扩展（VS Code）',
        'extension (visual studio)': '扩展（Visual Studio）',
        'failed to parse settings. fix and restart.': '解析设置文件失败，请修复后重启。',
        'feature environment override': '特性环境覆盖',
        'get notified when the agent needs your attention or completes a task.': '在智能体需要你处理或完成任务时接收通知。',
        'go to the machine you are controlling and quit antigravity. it installs pending updates the next time it starts.': '请在受控设备上退出 Antigravity，下次启动时将自动安装待处理的更新。',
        'how loud antigravity\'s voice is.': 'Antigravity 语音播报音量。',
        'inbox mode': '收件箱模式',
        'inspect live bindings or record custom key chords filtered to': '查看当前生效的快捷键或录制自定义组合键，筛选范围为',
        'install update': '安装更新',
        'installing update': '正在安装更新',
        'keep running conversations in a separate working section instead of in the inbox.': '将运行中的对话单独显示在“进行中”分组，而不在收件箱中混排。',
        'legacy dark': '经典深色',
        'legacy light': '经典浅色',
        'link settings': '链接设置',
        'listening. ask anything.': '正在聆听，请随时提问。',
        'local windows environment': '本地 Windows 环境',
        'logs each telemetry event to the browser\'s devtools console as it fires, with the click or key that caused it. stays on across reloads until you turn it off.': '将每次触发的遥测事件及对应的点击/按键记录到浏览器 DevTools 控制台。开启后跨刷新保留，直到手动关闭。',
        'microphone access is blocked by your operating system. grant microphone permission in system settings and try again.': '系统拦截了麦克风权限，请在系统设置中授权后重试。',
        'microphone is already in use by another recording session.': '麦克风正被另一个录音会话占用。',
        'move idle inbox conversations to resolved automatically after the selected time.': '在选定时间后自动将空闲的收件箱对话移至“已解决”。',
        'mute voice mic': '静音语音麦克风',
        'mute voice speaker': '静音语音扬声器',
        'no custom flag matches your search.': '没有匹配搜索条件的自定义开关。',
        'no matching flags': '没有匹配的开关',
        'no microphone was found on this machine. connect or enable an input device and try again.': '未检测到麦克风设备，请连接或启用输入设备后重试。',
        'no settings match "': '没有匹配的设置“',
        'open preferences': '打开偏好设置',
        'open settings menu': '打开设置菜单',
        'override feature environment': '覆盖特性环境',
        'pick one of these themes under preset in settings > appearance.': '可在“设置 → 外观 → 预设”中选择以下主题。',
        'press keys...': '请按下按键...',
        'print telemetry to the console': '在控制台输出遥测日志',
        'quiet': '静默',
        'reload app': '重新加载应用',
        'reload this window.': '重新加载当前窗口。',
        'remote control isn\'t active on this instance. enable it in': '当前实例未开启远程控制，请先前往开启：',
        'remote control link': '远程控制链接',
        'remove shortcut': '移除快捷键',
        'requires manual confirmation.': '需要人工确认。',
        'requires manual review for all terminal commands and file accesses outside of the working folders.': '所有终端命令以及工作文件夹外的访问均需人工确认。',
        'reset to preset': '恢复为预设',
        'run the app against a linux environment. connecting relaunches the app into the selected wsl distro.': '在 Linux 环境中运行应用。连接后将重启并切换到所选的 WSL 发行版。',
        'screen recording': '屏幕录制',
        'search flags': '搜索特性开关',
        'search languages to add (e.g. english, spanish, 中文, yue)...': '搜索要添加的语言（如 English、Spanish、中文、yue）...',
        'search settings': '搜索设置',
        'select theme': '选择主题',
        'select a folder.': '选择一个文件夹。',
        'select the workspace type that will be used for new conversations started with the new workspace option.': '选择使用“新建工作区”启动新对话时默认创建的工作区类型。',
        'selected dictation languages': '已选听写语言',
        'settings -': '设置 -',
        'settings search results': '设置搜索结果',
        'settings unavailable': '设置不可用',
        'simulate a different host (electron, desktop or mobile web, extension, remote control, or installed pwa).': '模拟不同的宿主环境（Electron、桌面/移动网页端、扩展、远程控制或已安装的 PWA）。',
        'simulate a different user cohort (google, external, enterprise).': '模拟不同的用户群体（Google 内部、外部用户、企业用户）。',
        'simulate running on a different os.': '模拟运行在不同的操作系统上。',
        'standalone': '独立窗口',
        'standalone terminals': '独立终端',
        'switch mic': '切换麦克风',
        'switch to this computer': '切换到本机',
        'sync jj worktrees to head': '同步 JJ Worktree 至 HEAD',
        'sync newly created jj worktrees to head when starting a conversation.': '开始对话时将新建的 JJ Worktree 同步到 HEAD。',
        'system default app': '系统默认应用',
        'system settings': '系统设置',
        'telemetry': '遥测统计',
        'terminal command automatically proceeds if the command runs inside the sandbox. otherwise, it requests review.': '沙箱内的终端命令自动执行；超出沙箱时需人工确认。',
        'terminal commands automatically proceed inside the sandbox. a command that needs to leave the sandbox proceeds only if an agent judges it reversible, and otherwise requests review.': '沙箱内的终端命令自动执行；需要离开沙箱的命令仅在智能体判断为可逆时继续，否则请求人工确认。',
        'terminal window': '终端窗口',
        'the agent always asks for confirmation before executing terminal commands (except those in the allow list).': '执行终端命令前智能体始终请求确认（白名单命令除外）。',
        'the app is currently connected to a wsl distro. reopening locally relaunches it directly on windows.': '应用当前已连接到 WSL 发行版。改回本地打开将直接在 Windows 上重启应用。',
        'the voice used in voice mode. powered by gemini live.': '语音模式使用的音色，由 Gemini Live 提供支持。',
        'thinking effort': '思考力度',
        'this shortcut is reserved by browser tabs and may not trigger in web mode. it works in the desktop hub or installed pwa.': '该快捷键被浏览器标签页保留，在网页端可能无法触发，可在桌面端 Hub 或已安装的 PWA 中使用。',
        'toggle between light/dark themes': '切换浅色/深色主题',
        'toggle virtual machine': '切换虚拟机',
        'try out early-stage features before they ship. these may be changed or removed at any time. these features are experimental, and we make no guarantees about performance or functionality.': '抢先体验尚未正式发布的早期功能。实验性功能可能随时调整或移除，且不对其性能与稳定性作保证。',
        'turn on a flag you don\'t have': '开启未持有的开关',
        'type a voice variant name, such as rev27.': '输入语音变体名称，例如 rev27。',
        'unsandboxed commands': '非沙箱命令',
        'update available': '有可用更新',
        'updating will restart the server and apply the latest changes.': '更新将重启服务并应用最新改动。',
        'useful for typical development with an emphasis on security. it prioritizes safety over speed by requiring manual approval for all terminal commands and files outside the project directory.': '适合注重安全性的常规开发。所有终端命令及项目目录外的文件访问均需人工审批，安全优先。',
        'user type': '用户类型',
        'vcs used when creating a new workspace, including workspaces generated based off your initial prompt.': '新建工作区（包括根据首条提示词生成的工作区）使用的版本控制系统。',
        'voice dictation unavailable': '语音听写不可用',
        'voice engine': '语音引擎',
        'voice engine address': '语音引擎地址',
        'voice speed': '语音语速',
        'voices': '音色列表',
        'vs code default': 'VS Code 默认',
        'vs code keyboard shortcuts': 'VS Code 快捷键',
        'web (desktop)': '网页端（桌面）',
        'web (desktop, pwa)': '网页端（桌面，PWA）',
        'web (desktop, remote agents)': '网页端（桌面，远程智能体）',
        'web (desktop, remote agents, pwa)': '网页端（桌面，远程智能体，PWA）',
        'web (desktop, remote control)': '网页端（桌面，远程控制）',
        'web (desktop, remote control, pwa)': '网页端（桌面，远程控制，PWA）',
        'web (mobile)': '网页端（移动）',
        'web (mobile, pwa)': '网页端（移动，PWA）',
        'web (mobile, remote agents)': '网页端（移动，远程智能体）',
        'web (mobile, remote agents, pwa)': '网页端（移动，远程智能体，PWA）',
        'web (mobile, remote control)': '网页端（移动，远程控制）',
        'web (mobile, remote control, pwa)': '网页端（移动，远程控制，PWA）',
        'when enabled, the values below replace the auto-detected os, host, and user type used for feature gating.': '启用后，下方配置的值将替代自动检测的系统、宿主和用户类型用于特性灰度判断。',
        'whatever the voice-engine-addr flag serves you.': '由 voice-engine-addr 参数指定的服务地址。',
        'windows subsystem for linux': '适用于 Linux 的 Windows 子系统（WSL）',
        'working section': '进行中分组',
        'worktrees are a git feature. this folder is shared as is.': 'Worktree 为 Git 功能，当前文件夹将直接共享使用。',
        'add hook card': '添加钩子卡片',
        'add network secret': '添加网络密钥',
        'add new handler to': '添加新处理器到',
        'add your api key or configuration to use this plugin.': '请填写 API Key 或相关配置以使用此插件。',
        'agent hooks configuration': '智能体钩子配置',
        'agent options': '智能体选项',
        'agent script': '智能体脚本',
        'agents options': '智能体选项',
        'agents created by': '由以下创建的智能体：',
        'all tools (*)': '全部工具 (*)',
        'api key for arize ax': 'Arize AX 的 API Key',
        'api key for meshy 3d generation': 'Meshy 3D 生成的 API Key',
        'arize api key': 'Arize API Key',
        'build with google': 'Build with Google',
        'bundle installation is not available.': '当前不支持安装 Bundle。',
        'bundle membership updates are not available.': '当前不支持更新 Bundle 成员。',
        'bundles': '插件包（Bundles）',
        'change schedule': '修改定时计划',
        'cloud automation credentials expire soon — renew to keep runs going.': '云端自动化凭据即将过期，请及时续期以免影响运行。',
        'code in the environment can read this value directly. use network secrets for api keys instead.': '环境中的代码可直接读取此变量值。API Key 请改用网络密钥保存。',
        'commands': '命令',
        'commands and files these agents can use.': '这些智能体可使用的命令和文件。',
        'configured servers': '已配置的服务器',
        'connectors': '连接器',
        'copy config file path': '复制配置文件路径',
        'could not determine mcp config file path. please check your home directory settings.': '无法确定 MCP 配置文件路径，请检查主目录设置。',
        'couldn\'t load plugin configuration.': '无法加载插件配置。',
        'credentials for one or more automations expire in less than a week.': '一个或多个自动化任务的凭据将在一周内过期。',
        'credentials stay on this machine and are only sent to the domains listed.': '凭据仅保存在本机，并仅发送到所列域名。',
        'curated sets of plugins for common workflows and roles.': '面向常见工作流与角色的精选插件包。',
        'custom agent error:': '自定义智能体错误：',
        'customizations views': '自定义配置视图',
        'daily': '每天',
        'day of the month': '每月几号',
        'day of the week': '星期几',
        'delete handler': '删除处理器',
        'delete hook': '删除钩子',
        'delete mcp server': '删除 MCP 服务器',
        'delete network secret': '删除网络密钥',
        'delete skill': '删除技能',
        'disabled. open details to finish setup or enable.': '已禁用，打开详情完成设置或启用。',
        'disabled. open the plugin page to finish setup.': '已禁用，打开插件页完成配置。',
        'disabling or removing this bundle doesn\'t affect it.': '禁用或移除此插件包不会对其造成影响。',
        'dynatrace api token': 'Dynatrace API 令牌',
        'encountered an error while running the plugin.': '运行插件时发生错误。',
        'enter the configuration values this mcp server needs. saving restarts the server with them.': '填写此 MCP 服务器所需的配置参数，保存后将使用新配置重启服务。',
        'enter value (hidden after saving; multiline supported)': '输入值（保存后隐藏，支持多行）',
        'error fetching mcp prompt': '获取 MCP 提示词失败',
        'events': '事件',
        'every day': '每天',
        'every hour': '每小时',
        'every week': '每周',
        'every weekday': '每个工作日',
        'explore other marketplace customizations': '探索插件市场中的更多自定义配置',
        'failed to create automation.': '创建自动化任务失败。',
        'failed to delete plugin. please try again.': '删除插件失败，请重试。',
        'failed to delete skill. please try again.': '删除技能失败，请重试。',
        'failed to toggle plugin. please try again.': '切换插件启用状态失败，请重试。',
        'find plugins - bundles of skills, agents, mcp servers, ui extensions and more, and install them in one click.': '查找包含技能、智能体、MCP 服务器与界面扩展的插件包，并一键安装。',
        'find skills, agents, and more in the marketplace.': '在插件市场中查找技能、智能体和更多扩展。',
        'fires after a tool step completes.': '工具步骤执行完成后触发。',
        'fires after tool calls finish.': '工具调用结束后触发。',
        'fires before a tool step executes.': '工具步骤执行前触发。',
        'fires before the model is called.': '调用模型前触发。',
        'fires when the execution loop terminates.': '执行循环终止时触发。',
        'for example: every morning, summarize new bugs assigned to me and anything that changed overnight.': '例如：每天早上总结分配给我的新缺陷和夜间变更。',
        'for example: morning bug summary': '例如：每日早间缺陷汇总',
        'from event': '触发事件',
        'get api key': '获取 API Key',
        'getting scripts...': '正在获取脚本...',
        'handler #': '处理器 #',
        'hook will only trigger if the tool name matches run_command or view_file.': '仅当工具名称为 run_command 或 view_file 时触发钩子。',
        'hook will only trigger if the tool name matches run_command.': '仅当工具名称为 run_command 时触发钩子。',
        'hook will only trigger if the tool name starts with browser_.': '仅当工具名称以 browser_ 开头时触发钩子。',
        'hook will trigger if any tool is executed.': '执行任意工具时均触发钩子。',
        'hourly': '每小时',
        'how often': '执行频率',
        'ignore events emitted by automated review or robot accounts (groupagent-*).': '忽略自动评审或机器人账号（groupagent-*）触发的事件。',
        'ignore events triggered by the automation owner to avoid self-trigger loops.': '忽略自动化任务所有者自身触发的事件，防止循环触发。',
        'include default customizations, such as default skills.': '包含默认自定义配置（例如默认技能）。',
        'include jetski default customizations': '包含 Jetski 默认自定义配置',
        'install or enable the google drive plugin in customizations to search files with @drive: or paste drive links': '请在“自定义配置”中安装或启用 Google Drive 插件，即可通过 @drive: 搜索文件或粘贴云端硬盘链接',
        'install this plugin to see the commands it adds, along with its skills, agents and mcp servers.': '安装此插件后即可查看其新增的命令、技能、智能体和 MCP 服务器。',
        'installed separately': '单独安装',
        'kept outside your environment and sent only on requests to allowed hosts.': '保存在运行环境外部，仅在向允许的主机发起请求时附带发送。',
        'last run': '上次运行',
        'loading apps...': '正在加载应用...',
        'loading available plugins...': '正在加载可用插件...',
        'loading bundles...': '正在加载插件包...',
        'loading connectors...': '正在加载连接器...',
        'loading customizations...': '正在加载自定义配置...',
        'loading hooks...': '正在加载钩子...',
        'loading installed plugins...': '正在加载已安装插件...',
        'loading mcp servers...': '正在加载 MCP 服务器...',
        'loading plugins...': '正在加载插件...',
        'loading runs...': '正在加载运行记录...',
        'loading skills...': '正在加载技能...',
        'managed by plugin': '由插件管理',
        'marketplace notice': '市场提示',
        'matches this automation\'s active identity.': '匹配当前自动化任务的执行身份。',
        'mcp authentication error:': 'MCP 身份验证错误：',
        'mcp configuration error:': 'MCP 配置错误：',
        'mcp install error:': 'MCP 安装错误：',
        'mcp restart error:': 'MCP 重启错误：',
        'mcp server error': 'MCP 服务器错误',
        'mcp servers disabled': 'MCP 服务器已禁用',
        'meshy api key': 'Meshy API Key',
        'missing a repository? configure on github': '找不到某个仓库？前往 GitHub 配置授权',
        'new agent': '新建智能体',
        'new agent script': '新建智能体脚本',
        'new automation': '新建自动化任务',
        'new hook name': '新钩子名称',
        'next run': '下次运行',
        'no apps connected yet. connect one from marketplace.': '暂未连接应用，可从插件市场连接。',
        'no bundles available.': '暂无可用插件包。',
        'no custom agents yet.': '暂无自定义智能体。',
        'no customizations match your search.': '没有匹配的自定义配置。',
        'no handlers configured for': '尚未配置处理器：',
        'no mcp servers installed': '未安装任何 MCP 服务器',
        'no mcp servers yet. use add to browse the store.': '暂无 MCP 服务器，点击“添加”浏览商店。',
        'no matching plugins found.': '未找到匹配的插件。',
        'no plugin loads from this folder.': '此文件夹中未加载到插件。',
        'no plugins available': '暂无可用插件',
        'no plugins available in the marketplace.': '插件市场暂无可用插件。',
        'no plugins available.': '暂无可用插件。',
        'no runs yet': '暂无运行记录',
        'no skills available': '暂无可用技能',
        'no skills or rules match this filter.': '没有符合筛选条件的技能或规则。',
        'not scheduled': '未设置定时计划',
        'nothing is always allowed. you\'ll be asked before this plugin makes changes.': '尚未设置永久允许的操作。此插件进行更改前都会询问确认。',
        'number of hours': '间隔小时数',
        'on a schedule': '按定时计划',
        'paste .env entries': '粘贴 .env 配置项',
        'paste a single key=value line or fill fields below': '粘贴单行 KEY=VALUE，或在下方填写字段',
        'paused. resume it to schedule the next run.': '已暂停。恢复后将排期下次运行。',
        'plugin details': '插件详情',
        'plugin installation is not available.': '当前不支持安装插件。',
        'plugin metadata': '插件元数据',
        'plugin operation error:': '插件操作错误：',
        'plugin removal is not available.': '当前不支持卸载插件。',
        'plugin update required': '插件需要更新',
        'plugins are packaged collections of skills and mcps to help the agent': '插件是打包好的技能与 MCP 工具集合，用于扩展智能体能力',
        'plugins are packaged collections of skills and mcps to help the agent in': '插件是打包好的技能与 MCP 工具集合，用于协助智能体处理',
        'plugins are unavailable until your organization\'s policy loads.': '在所在组织的策略加载完成前，插件暂不可用。',
        'plugins options': '插件选项',
        'post invocation': '调用后（Post Invocation）',
        'post tool use': '工具调用后（Post Tool Use）',
        'pre invocation': '调用前（Pre Invocation）',
        'pre tool use': '工具调用前（Pre Tool Use）',
        'prompt to run when triggered...': '触发时执行的提示词...',
        'refresh mcp servers': '刷新 MCP 服务器',
        'remove trigger': '移除触发器',
        'removed from the marketplace. stays installed until you uninstall it.': '已从插件市场下架。在手动卸载前仍保持已安装状态。',
        'replace secret': '替换密钥',
        'replacing removes the currently installed plugin and installs the new one in its place.': '替换将移除当前已安装的插件，并安装新版插件。',
        'review bundle before adding': '添加前请先检查插件包内容',
        'run a prompt on a schedule, like a morning summary of yesterday\'s changes. runs show up here.': '按计划定时运行提示词（例如每天早上总结昨日变更），运行记录会显示在这里。',
        'run error': '运行错误',
        'runs': '运行记录',
        'runs as': '运行身份',
        'save configuration': '保存配置',
        'save secret': '保存密钥',
        'saved securely. secret values are hidden after saving.': '已安全保存。密钥内容在保存后将隐藏显示。',
        'schedule': '定时计划',
        'scheduled run finished.': '定时任务运行完成。',
        'schedules only.': '仅定时触发。',
        'search connectors': '搜索连接器',
        'search for mcp servers to add to your configuration': '搜索要添加到配置中的 MCP 服务器',
        'search triggers...': '搜索触发器...',
        'self': '本人',
        'self-watch target presets': '自监听目标预设',
        'services this plugin connects to on your behalf.': '此插件代表你连接的外部服务。',
        'set at least one scope filter': '请至少设置一个范围过滤条件',
        'set up authentication': '配置身份验证',
        'show automations': '显示自动化任务',
        'show or hide plugins': '显示或隐藏插件',
        'show plugins': '显示插件',
        'side pane ui available': '支持侧边栏面板界面',
        'skill deletion is not available.': '当前不支持删除技能。',
        'start plugin': '启动插件',
        'suggested plugin:': '推荐插件：',
        'target tools:': '目标工具：',
        'the suggested plugin isn\'t in the marketplace.': '推荐的插件当前不在插件市场中。',
        'there are no customizations enabled.': '当前未启用任何自定义配置。',
        'these come with the plugin and can\'t be revoked.': '这些为插件内置权限，无法撤销。',
        'these mcp allowlist rules are enforced by your organization\'s administrator.': '以下 MCP 白名单规则由组织管理员强制配置。',
        'these servers need you to sign in before the agent can use their tools.': '智能体使用以下服务器工具前，需要先完成登录。',
        'this bundle has no plugins yet.': '此插件包暂无任何插件。',
        'this extension has no declared permissions requiring user input.': '此扩展未声明需要用户确认的权限。',
        'this plugin is currently stopped. events and stdout streams will appear here once started.': '此插件当前已停止。启动后事件与标准输出流将显示在此处。',
        'this plugin requires authentication before the agent can use its tools.': '智能体使用此插件的工具前，需要先完成身份验证。',
        'time zone': '时区',
        'trigger': '触发器',
        'triggered': '已触发',
        'ui plugin': '界面插件',
        'ui plugins': '界面插件',
        'ui view does not exist.': '界面视图不存在。',
        'use add mcp to browse the store.': '点击“添加 MCP”浏览商店。',
        'view mcp servers': '查看 MCP 服务器',
        'weekdays': '工作日',
        'weekly': '每周',
        'what should it do?': '需要它完成什么？',
        'what should the agent do on each run?': '每次运行时智能体应执行什么任务？',
        'what should the agent do on each run? for example: summarize new bugs assigned to me and anything that changed overnight.': '每次运行时智能体应执行什么任务？例如：总结分配给我的新缺陷和夜间变更。',
        'what\'s in this bundle': '插件包内包含内容',
        'when': '触发时机',
        'when enabled, the agent will include default customizations, including default skills.': '启用后，智能体将自动加载默认自定义配置（含默认技能）。',
        'when it runs': '何时运行',
        'when should it run?': '应何时运行？',
        'when something happens': '当特定事件发生时',
        'where': '运行位置',
        'where it runs': '在哪里运行',
        'where should it run?': '应在何处运行？',
        'workflows are changing on october 19th—stay tuned for updates. you can use the agent to migrate your workflows.': '工作流功能将于 10 月 19 日调整，敬请关注更新，也可让智能体协助迁移现有工作流。',
        'your administrator has disabled mcp servers for this workspace.': '管理员已禁用此工作区的 MCP 服务器。',
        'your dynatrace environment url': '你的 Dynatrace 环境 URL',
        'a full copy of this workspace, uncommitted changes included.': '此工作区的完整副本，包含未提交的改动。',
        'a group with this name already exists.': '同名分组已存在。',
        'a project with this name already exists.': '同名项目已存在。',
        'abfs workspace (alpha)': 'ABFS 工作区（Alpha）',
        'all workspaces': '所有工作区',
        'archive': '归档',
        'cannot parse folder uri.': '无法解析文件夹 URI。',
        'citc clone': 'CitC 克隆',
        'citc workspace': 'CitC 工作区',
        'citc workspace type': 'CitC 工作区类型',
        'clone current workspace into a new independent workspace': '将当前工作区克隆为新的独立工作区',
        'clone from remote': '从远程克隆',
        'clone from this computer': '从本机克隆',
        'close other tabs': '关闭其他标签页',
        'close panel': '关闭面板',
        'close sidebar': '关闭侧边栏',
        'close tabs to the left': '关闭左侧标签页',
        'close tabs to the right': '关闭右侧标签页',
        'cog workspace': 'Cog 工作区',
        'connect': '连接',
        'connect to ssh host...': '连接到 SSH 主机...',
        'connected': '已连接',
        'connections': '连接',
        'continue your work from another device with remote control. scan the qr code or open the link below.': '通过远程控制在其他设备上继续当前工作。扫描二维码或打开下方链接即可连接。',
        'conversation archived': '对话已归档',
        'conversation history': '对话历史',
        'conversation id': '对话 ID',
        'conversation name': '对话名称',
        'conversation telemetry': '对话遥测',
        'conversation unarchived': '对话已取消归档',
        'could not create cog workspace': '无法创建 Cog 工作区',
        'couldn\'t connect': '无法连接',
        'couldn\'t connect to': '无法连接到',
        'couldn\'t load your ssh hosts. you can still type one.': '无法加载 SSH 主机列表，你仍可手动输入主机地址。',
        'couldn\'t mark conversations as read': '无法将对话标记为已读',
        'create a new project from one or more folders.': '从一个或多个文件夹创建新项目。',
        'create a new project using normal folders and/or citc workspaces.': '使用本地文件夹和/或 CitC 工作区创建新项目。',
        'create a project first.': '请先创建一个项目。',
        'create a project on a machine you reach over ssh. it opens in that host\'s own window.': '在可通过 SSH 连接的机器上创建项目，并在该主机的独立窗口中打开。',
        'create a project on this computer or remotely.': '在本机或远程机器上创建项目。',
        'create group': '新建分组',
        'creating git worktree for the forked conversation...': '正在为分叉对话创建 Git Worktree...',
        'creating projects for your conversations': '正在为对话创建项目',
        'creates a git worktree of this repository, with a working copy of its own.': '创建此仓库的 Git Worktree，拥有独立工作目录。',
        'current workspace': '当前工作区',
        'default cog branch / ref': '默认 Cog 分支 / 引用',
        'default cog repository': '默认 Cog 仓库',
        'delete group': '删除分组',
        'delete permanently': '彻底删除',
        'delete task': '删除任务',
        'disconnect': '断开连接',
        'edit conversation title': '编辑对话标题',
        'edit task title': '编辑任务标题',
        'empty directory': '空目录',
        'enter [user@]host[:port], or pick a host from your ssh config.': '输入 [user@]host[:port]，或从 SSH 配置中选择主机。',
        'enter project name...': '输入项目名称...',
        'environments': '环境列表',
        'equalize split panes': '平均分配分屏宽度',
        'failed to clone project locally': '本地克隆项目失败',
        'failed to create citc clone workspace': '创建 CitC 克隆工作区失败',
        'failed to create remote project': '创建远程项目失败',
        'failed to create worktree': '创建 Worktree 失败',
        'failed to delete conversation': '删除对话失败',
        'failed to fork conversation': '分叉对话失败',
        'failed to load instances:': '加载实例失败：',
        'failed to rename conversation': '重命名对话失败',
        'failed to unarchive local project': '取消归档本地项目失败',
        'files and resources in cloud workspaces': '云端工作区中的文件与资源',
        'files, folders, and repositories you connect are accessible to your agent in this project, including during background or scheduled runs.': '你连接的文件、文件夹和仓库均可在当前项目中被智能体访问（含后台与定时运行）。',
        'filter files': '筛选文件',
        'filter files...': '筛选文件...',
        'filter resources...': '筛选资源...',
        'folder': '文件夹',
        'folders these agents can access.': '这些智能体可访问的文件夹。',
        'fork conversation in this folder': '在此文件夹中分叉对话',
        'fork environment notice': '分叉环境提示',
        'fork warning': '分叉提示',
        'forked from': '分叉自',
        'get started with remote control': '开始使用远程控制',
        'git-on-borg repository used when creating a new cog workspace from your initial prompt (e.g., chromium/chromium/src or android/platform/superproject).': '根据首条提示词新建 Cog 工作区时使用的 Git-on-Borg 仓库（如 chromium/chromium/src）。',
        'global (all projects)': '全局（所有项目）',
        'group name': '分组名称',
        'hide from sidebar': '从侧边栏隐藏',
        'host': '主机',
        'host endpoint': '主机端点',
        'host environment': '宿主环境',
        'inbox': '收件箱',
        'keeps working in this folder. nothing is copied.': '直接在此文件夹中工作，不复制文件。',
        'keeps working in this workspace. nothing is copied.': '直接在此工作区中工作，不复制文件。',
        'keeps your checkout untouched': '保持当前检出目录不变',
        'loading hosts...': '正在加载主机...',
        'loading conversations...': '正在加载对话...',
        'loading repositories...': '正在加载仓库...',
        'loading worktrees...': '正在加载 Worktree...',
        'local checkout': '本地检出',
        'machine': '机器',
        'mark unread': '标为未读',
        'move conversation': '移动对话',
        'move down': '下移',
        'move to group': '移至分组',
        'move to new group': '移至新分组',
        'move up': '上移',
        'moved to resolved.': '已移至“已解决”。',
        'new group': '新建分组',
        'new project': '新建项目',
        'new remote project': '新建远程项目',
        'new window': '新建窗口',
        'new worktree': '新建 Worktree',
        'no active terminals': '暂无活跃终端',
        'no active terminals. click + to create one.': '暂无活跃终端，点击 + 新建。',
        'no environments found': '未找到可用环境',
        'no files or folders found': '未找到文件或文件夹',
        'no folders added yet.': '尚未添加文件夹。',
        'no global environment variables saved yet.': '尚未保存全局环境变量。',
        'no global network secrets saved yet.': '尚未保存全局网络密钥。',
        'no hosts in': '没有主机位于',
        'no instances yet.': '暂无可用实例。',
        'no matching files': '没有匹配的文件',
        'no matching project folders. apply to use the custom uri.': '没有匹配的项目文件夹，点击应用以使用自定义 URI。',
        'no matching resources found.': '未找到匹配的资源。',
        'no previous worktrees': '暂无历史 Worktree',
        'no project selected': '未选择项目',
        'no project selected or project management not available.': '未选择项目，或项目管理功能不可用。',
        'no projects created': '尚未创建项目',
        'no resources available': '暂无可用资源',
        'no workspaces open.': '暂无打开的工作区。',
        'open folder': '打开文件夹',
        'open folder (interactive)': '打开文件夹（交互式）',
        'open ide': '打开 IDE',
        'open in cider': '在 Cider 中打开',
        'open in remote control': '在远程控制中打开',
        'open new window': '打开新窗口',
        'open on another device': '在其他设备上打开',
        'open on phone': '在手机上打开',
        'open project settings': '打开项目设置',
        'open tabs': '已打开的标签页',
        'open workspace selector': '打开工作区选择器',
        'optional branch or ref used when creating a new cog workspace (defaults to main if unset).': '新建 Cog 工作区时使用的可选分支或引用（留空默认为 main）。',
        'pick this back up...': '继续这项工作...',
        'pick up this remote conversation on your phone or in any browser. scan the qr code or open the link below.': '在手机或任意浏览器中继续此远程对话。扫描二维码或打开下方链接即可接入。',
        'pin tab': '固定标签页',
        'pinned': '已固定',
        'previous worktrees': '历史 Worktree',
        'project id:': '项目 ID：',
        'project location': '项目位置',
        'project name': '项目名称',
        'remove from group': '移出分组',
        'remove from recent': '从最近记录移除',
        'remove from split': '移出分屏',
        'remove policy': '移除策略',
        'remove resource': '移除资源',
        'rename group': '重命名分组',
        'resolved': '已解决',
        'restore conversation': '恢复对话',
        'run in a new worktree': '在新 Worktree 中运行',
        'run in your current workspace': '在当前工作区中运行',
        'runs on this computer': '在本机运行',
        'runs remotely': '在远程运行',
        'scan the code to open this device in remote control, or': '扫码在远程控制中打开此设备，或',
        'search hosts...': '搜索主机...',
        'search past worktrees...': '搜索历史 Worktree...',
        'search projects': '搜索项目',
        'search projects...': '搜索项目...',
        'search recent workspaces': '搜索最近使用的工作区',
        'search remote...': '搜索远程...',
        'search repositories...': '搜索仓库...',
        'search workspaces...': '搜索工作区...',
        'select all': '全选',
        'select or enter a workspace uri': '选择或输入工作区 URI',
        'select project': '选择项目',
        'select sidebar item 1': '选择侧边栏第 1 项',
        'select sidebar item 2': '选择侧边栏第 2 项',
        'select sidebar item 3': '选择侧边栏第 3 项',
        'select sidebar item 4': '选择侧边栏第 4 项',
        'select sidebar item 5': '选择侧边栏第 5 项',
        'select sidebar item 6': '选择侧边栏第 6 项',
        'select sidebar item 7': '选择侧边栏第 7 项',
        'select sidebar item 8': '选择侧边栏第 8 项',
        'select sidebar item 9': '选择侧边栏第 9 项',
        'select workspace': '选择工作区',
        'set project name': '设置项目名称',
        'sets the `workspaceuri` url parameter and reloads, repointing the active workspace. pick a folder from an existing project or enter a custom uri (e.g. file:///path/to/workspace).': '设置 `workspaceUri` URL 参数并重新加载以切换当前工作区。可从现有项目中选择文件夹或输入自定义 URI（如 file:///path/to/workspace）。',
        'show all': '显示全部',
        'show in folder': '在文件夹中显示',
        'show remote control qr code': '显示远程控制二维码',
        'split': '分屏',
        'split down': '向下分屏',
        'split right': '向右分屏',
        'ssh config': 'SSH 配置',
        'ssh config:': 'SSH 配置：',
        'ssh host': 'SSH 主机',
        'ssh host...': 'SSH 主机...',
        'stop ssh server...': '停止 SSH 服务...',
        'successfully imported project:': '已成功导入项目：',
        'this project is associated with a different workspace.': '此项目已关联到另一个工作区。',
        'this project was created for': '此项目创建于',
        'type absolute path or navigate folders...': '输入绝对路径或浏览文件夹...',
        'unknown environment': '未知环境',
        'uploaded files and connected resources are mounted in your cloud environment.': '上传的文件和连接的资源会挂载到你的云端环境中。',
        'uploaded project files and in-chat attachments are stored on google servers and mounted into your cloud sandbox so your agent can read and work with them.': '上传的项目文件和对话附件存储在 Google 服务器上并挂载到云端沙箱中，供智能体读取与处理。',
        'view archived in the sidebar (customize sidebar).': '可在侧边栏“自定义侧边栏”中查看已归档对话。',
        'view archived in the sidebar (display options menu).': '可在侧边栏显示选项菜单中查看已归档对话。',
        'work in a new worktree': '在新 Worktree 中工作',
        'workspace file explorer': '工作区文件管理器',
        'workspace folder suggestions': '工作区文件夹建议',
        'workspace mismatch actions': '工作区不匹配操作',
        'workspace setup warning': '工作区配置警告',
        'workspace uri switcher': '工作区 URI 切换器',
        'workspace uri query parameter': '工作区 URI 查询参数',
        'workspace uri to switch to': '要切换到的工作区 URI',
        'add inline comment': '添加行内评论',
        'add reaction': '添加表情回应',
        'add screenshot to conversation': '将截图添加到对话',
        'agent execution failed.': '智能体执行失败。',
        'all caught up': '已全部处理',
        'all files': '所有文件',
        'analyzed task log': '已分析任务日志',
        'antigravity interactive html': 'Antigravity 交互式 HTML',
        'are you sure you want to delete': '确定要删除吗：',
        'are you sure you want to delete the': '确定要删除吗：',
        'are you sure you want to delete this conversation? this action cannot be undone.': '确定要删除此对话吗？此操作不可撤销。',
        'are you sure you want to delete this side question? this action cannot be undone.': '确定要删除此侧边提问吗？此操作不可撤销。',
        'artifact comments': '产物评论',
        'artifact updated by agent': '智能体已更新产物',
        'artifact viewer': '产物查看器',
        'artifacts like google docs, pdfs, office documents (word, excel, powerpoint), etc. everything else the agent creates is under artifacts.': 'Google 文档、PDF、Office 文档等文件归类在文档中，智能体生成的其余内容均归类在“产物”下。',
        'ask a side question without interrupting the main conversation': '在不打断主对话的情况下发起侧边提问',
        'ask about your code or any topic, get clear answers.': '针对代码或任意主题提问，快速获取清晰解答。',
        'ask the agent to diagnose and fix this server': '让智能体诊断并修复此服务',
        'at mention code block': '在对话中提及代码块',
        'authenticating...': '正在验证身份...',
        'automatically reproduce bugs, trace causes, test fixes.': '自动复现缺陷、排查问题并验证修复。',
        'back 5s (←)': '后退 5 秒 (←)',
        'back to': '返回',
        'back to home': '返回首页',
        'background task output': '后台任务输出',
        'best of n': '多路优选（Best of N）',
        'best of n mode is not available': '多路优选（Best of N）模式不可用',
        'best-of-n ended': '多路优选（Best of N）已结束',
        'best-of-n started': '多路优选（Best of N）已开始',
        'binary file not shown': '二进制文件不显示内容',
        'blocked, needs input': '已暂停，等待输入',
        'build new features': '开发新功能',
        'build with one agent or a team': '使用单个智能体或智能体团队协同开发',
        'built in': '内置',
        'cancel render page failed': '取消页面渲染失败',
        'cancel render thumbnail failed': '取消缩略图渲染失败',
        'cannot start best-of-n mode: background tasks are still running.': '无法启动多路优选（Best of N）模式：仍有后台任务正在运行。',
        'cannot start best-of-n mode: some subagents are still running.': '无法启动多路优选（Best of N）模式：仍有子智能体正在运行。',
        'change model': '切换模型',
        'chief of staff canvas': '总控台画布（Chief of Staff）',
        'chief of staff voice mode is active': '总控台语音模式已开启',
        'chosen': '已采纳',
        'clear file filter': '清除文件筛选',
        'clear row filter': '清除行筛选',
        'click items to multi-select · drag or ‹/› pills to reorder': '点击多选项目 · 拖拽或点击 ‹/› 标签调整顺序',
        'click to copy url': '点击复制链接',
        'click to open docs': '点击打开文档',
        'click to respond to the question.': '点击回复该问题。',
        'click to view more': '点击查看更多',
        'click to view or edit comment': '点击查看或编辑评论',
        'close logs modal': '关闭日志弹窗',
        'close references': '关闭引用列表',
        'close search': '关闭搜索',
        'close search (esc)': '关闭搜索 (Esc)',
        'close split view and go to forked conversation': '关闭分屏并跳转到分叉对话',
        'code': '代码',
        'code search': '代码搜索',
        'collapse questionnaire': '收起问卷',
        'comment': '评论',
        'comment on the plan before your agent starts, and get a walkthrough when it finishes.': '可在智能体开始前评论方案，并在完成后查看结果说明。',
        'commented on:': '评论位置：',
        'comments': '评论',
        'computer': '电脑',
        'conditions': '条件',
        'connecting to terminal...': '正在连接终端...',
        'context providers': '上下文提供器',
        'context usage': '上下文占用',
        'continue as a new conversation': '作为新对话继续',
        'conversation copied as markdown to clipboard': '已将对话内容以 Markdown 格式复制到剪贴板',
        'conversation limit reached': '已达对话数量上限',
        'conversation unavailable': '对话不可用',
        'coordinator name': '协调者名称',
        'coordinator settings': '协调者设置',
        'copy content': '复制内容',
        'copy full url to clipboard': '复制完整链接到剪贴板',
        'copy image address': '复制图片地址',
        'copy link address': '复制链接地址',
        'copy trajectory id': '复制轨迹 ID',
        'could not load': '无法加载',
        'could not load the app view:': '无法加载应用视图：',
        'couldn\'t create the coordinator. try again.': '无法创建协调者，请重试。',
        'couldn\'t delete your data. try again.': '无法删除数据，请重试。',
        'couldn\'t edit queued message': '无法编辑排队消息',
        'couldn\'t fetch the google drive file\'s title. the link was kept as-is.': '无法获取 Google 云端硬盘文件标题，已保留原始链接。',
        'couldn\'t load google drive link title': '无法加载 Google 云端硬盘链接标题',
        'couldn\'t search files': '搜索文件失败',
        'couldn\'t start the coordinator:': '无法启动协调者：',
        'create coordinator': '创建协调者',
        'creating terminal...': '正在创建终端...',
        'critique': '评审意见',
        'current page': '当前页',
        'current parameter:': '当前参数：',
        'cut': '剪切',
        'debug and fix': '调试并修复',
        'delete comment': '删除评论',
        'delete side question': '删除侧边提问',
        'delete terminal': '删除终端',
        'deleted': '已删除',
        'deliverable ready to review.': '交付物已准备好可供审阅。',
        'describe what you want. your agent plans and builds it, and brings in other agents when needed.': '描述你的需求，智能体会自动制定方案、编写代码，并在需要时调用其他智能体协同完成。',
        'design doc': '设计文档',
        'directory viewer': '目录浏览器',
        'discard': '放弃',
        'discard comment draft': '放弃评论草稿',
        'dismiss error': '忽略错误',
        'dismiss microphone warning': '关闭麦克风提示',
        'dismiss notification': '关闭通知',
        'dismiss service announcement': '关闭服务公告',
        'dismiss suggestion': '关闭建议',
        'dismiss text selection notice': '关闭划词提示',
        'dismiss tip': '关闭提示',
        'dismiss artifact update notice': '关闭产物更新提示',
        'document': '文档',
        'document answers': '文档问答',
        'download diagnostics': '下载诊断信息',
        'download file': '下载文件',
        'download files': '下载文件',
        'download pdf': '下载 PDF',
        'draft documents, emails, and notes that sound like you.': '帮你起草符合个人风格的文档、邮件和笔记。',
        'drag to move': '拖动移动',
        'drag to resize, double-click to reset': '拖动调整大小，双击恢复默认',
        'drag to select a region to comment': '拖动选择要评论的区域',
        'edit comment': '编辑评论',
        'edit model': '编辑模型',
        'edit permission target': '编辑权限目标',
        'embedded web preview': '内置网页预览',
        'embedding limitations': '嵌入限制说明',
        'empty log': '空日志',
        'empty script.': '空脚本。',
        'empty table': '空表格',
        'enable text selection': '启用文本选择',
        'enter fullscreen': '进入全屏',
        'error details:': '错误详情：',
        'error loading models': '加载模型失败',
        'error while editing': '编辑时出错',
        'error while editing notebook': '编辑 Notebook 时出错',
        'error while reading notebook': '读取 Notebook 时出错',
        'error while viewing': '查看时出错',
        'error:': '错误：',
        'error: artifacts from remote conversations are not available here.': '错误：远程对话的产物在此处不可用。',
        'error: no artifact uri provided in url parameters.': '错误：URL 参数中未提供产物 URI。',
        'everything here is handled. switch back to all to see the rest of your stream.': '此处事项已全部处理。切回“全部”可查看其余动态。',
        'excluded': '已排除',
        'export artifact': '导出产物',
        'export as pdf': '导出为 PDF',
        'failed to continue': '继续执行失败',
        'failed to create terminal': '创建终端失败',
        'failed to delete side question': '删除侧边提问失败',
        'failed to export artifact': '导出产物失败',
        'failed to get all annotations': '获取全部批注失败',
        'failed to get annotations': '获取批注失败',
        'failed to load comments': '加载评论失败',
        'failed to load image': '加载图片失败',
        'failed to load resources': '加载资源失败',
        'failed to load shared conversation': '加载共享对话失败',
        'failed to proceed': '继续操作失败',
        'failed to read file': '读取文件失败',
        'failed to read file content': '读取文件内容失败',
        'failed to render diagram': '渲染图表失败',
        'failed to render math': '渲染公式失败',
        'failed to revert conversation': '回退对话失败',
        'failed to send queued message': '发送排队消息失败',
        'failed to send side question': '发送侧边提问失败',
        'failed to start best of n mode': '启动多路优选（Best of N）模式失败',
        'failed to start conversation': '启动对话失败',
        'failed to start side question': '发起侧边提问失败',
        'failed to stop agent': '停止智能体失败',
        'failed to stop conversation': '停止对话失败',
        'failed to upload html artifact to drive': '上传 HTML 产物到 Google 云端硬盘失败',
        'fallback summary used': '已使用备用摘要',
        'file': '文件',
        'file comments': '文件评论',
        'file exceeds 512 kb table preview limit.': '文件超出 512 KB 表格预览限制。',
        'file explorer': '文件浏览器',
        'file not found': '未找到文件',
        'file path breadcrumbs': '文件路径面包屑',
        'file picker': '文件选择器',
        'file tree component is not loaded.': '文件树组件未加载。',
        'file viewer': '文件查看器',
        'files modified by the agent in this conversation': '智能体在当前对话中修改的文件',
        'files to edit:': '待编辑文件：',
        'filter agents': '筛选智能体',
        'filter agents...': '筛选智能体...',
        'filter feed': '筛选动态',
        'filter rows': '筛选行',
        'filter rows...': '筛选行...',
        'find': '查找',
        'find references': '查找引用',
        'fit mode': '适应模式',
        'for turn': '当前轮次',
        'forward': '前进',
        'forward 5s (→)': '快进 5 秒 (→)',
        'found references to': '已找到引用：',
        'from': '来自',
        'full error': '完整报错',
        'full output written to': '完整输出已写入：',
        'full screen': '全屏',
        'generations': '生成记录',
        'get anything done with': '高效完成各类任务：',
        'go back': '后退',
        'go forward': '前进',
        'go to': '跳转到',
        'goal': '目标',
        'goal verification': '目标验证',
        'hand off a feature and come back to working code.': '把功能需求交给智能体，回来即可看到可运行的代码。',
        'helpers': '辅助智能体',
        'here\'s how uploaded files, attachments, and connected resources work in your cloud environment': '了解上传文件、附件和已连接资源在云端环境中的使用方式',
        'here\'s how you and your agents work together': '了解你与智能体的协作方式',
        'hidden by the preview policy.': '受预览策略限制已隐藏。',
        'hide': '隐藏',
        'hold': '暂停等待',
        'i prefer an immediate single response to prioritize productivity right now.': '我现在希望直接获得单次回复以优先保证效率。',
        'icon': '图标',
        'idea': '灵感',
        'idle guard warning': '空闲超时警告',
        'image answers': '图片问答',
        'image preview not available': '暂不支持图片预览',
        'image rendering blocked (strict mode enabled)': '已阻止图片渲染（严格模式已开启）',
        'image url:': '图片链接：',
        'import ai studio project': '导入 AI Studio 项目',
        'importing shared conversation...': '正在导入共享对话...',
        'in a rush': '赶时间',
        'input required': '需要输入',
        'insert in terminal': '插入到终端',
        'insert into main conversation': '插入到主对话',
        'inspect element to comment': '选择元素进行评论',
        'instead of queueing, try asking the agent to do something after the current task.': '除了排队等待，你也可以直接让智能体在当前任务完成后接着处理。',
        'instructions': '指令',
        'interrupt agent': '中断智能体',
        'invalid embed:': '无效的嵌入内容：',
        'invalid media': '无效媒体',
        'invalid notebook json.': 'Notebook JSON 格式无效。',
        'it was already sent or couldn\'t be removed from the queue.': '该消息已发送或无法从队列中移除。',
        'join the google chat space': '加入 Google Chat 群组',
        'keep open': '保持打开',
        'kill terminal': '终止终端',
        'knowledge generation': '知识整理生成',
        'labs': '实验室',
        'last 7 days': '最近 7 天',
        'last used': '上次使用',
        'layout': '布局',
        'learn more about': '了解更多关于',
        'loading media...': '正在加载媒体...',
        'loading models...': '正在加载模型...',
        'loading preview...': '正在加载预览...',
        'loading subagent...': '正在加载子智能体...',
        'loading trajectory...': '正在加载执行轨迹...',
        'logs': '日志',
        'lost connection to the language server. agent features may not work.': '与语言服务器连接中断，智能体功能可能无法正常工作。',
        'main agent': '主智能体',
        'markdown view mode': 'Markdown 视图模式',
        'match case': '区分大小写',
        'match whole word': '全字匹配',
        'maximize': '最大化',
        'maximize pane': '最大化面板',
        'members': '成员',
        'mention page': '提及页面',
        'mention suggestions': '提及建议',
        'message this chat': '在此对话中发送消息',
        'messages now send immediately. configure in': '消息现已改为立即发送，可前往设置调整：',
        'messaging subagents isn\'t supported in remote conversations yet.': '远程对话暂不支持直接向子智能体发消息。',
        'minimize': '最小化',
        'minimize width': '收窄宽度',
        'minimize side question': '最小化侧边提问',
        'model': '模型',
        'model selection': '模型选择',
        'model summarization failed': '模型总结失败',
        'models tab': '模型标签页',
        'modified': '已修改',
        'modified in': '修改于',
        'more plugins': '更多插件',
        'more toolbar actions': '更多工具栏操作',
        'multi-select': '多选',
        'name': '名称',
        'needs input': '等待输入',
        'needs target': '需要指定目标',
        'needs permission to continue.': '需要授权才能继续。',
        'never': '从不',
        'new coordinator': '新建协调者',
        'new preview': '新建预览',
        'new side question': '新建侧边提问',
        'new terminal': '新建终端',
        'new models have been enabled for you!': '已为你开启新模型！',
        'next (newer) match (enter)': '下一处（更新）匹配 (Enter)',
        'next card': '下一张卡片',
        'next match': '下一处匹配',
        'next page': '下一页',
        'next question': '下一个问题',
        'next side question': '下一个侧边提问',
        'no agents': '暂无智能体',
        'no branches': '暂无分支',
        'no content available for this resource': '此资源暂无可用内容',
        'no links': '暂无链接',
        'no longer active': '已不再活跃',
        'no longer available': '已不可用',
        'no matches on this page.': '当前页无匹配项。',
        'no matching results': '没有匹配的结果',
        'no messages matching "': '没有找到匹配“',
        'no model specified for battle mode, falling back to use current selected model': '对比模式未指定模型，已回退使用当前所选模型',
        'no notebook cells were found.': '未找到任何 Notebook 单元格。',
        'no results': '无结果',
        'not available': '不可用',
        'not connected': '未连接',
        'not suitable for best-of-n': '不适合使用多路优选（Best of N）',
        'nothing is running right now': '当前没有正在运行的任务',
        'nothing needs your attention right now. new deliverables, docs, and agent updates will appear here.': '目前没有需要你处理的事项。新的交付物、文档和智能体进展会显示在这里。',
        'nothing said yet': '暂无对话内容',
        'offloads routine steps to a faster executor. same quality, fewer tokens used.': '将常规执行步骤交给更快的执行模型，效果不变但消耗更少 token。',
        'open conversation': '打开对话',
        'open file': '打开文件',
        'open in': '打开方式',
        'open in code search': '在 Code Search 中打开',
        'open in external browser': '在外部浏览器中打开',
        'open in full conversation': '在完整对话中打开',
        'open in new tab': '在新标签页打开',
        'open in new window': '在新窗口打开',
        'open in notebook view': '在 Notebook 视图中打开',
        'open in side pane': '在侧边栏打开',
        'open in side panel': '在侧边面板中打开',
        'open in tab': '在标签页中打开',
        'open link in external browser': '在外部浏览器中打开链接',
        'open link in new tab': '在新标签页中打开链接',
        'open search': '打开搜索',
        'open search in external browser': '在外部浏览器中打开搜索',
        'open side-by-side view': '打开并排对照视图',
        'open terminal': '打开终端',
        'open trajectory debug view': '打开轨迹调试视图',
        'open with': '打开方式',
        'optional': '可选',
        'orchestrator model selection': '主控模型（Orchestrator）选择',
        'other': '其他',
        'owner': '所有者',
        'package': '软件包',
        'page contents': '页面内容',
        'page title:': '页面标题：',
        'page was short enough to be read as a single document.': '页面较短，已作为完整单页文档读取。',
        'parent workspace not found for this battle.': '未找到此次对比的父工作区。',
        'path copied!': '路径已复制！',
        'pause this agent; it keeps its place and streams. resume to continue.': '暂停此智能体并保留当前进度与输出流，恢复后可继续运行。',
        'pending': '待处理',
        'pin entire': '固定全部',
        'playback available': '支持回放',
        'playback speed (< / >)': '播放速度 (< / >)',
        'preview': '预览',
        'preview is not available for this file type.': '此文件类型暂不支持预览。',
        'preview unavailable': '无法预览',
        'previous (older) match (shift+enter)': '上一处（更早）匹配 (Shift+Enter)',
        'previous card': '上一张卡片',
        'previous match': '上一处匹配',
        'previous page': '上一页',
        'previous question': '上一个问题',
        'previous side question': '上一个侧边提问',
        'proceed': '继续',
        'process error': '进程错误',
        'project 4k interface without developer tooling.': '精简掉开发者工具的界面模式。',
        'prompt': '提示词',
        'prompt too simple': '提示词过于简单',
        'queue message': '加入发送队列',
        'quick start': '快速开始',
        'quote selection': '引用选中内容',
        'read file': '读取文件',
        'read files': '读取文件',
        'read resource:': '读取资源：',
        'readme': '自述文件',
        'reads': '读取',
        'recent': '最近',
        'recent events': '最近事件',
        'recent files': '最近文件',
        'recommended': '推荐',
        'references': '引用',
        'remote agents are busy': '远程智能体正忙',
        'remove from list': '从列表移除',
        'render failed': '渲染失败',
        'rendering playback': '正在渲染回放',
        'replace with': '替换为',
        'replace with new': '替换为新内容',
        'reply': '回复',
        'reply in thread': '在子话题中回复',
        'reply to /help': '回复 /help',
        'reply, or approve with changes...': '回复，或附带修改意见批准...',
        'research anything': '调研任何主题',
        'reset zoom': '重置缩放',
        'resize details panel': '调整详情面板大小',
        'resize side question panel': '调整侧边提问面板大小',
        'resize terminal panes': '调整终端分栏大小',
        'resolving link...': '正在解析链接...',
        'resolving permissions...': '正在解析权限...',
        'restore': '恢复',
        'resume 1 comment draft': '继续编辑 1 条评论草稿',
        'resume comment draft': '继续编辑评论草稿',
        'resume it to load this file.': '恢复对话后即可加载此文件。',
        'resume it to open a new terminal. anything that was running in this one has stopped.': '恢复对话后可新建终端；原终端中运行的内容已停止。',
        'resume this agent where it paused': '从暂停处恢复此智能体',
        'review plans and walkthroughs': '审阅计划与结果说明',
        'rewinds the conversation only. files in this folder stay as they are now.': '仅回退对话记录，当前文件夹内的文件改动保持不变。',
        'run': '运行',
        'running (dev only)': '运行中（仅开发）',
        'running processes are killed. this cannot be undone.': '正在运行的进程将被终止，且无法撤销。',
        'script source must not be empty': '脚本源码不能为空',
        'scroll position': '滚动位置',
        'search branches': '搜索分支',
        'search by name or username': '按名称或用户名搜索',
        'search file contents...': '搜索文件内容...',
        'search files...': '搜索文件...',
        'search filters...': '搜索筛选条件...',
        'search for commands...': '搜索命令...',
        'search for content to open': '搜索要打开的内容',
        'search google drive': '搜索 Google 云端硬盘',
        'search identities': '搜索身份',
        'search in document...': '在文档中搜索...',
        'search results': '搜索结果',
        'section header:': '分段标题：',
        'see more results': '查看更多结果',
        'seek': '定位进度',
        'select a model using the model selector in the input box': '请在输入框的模型选择器中选择一个模型',
        'select an option...': '请选择一个选项...',
        'select category to search...': '选择要搜索的分类...',
        'select model to send message': '选择模型以发送消息',
        'select text in the artifact to add a comment': '选中产物中的文本即可添加评论',
        'select the latest snapshot from the': '选择最新快照来自',
        'send': '发送',
        'send command input?': '发送命令输入？',
        'send now': '立即发送',
        'send reply': '发送回复',
        'sends after agent finishes working.': '将在智能体完成当前工作后发送。',
        'sent': '已发送',
        'sent as a quiet fyi (delivered on next turn without waking agent)': '已作为静默附言发送（将在下一轮传递，不唤醒智能体）',
        'sent message': '已发送消息',
        'session summary': '会话摘要',
        'set up': '配置',
        'set up my environment': '配置我的环境',
        'show error': '显示报错',
        'show thumbnail sidebar': '显示缩略图侧边栏',
        'side question conversation log': '侧边提问对话日志',
        'sidecar error': '侧边工具错误',
        'sidecar feature is not available.': '侧边工具功能当前不可用。',
        'sidecar view': '侧边视图',
        'something went wrong': '出错了',
        'something went wrong!': '出错了！',
        'sources': '来源',
        'stalled': '已停滞',
        'start it again.': '重新启动。',
        'starting preview...': '正在启动预览...',
        'starting terminal...': '正在启动终端...',
        'starting the conversation...': '正在启动对话...',
        'stay up to date.': '保持最新。',
        'steer while it works...': '在执行过程中随时补充指示...',
        'step type': '步骤类型',
        'steps': '步骤',
        'stop editing': '停止编辑',
        'stop side question': '停止侧边提问',
        'stop task': '停止任务',
        'stop this agent': '停止此智能体',
        'stop transcription': '停止语音转写',
        'stop voice recording': '停止录音',
        'stream and control': '实时画面与控制',
        'subagent conversation': '子智能体对话',
        'subagent is blocked and needs your decision.': '子智能体已暂停，需要你做出决定。',
        'subagent stopped with an error before finishing.': '子智能体在完成前因错误停止。',
        'subagent worker': '子智能体执行节点',
        'submit comment': '提交评论',
        'subtitle': '副标题',
        'switch roles': '切换角色',
        'switch to': '切换到',
        'system message': '系统消息',
        'taking longer than usual to load': '加载耗时比平时更长',
        'target': '目标',
        'target text in pdf...': '在 PDF 中定位目标文本...',
        'task': '任务',
        'task logs': '任务日志',
        'task not found': '未找到任务',
        'text selection': '文本选择',
        'the main conversation\'s input isn\'t available right now.': '主对话输入框当前不可用。',
        'this conversation is also open in another app. sending messages from both may cause conflicts.': '此对话同时在另一个应用中打开，两边同时发送消息可能会产生冲突。',
        'this conversation is not on disk. delete it to remove it from your sidebar.': '此对话不在本地磁盘上，删除后将从侧边栏移除。',
        'this error is likely temporary. you can prompt the model to try again after some time.': '此错误大概率为临时故障，可稍后让模型重试。',
        'this may take a few minutes': '这可能需要几分钟',
        'this notebook has no renderable cells.': '此 Notebook 没有可渲染的单元格。',
        'this prompt is straightforward and does not need alternative comparisons.': '该提示词意图明确，无需多路结果对比。',
        'this request is not well-suited for parallel best-of-n generation.': '该请求不太适合并行多路优选生成。',
        'this side question isn\'t available in this conversation.': '当前对话不支持该侧边提问。',
        'this undo action will not make any code changes.': '此次撤销操作不会修改任何代码文件。',
        'this will permanently delete': '此操作将永久删除',
        'thought process': '思考过程',
        'thumbnails': '缩略图',
        'time': '时间',
        'tip: complex tasks get better results with multiple responses.': '提示：复杂任务同时生成多个结果往往效果更好。',
        'toggle thumbnails': '切换缩略图显示',
        'toggle word wrap': '切换自动换行',
        'tool arguments': '工具参数',
        'tool output': '工具输出',
        'tool': '工具',
        'too many environments running': '运行中的环境过多',
        'too many requests, please try again in a bit!': '请求过于频繁，请稍后再试！',
        'too many surveys': '问卷触发过于频繁',
        'trajectory debug view': '轨迹调试视图',
        'trajectory id:': '轨迹 ID：',
        'trajectory stats': '轨迹统计',
        'transcribing audio...': '正在转写音频...',
        'tree': '树形视图',
        'type': '类型',
        'type your own answer': '输入自定义回答',
        'unable to load pdf:': '无法加载 PDF：',
        'unable to resolve audio source url': '无法解析音频源链接',
        'unknown': '未知',
        'unknown error': '未知错误',
        'unknown notebook': '未知 Notebook',
        'unknown source': '未知来源',
        'unread message': '未读消息',
        'unsent draft': '未发送草稿',
        'untitled': '未命名',
        'untrusted sidecar': '不受信任的侧边组件',
        'upload debug bundle': '上传调试包',
        'upload files': '上传文件',
        'uploaded to google drive': '已上传至 Google 云端硬盘',
        'uploading to google drive...': '正在上传至 Google 云端硬盘...',
        'uptime': '运行时长',
        'used for:': '用途：',
        'user cancelled agent execution.': '用户已取消智能体执行。',
        'user intent': '用户意图',
        'view': '查看',
        'view archived in the sidebar (![filter](icon://filter_list) menu).': '在侧边栏（筛选菜单）中查看已归档对话。',
        'view archived in the sidebar (![tune](icon://tune) customize sidebar).': '在侧边栏（自定义侧边栏）中查看已归档对话。',
        'view comments': '查看评论',
        'view could not be opened': '无法打开视图',
        'view debug': '查看调试信息',
        'view full search results': '查看完整搜索结果',
        'view or edit comment': '查看或编辑评论',
        'view page': '查看页面',
        'view plan': '查看计划',
        'view usage': '查看用量',
        'virtual file viewer': '虚拟文件查看器',
        'voice recording is unavailable while the chief of staff mic is on': '总控台麦克风开启期间无法使用语音录制',
        'wait for': '等待',
        'waiting for the agents\' windows...': '正在等待智能体窗口...',
        'waiting for tool permission approval — click open in full conversation (↗) to approve': '等待工具权限审批——请点击“在完整对话中打开 (↗)”进行确认',
        'waiting for user input': '等待用户输入',
        'waiting for video...': '等待视频加载...',
        'web preview': '网页预览',
        'what is missing in your workflow': '你的工作流中还缺少哪些能力',
        'what should this coordinator accomplish?': '这个协调者需要完成什么目标？',
        'what you would like to see to address this gap in your workflow': '你希望增加什么功能来补齐工作流中的这部分空缺',
        'why are you opting out of auto-triggered best-of-n?': '为什么选择关闭自动触发的多路优选（Best-of-N）？',
        'why did you choose this response?': '为什么选择这条回复？',
        'window': '窗口',
        'write a comment...': '写下评论...',
        'write and edit docs': '撰写和编辑文档',
        'write files': '写入文件',
        'you are in control': '一切尽在你的掌控',
        'you\'ve reached the maximum number of turns for this battle. end battle mode to continue.': '本次对比已达最大轮数上限，请结束对比模式以继续。',
        'your changes were not saved. please try again.': '更改未保存，请重试。',
        'zoom in': '放大',
        'zoom out': '缩小',
        'added': '已添加',
        'added (staged)': '已添加（已暂存）',
        'agent edits': '智能体修改',
        'allow creating issues and grant access to specific issues.': '允许创建 Issue，并授予特定 Issue 的访问权限。',
        'allow opening pull requests and grant access to specific prs.': '允许创建 Pull Request，并授予特定 PR 的访问权限。',
        'allow reading workflow runs (list, view, watch) across the whole repository.': '允许读取整个仓库的工作流运行记录（列表、查看、监听）。',
        'amend': '修补提交（Amend）',
        'amend succeeded': '修补提交成功',
        'branch changes': '分支变更',
        'code change summary': '代码变更摘要',
        'commit': '提交（Commit）',
        'commit succeeded': '提交成功',
        'configure branches': '配置分支',
        'created a new branch on github.': '已在 GitHub 创建新分支。',
        'created a new branch on origin.': '已在远程仓库创建新分支。',
        'delete organization policy': '删除组织策略',
        'delete repository policy': '删除仓库策略',
        'diff contents are no longer available.': '差异对比内容已不可用。',
        'discard unstaged changes': '放弃未暂存的修改',
        'expand diffs': '展开差异',
        'failed to amend': '修补提交失败',
        'failed to commit': '提交失败',
        'failed to fetch diffs': '获取差异失败',
        'failed to generate commit message': '生成提交信息失败',
        'failed to load diff contents.': '加载差异内容失败。',
        'failed to load some diffs': '部分差异加载失败',
        'failed to push': '推送失败',
        'failed to save project google3 configuration:': '保存项目 Google3 配置失败：',
        'generate a commit message for the following file changes, which are likely relevant to this conversation.': '根据以下可能与本次对话相关的文件改动生成提交信息。',
        'github repositories': 'GitHub 仓库',
        'grant create, update, or delete access to specific branches.': '授予特定分支的创建、更新或删除权限。',
        'grant read access to workflow runs and allow dispatching workflows on specific files and refs.': '授予工作流运行记录的读取权限，并允许在指定文件和引用上触发工作流。',
        'grant the selected actions on the listed branch names — a comma-separated list like main, dev, prod (glob patterns like fix-* allowed), or * for all.': '对所列分支名称授予选中操作权限——以逗号分隔（如 main, dev, prod，支持 fix-* 等通配符，或用 * 表示全部）。',
        'grant the selected actions on the listed issue numbers — a comma-separated list like 1, 2, 3, or * for all.': '对所列 Issue 编号授予选中操作权限——以逗号分隔（如 1, 2, 3，或用 * 表示全部）。',
        'grant the selected actions on the listed pull request numbers — a comma-separated list like 1, 2, 3, or * for all.': '对所列 Pull Request 编号授予选中操作权限——以逗号分隔（如 1, 2, 3，或用 * 表示全部）。',
        'hide whitespace changes': '隐藏空白符变更',
        'include unstaged changes': '包含未暂存修改',
        'issue creation': '创建 Issue',
        'issues': 'Issues',
        'manifest changes': '清单变更',
        'no changes to review': '没有待评审的变更',
        'only staged changes are being committed.': '仅提交已暂存的修改。',
        'open blame in code search': '在 Code Search 中查看 Blame',
        'open diff': '打开差异对比',
        'pull request creation': '创建 Pull Request',
        'pull requests': 'Pull Requests',
        'push': '推送（Push）',
        'push succeeded': '推送成功',
        'read access': '读取权限',
        'read access to code, refs, commits, and other repository contents.': '对代码、引用、提交等仓库内容的读取权限。',
        'remote branches': '远程分支',
        'renamed': '已重命名',
        'repo': '仓库',
        'repositories': '仓库',
        'repository': '仓库',
        'resume it to see its git changes.': '恢复对话后可查看其 Git 变更。',
        'reverse': '反向',
        'review changes': '审阅变更',
        'stage change': '暂存修改',
        'staged index changes and working tree changes': '暂存区变更与工作区变更',
        'the branch was pushed to gitlab.': '分支已推送到 GitLab。',
        'the change was pushed to gerrit.': '改动已推送到 Gerrit。',
        'the remote shared a link for this push.': '远程仓库返回了本次推送的链接。',
        'toggle file diff': '切换文件差异显示',
        'toggle this on to allow creating new issues.': '开启后允许创建新的 Issue。',
        'toggle this on to allow creating new pull requests.': '开启后允许创建新的 Pull Request。',
        'toggle this on to enable read access on contents.': '开启后授予仓库内容的读取权限。',
        'true changes vs the parent workspace': '相对于父工作区的实际变更',
        'uncommitted': '未提交',
        'unstage change': '取消暂存',
        'untracked': '未跟踪',
        'untracked (unstaged)': '未跟踪（未暂存）',
        'view split diff': '查看双栏对比差异',
        'workflow files': '工作流文件',
        'workflow refs': '工作流引用',
        'workflow runs': '工作流运行记录',
        'a chunk is a section of the page. long pages are chunked so that only the sections that are relevant to your query are read.': '分段（Chunk）是指网页中的一部分区域。较长的页面会自动分段，以便只读取与查询相关的区域。',
        'address bar': '地址栏',
        'address bar suggestions': '地址栏建议',
        'agent can scroll on browser pages to access more content.': '智能体可在浏览器页面上滚动以查看更多内容。',
        'allow the browser agent to download a file?': '允许浏览器智能体下载文件吗？',
        'allow/deny agent browser actuation access to specific urls.': '允许/拒绝智能体操作特定 URL 的浏览器页面。',
        'allow/deny agent browser file downloads from specific sites.': '允许/拒绝智能体从特定网站下载文件。',
        'always open': '始终打开',
        'an agent is using the built-in browser. clearing its data signs the agent out of sites and may interrupt its task.': '有智能体正在使用内置浏览器。清除浏览数据会退出网站登录，并可能中断其当前任务。',
        'attackers might be able to see the images you\'re looking at on this site and trick you by modifying them.': '攻击者可能看到你在此网站浏览的图片并通过篡改误导你。',
        'attackers might be trying to steal your information from': '攻击者可能正在试图从以下站点窃取你的信息：',
        'browser actions': '浏览器操作',
        'browser downloads': '浏览器下载',
        'browser is currently being operated by this conversation in another hub window': '当前对话的浏览器正被另一个 Hub 窗口操作',
        'browser steps': '浏览器步骤',
        'browser subagent viewer': '浏览器子智能体查看器',
        'browser task': '浏览器任务',
        'browser tools (browser_.*)': '浏览器工具（browser_.*）',
        'browser tools are disabled in the antigravity android desktop app.': 'Antigravity Android 桌面端已禁用浏览器工具。',
        'browser tools are not available in the antigravity android desktop app.': 'Antigravity Android 桌面端不支持浏览器工具。',
        'browser use': '浏览器使用',
        'cancel download': '取消下载',
        'capture console logs': '抓取控制台日志',
        'capture screenshot': '截取屏幕截图',
        'captured dom tree for': '已抓取 DOM 树：',
        'certificate details': '证书详情',
        'choose what to clear from the built-in browser. it can\'t be undone.': '选择要从内置浏览器清除的数据。此操作不可撤销。',
        'clear cookies and site data': '清除 Cookie 和站点数据',
        'clear visited urls and autocomplete suggestions from the built-in browser.': '清除内置浏览器访问过的 URL 与自动补全建议。',
        'clearing cookies and site data for': '正在清除 Cookie 和站点数据：',
        'close downloads': '关闭下载列表',
        'cookies the built-in browser stores for each site. deleting a site\'s cookies usually signs you out of it. other site data (local storage, indexeddb, cache) is cleared only by browsing data → clear.': '内置浏览器为每个站点保存的 Cookie。删除某站点的 Cookie 通常会使其退出登录；本地存储、IndexedDB 与缓存等仅在“浏览数据 → 清除”时清空。',
        'cookies, site storage and cache. signs you out of all sites in the built-in browser and reloads its open tabs.': 'Cookie、站点存储与缓存。清除后会退出内置浏览器中所有站点的登录并重新加载已打开的标签页。',
        'could not clear site data for': '无法清除站点数据：',
        'couldn\'t clear browsing data. try again.': '无法清除浏览数据，请重试。',
        'couldn\'t delete cookies for': '无法删除 Cookie：',
        'couldn\'t load cookies.': '无法加载 Cookie。',
        'delete all recordings?': '删除所有录屏记录？',
        'denied sites': '已禁止的站点',
        'dev mode: localhost server automatically detected': '开发模式：已自动检测到本地开发服务',
        'devtools port is still closed. please make sure chrome is running with remote debugging enabled.': 'DevTools 端口仍未开启，请确保 Chrome 已开启远程调试模式运行。',
        'download this site as an app to get notified when the agent needs your attention or completes a task.': '将此站点安装为桌面应用（PWA），以便在智能体需要你或完成任务时及时接收通知。',
        'downloads': '下载',
        'error loading browser recording': '加载浏览器录屏失败',
        'error rendering playback': '渲染回放画面失败',
        'execute urls': '执行 URL',
        'fetched network request for page.': '已获取页面的网络请求。',
        'fetched network requests for page.': '已获取页面的多条网络请求。',
        'folder where files downloaded in the built-in browser are saved.': '内置浏览器下载文件的默认保存目录。',
        'hidden hosts': '已隐藏的主机',
        'intended primarily for previewing local development servers (e.g.,': '主要用于预览本地开发服务器（例如',
        'latest screenshot': '最新截图',
        'launching the browser...': '正在启动浏览器...',
        'loading browser recording...': '正在加载浏览器录屏...',
        'manually captured': '手动截图',
        'many external websites (such as google search, github, or wikipedia) restrict iframe embedding via': '许多外部网站（如 Google Search、GitHub 或 Wikipedia）会通过安全响应头限制被嵌入到 iframe 中：',
        'navigate to': '跳转到',
        'network error. check your connection and try again.': '网络错误，请检查网络连接后重试。',
        'new browser': '新建浏览器',
        'no browser pages open': '当前没有打开的浏览器页面',
        'no events recorded': '未记录到事件',
        'no events recorded.': '未记录到事件。',
        'no internet. agent features may not work.': '无网络连接，智能体功能可能无法正常工作。',
        'no recent downloads': '暂无最近下载',
        'no sites have cookies in the built-in browser.': '内置浏览器中暂无站点保存 Cookie。',
        'no sites match "': '没有匹配的站点“',
        'open browser setup': '打开浏览器配置',
        'open extracted dom in editor': '在编辑器中打开提取的 DOM',
        'open google chrome on the machine running antigravity.': '在运行 Antigravity 的设备上打开 Google Chrome。',
        'open in built-in browser': '在内置浏览器中打开',
        'open url': '打开链接',
        'password prompt blocked': '已拦截密码弹窗',
        'preview disabled (experiment off)': '预览已禁用（实验特性未开启）',
        'read url rejected': '读取链接被拒绝',
        'retrieved browser pages': '已获取的浏览器页面',
        'screen locked: agents can\'t use this mac until you unlock it': '屏幕已锁定：在解锁此 Mac 前智能体无法操作',
        'screenshot': '截图',
        'search sites': '搜索站点',
        'search sites...': '搜索站点...',
        'security': '安全',
        'site data cleared for': '已清除站点数据：',
        'sites with cookies': '包含 Cookie 的站点',
        'the agent was prevented from accessing some sites': '智能体被阻止访问部分站点',
        'the agent will wait for you to install the browser extension.': '智能体将等待你安装浏览器扩展。',
        'the certificate has been revoked.': '安全证书已被吊销。',
        'the certificate has expired or is not yet valid.': '安全证书已过期或尚未生效。',
        'the certificate is not issued by a trusted authority.': '安全证书未由受信任的机构颁发。',
        'the certificate is not valid for this site.': '安全证书对此站点无效。',
        'this link wants to open an app on your device.': '此链接请求打开你设备上的应用。',
        'this page is taking longer than expected to load, or it may be blocking embedded views (via x-frame-options or csp).': '此页面加载时间超出预期，或该站点已通过 X-Frame-Options / CSP 禁止嵌入预览。',
        'this page isn\'t working': '此网页无法正常工作',
        'this site cannot provide a secure connection.': '此网站无法提供安全连接。',
        'this site can\'t be reached': '无法访问此网站',
        'this site uses an unsupported tls protocol or cipher suite.': '此网站使用了不受支持的 TLS 协议或加密套件。',
        'took screenshot': '已截取屏幕截图',
        'using browser · thinking...': '正在使用浏览器 · 思考中...',
        'view network request': '查看网络请求',
        'view network requests': '查看网络请求',
        'view site information': '查看网站信息',
        'visited urls and autocomplete suggestions.': '访问过的 URL 与自动补全建议。',
        'when turbo mode is on, the agent will automatically capture screenshots in the browser without explicit user input. you can toggle this setting in antigravity\'s settings.': '开启极速（Turbo）模式后，智能体会在浏览器中自动截图，无需每次人工确认。可在 Antigravity 设置中开关此选项。',
        'you should not enter any sensitive information on this site (for example, passwords or credit cards), because it could be stolen by attackers.': '请勿在此网站输入敏感信息（如密码或银行卡号），因为攻击者可能会窃取这些信息。',
        'your connection is not private': '你的连接不是私密连接',
        'your information (for example, passwords or credit card numbers) is private when it is sent to this site.': '你发送到此站点的信息（如密码或信用卡号）处于加密保护状态。',
        '(empty)': '（空）',
        '(optional) tell us more or type your reason...': '（可选）告诉我们更多详情或填写原因...',
        'a few things to know, and a couple settings to review.': '开始前请了解以下事项，并确认几项常用设置。',
        'a comma-separated list like org-a, org-b, or * for all.': '逗号分隔的列表，如 org-a, org-b，或用 * 表示全部。',
        'a comma-separated list like repo-a, repo-b, or * for all.': '逗号分隔的列表，如 repo-a, repo-b，或用 * 表示全部。',
        'a new version is available.': '发现新版本。',
        'a snapshot was saved before running. to restore your previous output:': '运行前已自动保存快照。如需恢复之前的输出：',
        'active': '活跃',
        'active tasks & conversations:': '活跃任务与对话：',
        'after': '之后',
        'alert': '警告',
        'allow next non-corp prompt': '允许下一条非企业提示词',
        'alt': 'Alt',
        'alt text:': '替代文本：',
        'an error occurred while submitting your feedback. please try again.': '提交反馈时出错，请重试。',
        'an error was thrown.': '发生异常错误。',
        'any time': '任何时间',
        'as a': '作为',
        'assertion failed': '断言失败',
        'auth format': '认证格式',
        'available for': '可用于',
        'avoid uploading highly sensitive data and verify actions taken by your agent. make sure you have the': '请避免上传高度敏感的数据，并仔细核验智能体执行的操作。同时请确保你已具备相应的权限与确认。',
        'backoff': '退避重试',
        'before': '之前',
        'block': '阻止',
        'boolean and, or, and negation': '布尔逻辑 AND、OR 与取反',
        'bug': '缺陷',
        'bytes': '字节',
        'check if there is a typo in': '请检查是否存在拼写错误：',
        'choose icon and color': '选择图标和颜色',
        'cleared count': '已清除数量',
        'color': '颜色',
        'command': '命令',
        'command prompt': '命令提示符',
        'complete verification': '完成验证',
        'complete': '完成',
        'configure': '配置',
        'confirm browser interaction': '确认浏览器交互',
        'confirm the command is safe to run outside of the sandbox with full network and disk access.': '请确认该命令可安全地在沙箱外运行（将拥有完整网络与磁盘访问权限）。',
        'confirmation required to execute this step': '执行此步骤需要确认',
        'connected google drive and github resources': '已连接的 Google 云端硬盘与 GitHub 资源',
        'console telemetry': '控制台遥测',
        'contents': '内容',
        'count': '计数',
        'ctrl': 'Ctrl',
        'cumulative total': '累计总计',
        'custom...': '自定义...',
        'days': '天',
        'deleted secrets cannot be recovered.': '密钥删除后无法恢复。',
        'describe the bug you encountered...': '请描述你遇到的问题...',
        'describe the feature you would like to see...': '请描述你希望新增的功能...',
        'describe your remote control issue...': '请描述你遇到的远程控制问题...',
        'developer: reset nux': '开发者：重置新手引导',
        'developer: reset onboarding': '开发者：重置初始化流程',
        'did restarting the desktop app help?': '重启桌面应用是否解决了问题？',
        'do not use for pii/ntk data.': '请勿用于个人隐私或受限保密数据。',
        'don\'t show this for 2 days': '2 天内不再显示',
        'e.g. locations/global/workforcepools...': '例如 locations/global/workforcePools...',
        'e.g. release helper': '例如 发布助手',
        'e.g. ci.yml,deploy.yml or *': '例如 ci.yml,deploy.yml 或 *',
        'e.g. google or *': '例如 google 或 *',
        'e.g. jetski or *': '例如 jetski 或 *',
        'e.g. main,dev or *': '例如 main,dev 或 *',
        'e.g. work': '例如 工作',
        'e.g., /path/to/file': '例如 /path/to/file',
        'e.g., chromium/chromium/src': '例如 chromium/chromium/src',
        'e.g., curl': '例如 curl',
        'e.g., example.com': '例如 example.com',
        'e.g., main or refs/heads/main': '例如 main 或 refs/heads/main',
        'e.g., npm test': '例如 npm test',
        'checking availability...': '正在检查可用性...',
        'end': '结束',
        'enter': 'Enter',
        'enter your feedback here...': '在此输入你的反馈...',
        'environment': '环境',
        'environment error': '环境错误',
        'environment paused': '环境已暂停',
        'environment url': '环境 URL',
        'equality and list membership (e.g.': '相等判断与列表包含检查（例如',
        'europe': '欧洲',
        'external': '外部',
        'feeds': '动态订阅',
        'fields': '字段',
        'for any feedback that does not fit into the above categories.': '用于不属于上述分类的其他反馈意见。',
        'getting started with google antigravity': 'Google Antigravity 入门指南',
        'google3 configuration': 'Google3 配置',
        'group chat': '群聊',
        'how this feature would help you and other users': '此功能将如何帮助你及其他用户',
        'inherits your global permissions when working': '在工作时继承你的全局权限设置',
        'installing': '正在安装',
        'invalid': '无效',
        'key': '键',
        'labels': '标签',
        'limit': '限制',
        'list resources:': '列出资源：',
        'loading licenses...': '正在加载许可证...',
        'loading logs...': '正在加载日志...',
        'loading runs': '正在加载运行记录',
        'manage and delete your data anytime': '随时管理和删除你的数据',
        'match when any modified file path starts with the given depot prefix.': '当任意修改文件路径以指定仓库前缀开头时匹配。',
        'match when push_def equals or is a child of the given pushdef prefix.': '当 push_def 等于或属于指定 PushDef 前缀的子级时匹配。',
        'match when the issue component equals or is under the given buganizer component id.': '当缺陷所属组件等于或位于指定 Buganizer 组件 ID 下时匹配。',
        'match when the principal belongs to the specified mdb group.': '当主体属于指定的 MDB 组时匹配。',
        'match when the principal equals any listed username or belongs to any listed mdb/ group.': '当主体匹配所列用户名之一或属于所列 mdb/ 组时匹配。',
        'method not found': '未找到方法',
        'network': '网络',
        'new secret': '新建密钥',
        'not found': '未找到',
        'not referenced by any feature': '未被任何特性引用',
        'one last thing before getting started...': '开始前还有最后一步...',
        'open url in system browser': '在系统浏览器中打开链接',
        'optimized for you': '为你优化',
        'optional boolean filter': '可选布尔过滤条件',
        'org recommended': '组织推荐',
        'org required': '组织强制要求',
        'provisioning': '正在准备环境',
        'remove audio': '移除音频',
        'remove from history': '从历史记录中移除',
        'remove from history (shift+delete)': '从历史记录中移除 (Shift+Delete)',
        'searching': '正在搜索',
        'searching messages...': '正在搜索消息...',
        'select': '选择',
        'send feedback as': '反馈提交身份',
        'setup script failed.': '初始化脚本运行失败。',
        'setup script ran successfully.': '初始化脚本运行成功。',
        'shift': 'Shift',
        'show': '显示',
        'step': '步骤',
        'substring or list check (e.g.': '子串匹配或列表检查（例如',
        'thank you! your feedback has been submitted successfully.': '感谢支持！你的反馈已成功提交。',
        'thanks for your feedback!': '感谢你的反馈！',
        'the hub sent an unexpected response.': 'Hub 返回了意外响应。',
        'these allowed domain rules are set by your organization\'s administrator and cannot be removed.': '以下允许域名规则由组织管理员设置，无法删除。',
        'this cannot be undone.': '此操作无法撤销。',
        'this chat is archived.': '此对话已归档。',
        'this chat\'s environment is paused': '此对话的环境已暂停',
        'this command ran in the sandbox.': '此命令在沙箱中运行。',
        'this project uses firebase. do you want to download the firebase skill?': '此项目使用了 Firebase，是否下载 Firebase 技能？',
        'to update:': '更新方式：',
        'united states': '美国',
        'valid cel': '有效 CEL 表达式',
        'validating setup script...': '正在校验初始化脚本...',
        'validation failed. please verify requirements and try again.': '校验失败，请检查条件后重试。',
        'value': '值',
        'we recommend attaching logs. attaching logs will help the antigravity team act on and prioritize your feedback.': '建议附带日志，这能帮助 Antigravity 团队更快定位并优先处理你的反馈。',
        'web search prioritized results from': '网页搜索已优先展示以下来源的结果：',
        'website': '网站',
        'what counts as a document': '哪些文件算作“文档”',
        'whether it never connects or is intermittent/flaky': '是完全无法连接，还是间歇性断连/不稳定',
        'your agent\'s ability to execute commands is also controlled by enterprise security policies.': '智能体执行命令的能力同时受企业安全策略管控。',
        '1. accessibility': '1. 辅助功能',
        '2. screen recording': '2. 屏幕录制',
        'about embedding': '关于嵌入显示',
        'access grants': '访问授权',
        'access restricted': '访问受限',
        'access rules': '访问规则',
        'agent id:': '智能体 ID：',
        'ask questions, report issues, and discuss features': '提问、反馈问题或讨论功能',
        'auto-resolve': '自动处理',
        'custom view': '自定义视图',
        'expired · action not taken': '已过期 · 未执行操作',
        'file diff comments': '文件差异评论',
        'include at least one positive': '至少包含一项正向条件',
        'inline pdf preview is not available in this environment.': '当前环境不支持内联 PDF 预览。',
        'inline widget': '内联组件',
        'link copied to clipboard.': '链接已复制到剪贴板。',
        'loading remote control qr code...': '正在加载远程控制二维码...',
        'loading branches...': '正在加载分支...',
        'loading events...': '正在加载事件...',
        'no compatible devices found.': '未找到兼容设备。',
        'no instructions.': '暂无指令。',
        'open image in new tab': '在新标签页打开图片',
        'operating system': '操作系统',
        'permission': '权限',
        'permission decision': '权限决定',
        'pick →': '选择 →',
        'please list the steps to reproduce the issue': '请列出复现此问题的步骤',
        'remove individual uploaded files or connected resources in project settings, or delete a project or conversation to remove its stored files.': '可在项目设置中移除单个上传文件或已连接资源，或直接删除项目/对话以清除其存储的文件。',
        'repeat every': '重复周期',
        'repeat unit': '周期单位',
        'required': '必填',
        'run visibility': '运行可见性',
        'save image': '保存图片',
        'set the rules, define the boundaries.': '设定规则，划定边界。',
        'start voice recording': '开始语音录制',
        'stored and mounted in your cloud environment': '已存储并挂载到你的云端环境中',
        'the agent made no code changes, but other files may still be affected if your workspace changed for other reasons (e.g. a sync) in the meantime.': '智能体未改动任何代码，但如果期间工作区因其他原因（如同步）发生变化，其他文件仍可能受到影响。',
        'the conversation could not be loaded because its data was not found.': '找不到对话数据，无法加载此对话。',
        'the conversation was compacted while generating this response.': '生成此回复期间对话上下文已自动压缩。',
        'the current trigger rate is too high.': '当前触发频率过高。',
        'the full developer experience.': '完整的开发者体验。',
        'this skill came from the marketplace, so you can add it again whenever you need it.': '此技能来自插件市场，需要时可随时重新添加。',
        'toggle language list': '切换语言列表',
        'use full git clones for best of n': '为多路优选（Best of N）使用完整 Git 克隆',
        'use full vcs clones for best of n': '为多路优选（Best of N）使用完整 VCS 克隆',
        'use regular expression': '使用正则表达式',
        'use theme to be imported with settings': '导入设置时保留当前主题',
        'project:': '项目：',
        'agent:': '智能体：',
        'thread:': '话题：',
        'you:': '你：',
        'plugin:': '插件：',
        'environment:': '环境：',
        'command:': '命令：',
        'url:': 'URL：',

        // 深度审计与模型思考力度补齐（v1.6.0）
        'for your hardest, long-horizon tasks': '适合最复杂、需要长时间连续处理的任务',
        'for most deep reasoning and complex problems': '适合大多数深度推理和复杂问题',
        'for speed and efficiency in execution tasks': '适合追求速度与效率的执行类任务',
        'abandoned': '已放弃',
        'aborted': '已中止',
        'accept': '接受',
        'access': '访问权限',
        'analyzed': '已分析',
        'analyzing': '分析中',
        'annotate': '批注',
        'annotation': '批注',
        'answered': '已回答',
        'applied': '已应用',
        'approved': '已批准',
        'apps': '应用',
        'artifact': '产物',
        'asked': '已提问',
        'asking': '提问中',
        'assistant': '助手',
        'attached': '已附加',
        'authorization': '授权',
        'basic': '基础',
        'blocked': '已拦截',
        'bold': '粗体',
        'bookmarked': '已收藏',
        'bookmarking': '收藏中',
        'browse': '浏览',
        'capturing': '正在捕获',
        'card': '卡片',
        'category': '分类',
        'change': '更改',
        'checkpoint': '检查点',
        'checks': '检查',
        'clicked': '已点击',
        'clicking': '正在点击',
        'closed': '已关闭',
        'commits': '提交记录',
        'conflict': '冲突',
        'cookie': 'Cookie',
        'coordinator': '协调者',
        'created': '已创建',
        'creating': '正在创建',
        'customization': '自定义配置',
        'decline': '拒绝',
        'deleting': '正在删除',
        'deliverable': '交付物',
        'directories': '目录',
        'directory': '目录',
        'disconnected': '已断开',
        'dismissed': '已忽略',
        'down': '向下',
        'draft': '草稿',
        'drawer': '抽屉栏',
        'earlier': '更早',
        'edited': '已编辑',
        'editing': '正在编辑',
        'edition': '版本',
        'event': '事件',
        'expand': '展开',
        'experimental': '实验性',
        'fix': '修复',
        'friday': '星期五',
        'fullscreen': '全屏',
        'header': '标题栏',
        'highlight': '高亮',
        'hook': '钩子',
        'image': '图片',
        'ink': '手写墨迹',
        'input': '输入',
        'insert': '插入',
        'inspect': '检查',
        'italic': '斜体',
        'killed': '已终止',
        'label': '标签',
        'last': '上次',
        'link': '链接',
        'location': '位置',
        'manage': '管理',
        'manager': '管理器',
        'merged': '已合并',
        'messaged': '已发消息',
        'messaging': '正在发送消息',
        'missing': '缺失',
        'mode': '模式',
        'monday': '星期一',
        'movie': '视频',
        'muted': '已静音',
        'notebook': 'Notebook',
        'notification': '通知',
        'paused': '已暂停',
        'play': '播放',
        'polygon': '多边形',
        'popup': '弹窗',
        'pressed': '已按下',
        'pressing': '正在按下',
        'protocol': '协议',
        'prototype': '原型',
        'query': '查询',
        'read': '读取',
        'reading': '正在读取',
        'reconnect': '重新连接',
        'recording': '录制中',
        'redact': '遮盖涂黑',
        'regular': '常规',
        'reject': '拒绝',
        'rejected': '已拒绝',
        'replace': '替换',
        'resolve': '解决',
        'respond': '回复',
        'restart': '重启',
        'results': '结果',
        'rule': '规则',
        'saturday': '星期六',
        'scheduled': '定时运行',
        'screen': '屏幕',
        'searched': '已搜索',
        'sections': '章节',
        'see': '查看',
        'semantic': '语义',
        'skipped': '已跳过',
        'source': '来源',
        'squiggly': '波浪线',
        'stable': '稳定版',
        'staged': '已暂存',
        'stamp': '图章',
        'sunday': '星期日',
        'text': '文本',
        'thursday': '星期四',
        'today': '今天',
        'toggle': '切换',
        'topic': '话题',
        'tuesday': '星期二',
        'unarchive': '取消归档',
        'unavailable': '不可用',
        'underline': '下划线',
        'unidentified': '未识别',
        'unimplemented': '未实现',
        'unpin': '取消固定',
        'user': '用户',
        'variables': '变量',
        'verify': '验证',
        'video': '视频',
        'watermark': '水印',
        'web': '网页',
        'wednesday': '星期三',
        'widget': '组件',
        'worked': '已处理',
        'write': '写入',
        'yesterday': '昨天',
        'zipping': '正在打包压缩',
        '0 auto': '0 自动',
        '0 results': '0 条结果',
        '1 comment': '1 条评论',
        '1 draft': '1 条草稿',
        '1 mcp server failed to start': '1 个 MCP 服务器启动失败',
        '1 active conversation': '1 个活跃对话',
        '1 archived conversation': '1 个已归档对话',
        '1 audio attachment': '1 个音频附件',
        '1 background task': '1 个后台任务',
        '1 browser step': '1 步浏览器操作',
        '1 day': '1 天',
        '1 hidden host': '1 个已隐藏主机',
        '1 hour': '1 小时',
        '1 image attachment': '1 张图片附件',
        '1 minute': '1 分钟',
        '1 month': '1 个月',
        '1 reply': '1 条回复',
        '1 second': '1 秒',
        '1 subagent': '1 个子智能体',
        '1 tool': '1 个工具',
        '1 video attachment': '1 个视频附件',
        '1 week': '1 周',
        '1 year': '1 年',
        'a google cloud project is required to use antigravity.': '使用 Antigravity 需要先提供 Google Cloud 项目。',
        'a bash script run in your cloud environment after cloning repositories (or configure interactively in chat with /env-setup).': '克隆仓库后在云端环境中执行的 Bash 脚本（也可在对话中输入 /env-setup 进行交互式配置）。',
        'a copy of the workspace snapshot recorded at this step.': '在此步骤记录的工作区快照副本。',
        'a customization failed to load': '有自定义配置加载失败',
        'a folder in this project could not be loaded because its location is invalid.': '此项目中有一个文件夹因位置无效而无法加载。',
        'a high-risk mode that disables all safety barriers. the agent operates with full system access, auto-executes all terminal commands, and reads or writes to all local files without review prompts.': '高风险模式，会关闭所有安全限制。智能体将拥有完整系统权限，自动执行所有终端命令，并在不询问的情况下读写本机所有文件。',
        'a host can\'t contain spaces.': '主机名中不能包含空格。',
        'a password or secure field is on screen.': '屏幕上当前存在密码或安全输入框。',
        'ai credits used to generate response': '本次回复消耗了 AI 额度',
        'ai credits are used when you\'ve exceeded your model quota. keep track of your current ai credits in the': '超出模型配额后将自动消耗 AI 额度，可在以下位置查看当前余额：',
        'ai coding agents are known to have certain security risks, including autonomous code execution, data exfiltration, prompt injection and supply chain risks. ensure that you monitor and verify all actions taken by the agent.': 'AI 编程智能体存在自动执行代码、数据泄露、提示词注入及供应链等安全风险，请务必留意并核验智能体执行的操作。',
        'api key': 'API Key',
        'accept all': '全部接受',
        'accounts tab': '账户标签页',
        'add environment variable': '添加环境变量',
        'add handler': '添加处理器',
        'add model': '添加模型',
        'add terminal': '新建终端',
        'add a message...': '添加消息...',
        'add account': '添加账户',
        'add an optional message, ⏎ to submit comments': '输入可选附言，按 ⏎ 提交评论',
        'add bundle': '添加插件包',
        'add env secret': '添加环境密钥',
        'add filter': '添加筛选条件',
        'add label': '添加标签',
        'add label for': '添加标签：',
        'add secret': '添加密钥',
        'add target': '添加目标',
        'agent data is not available': '智能体数据不可用',
        'agent finished': '智能体已完成',
        'agent goal': '智能体目标',
        'agent name': '智能体名称',
        'all agents': '所有智能体',
        'all changes since the branch point': '自分支起点以来的全部变更',
        'allow microphone access to start voice': '请允许访问麦克风以开启语音功能',
        'allowed domains': '允许的域名',
        'allowed by you': '你已允许',
        'allowed ✓': '已允许 ✓',
        'already exists': '已存在',
        'already on? select': '如果已开启，请选择',
        'also includes': '同时包含',
        'always on': '始终开启',
        'amend staged changes into the current commit': '将已暂存的修改合并到当前提交（Amend）',
        'an embedded page on this page says': '当前页面嵌入的子页面提示',
        'analyzed content': '已分析内容',
        'analyzing task log': '正在分析任务日志',
        'analyzing content': '正在分析内容',
        'answered in chat': '已在对话中回复',
        'any resource': '任意资源',
        'appears larger on mobile': '在移动端显示尺寸更大',
        'applies to /btw and messages sent after this turn': '对 /btw 及本轮之后发送的消息生效',
        'applies to messages sent after this turn': '对本轮之后发送的消息生效',
        'approve & proceed': '批准并继续',
        'approve & run': '批准并运行',
        'approved · code-review +2': '已批准 · Code-Review +2',
        'approved — continuing': '已批准，正在继续',
        'approximate; may start a few minutes later': '预计时间，实际可能延后几分钟开始',
        'ask anything': '随意提问',
        'ask for a follow-up...': '继续追问...',
        'attach image': '附加图片',
        'attach terminal output': '附加终端输出',
        'attaching logs requires an email address': '附带日志需要填写邮箱地址',
        'audio attachment': '音频附件',
        'audio player': '音频播放器',
        'auto-assignment not configured': '尚未配置自动分配',
        'auto-proceeded with': '已自动继续：',
        'automated safeguards help to protect your conversations from insecure or unsafe content. that being said, users should be aware of potential agentic risks, including data exfiltration.': '自动安全防护有助于保护对话免受不安全内容影响，但仍需注意数据泄露等智能体操作风险。',
        'automation credentials expired': '自动化任务凭据已过期',
        'automation credentials expiring soon': '自动化任务凭据即将过期',
        'available cel field tokens and helpers': '可用的 CEL 字段与辅助函数',
        'available cel helper functions': '可用的 CEL 辅助函数',
        'available directly inside your environment. code running in the environment can read these values.': '在运行环境中直接可用，环境内运行的代码可直接读取这些值。',
        'back to all agents': '返回所有智能体',
        'back to chat': '返回对话',
        'back to reference': '返回引用处',
        'back to split view': '返回分屏视图',
        'base branch for new worktree': '新建 Worktree 的基准分支',
        'basic auth': '基础认证（Basic Auth）',
        'best of n models': '多路优选（Best of N）模型',
        'blocked by organization policy': '已被组织策略阻止',
        'blocked: file type not allowed': '已阻止：不允许的文件类型',
        'both staged and unstaged changes are being committed.': '将一并提交已暂存和未暂存的修改。',
        'bounding box': '边框区域',
        'branch actions': '分支操作',
        'branch names': '分支名称',
        'browse connectors': '浏览连接器',
        'browse mcp resources': '浏览 MCP 资源',
        'browse rules': '浏览规则',
        'browser control is gated in remote sessions.': '远程会话中的浏览器控制受策略限制。',
        'browser tools run on the ssh host this window is connected to, and chrome there isn\'t accepting remote debugging. complete these steps on the ssh host, not on this computer:': '浏览器工具运行在当前窗口连接的 SSH 主机上，该主机上的 Chrome 未开启远程调试。请在 SSH 主机上执行以下步骤（而非在本机）：',
        'browser: you took over': '浏览器：已由你接管',
        'cel expression reference': 'CEL 表达式参考',
        'cel reference': 'CEL 参考',
        'csv spreadsheet attachment': 'CSV 表格附件',
        'cancel (⌃c)': '取消 (⌃C)',
        'cancel questionnaire and stop the agent': '取消问卷并停止智能体',
        'cancel step': '取消步骤',
        'cancel questionnaire': '取消问卷',
        'cancel recording': '取消录制',
        'canceled bookmark of': '已取消收藏：',
        'canceled creation of': '已取消创建：',
        'canceled deletion of': '已取消删除：',
        'canceled edit to': '已取消编辑：',
        'canceled removal of bookmark': '已取消移除收藏',
        'canvas page · display only': '画布页面 · 仅展示',
        'canvas · written by your chief of staff · display only': '画布 · 由总控台生成 · 仅展示',
        'certificate is not valid': '安全证书无效',
        'certificate is valid': '安全证书有效',
        'change details unavailable': '变更详情不可用',
        'chat anyways': '仍然继续对话',
        'check again': '重新检查',
        'checked command status': '已检查命令状态',
        'checking access...': '正在检查权限...',
        'checking command status': '正在检查命令状态',
        'chrome on the machine you are controlling is not accepting remote debugging. complete these steps on that machine, not in this tab:': '受控设备上的 Chrome 未开启远程调试，请在该设备上执行以下步骤（而非当前标签页）：',
        'citc workspace paths are world-readable and permanently snapshotted. choose a local folder outside citc.': 'CitC 工作区路径对所有人可读且永久快照，请选择 CitC 之外的本地文件夹。',
        'clear and friendly': '清晰友好',
        'clear category': '清除分类',
        'cleared built-in browser data': '已清除内置浏览器数据',
        'cleared built-in browser history': '已清除内置浏览器历史记录',
        'click to disable tool': '点击禁用工具',
        'click to enable tool': '点击启用工具',
        'click to learn more about sources': '点击了解数据来源详情',
        'click to load': '点击加载',
        'click to respond to the questions.': '点击回答这些问题。',
        'clicked in browser': '已在浏览器中点击',
        'clicking in browser': '正在浏览器中点击',
        'clone locally': '克隆到本地',
        'cloning locally...': '正在克隆到本地...',
        'close (escape)': '关闭 (Esc)',
        'close message': '关闭消息',
        'cloud automation credentials expired — re-authorize to resume scheduled runs.': '云端自动化凭据已过期，请重新授权以恢复定时运行。',
        'cloud trigger': '云端触发器',
        'cmd+click to open': 'Cmd+点击打开',
        'code snippet': '代码片段',
        'collapse diffs': '收起差异',
        'collapse panel': '收起面板',
        'collapse queued messages': '收起排队消息',
        'combined event_type clauses share no compatible event type': '组合的 event_type 条件之间没有兼容的事件类型',
        'combined filter clauses share no compatible event type': '组合的筛选条件之间没有兼容的事件类型',
        'comment on plan': '对计划添加评论',
        'comments unavailable at this screen size': '当前屏幕尺寸下暂无法显示评论',
        'commit staged changes': '提交已暂存的修改',
        'confident and clear': '清晰笃定',
        'configuration parameters are required before this server can be started': '启动此服务器前需要先填写配置参数',
        'configuration saved.': '配置已保存。',
        'configure mcp server': '配置 MCP 服务器',
        'confirm & save': '确认并保存',
        'confirm selection': '确认选择',
        'confirming this undo action will make the following changes:': '确认执行此撤销操作将产生以下更改：',
        'connect github: run gh auth login in a terminal': '连接 GitHub：请在终端运行 gh auth login',
        'connect github with the github plugin': '通过 GitHub 插件连接 GitHub',
        'connect to ssh host': '连接到 SSH 主机',
        'connected account': '已连接账户',
        'connecting to language server...': '正在连接语言服务器...',
        'connecting to the live preview...': '正在连接实时预览...',
        'connection is secure': '连接安全',
        'connection security information is not available for this page': '此页面暂无连接安全信息',
        'continue with sso': '使用 SSO 继续',
        'continue in current workspace': '在当前工作区继续',
        'continue in new workspace': '在新工作区继续',
        'continue in shared workspace': '在共享工作区继续',
        'continue with different account': '使用其他账户继续',
        'conversation details unavailable': '对话详情不可用',
        'conversation is not open in this hub window': '当前 Hub 窗口未打开此对话',
        'conversation link': '对话链接',
        'conversation resolved': '对话已标记为已解决',
        'cookie name': 'Cookie 名称',
        'coordinator goal': '协调者目标',
        'copied transcript': '已复制转写文本',
        'copied version details': '已复制版本信息',
        'copy as markdown': '复制为 Markdown',
        'copy code': '复制代码',
        'copy error messages': '复制报错信息',
        'copy output': '复制输出',
        'copy sign-in link': '复制登录链接',
        'copy transcript': '复制转写文本',
        'copy version details': '复制版本信息',
        'could not determine mcp config file path': '无法确定 MCP 配置文件路径',
        'couldn\'t load branches': '无法加载分支列表',
        'couldn\'t load message': '无法加载消息',
        'couldn\'t load the suggested plugin.': '无法加载推荐的插件。',
        'couldn\'t load your ssh hosts': '无法加载 SSH 主机列表',
        'create abfs workspace (alpha)': '创建 ABFS 工作区（Alpha）',
        'create agent': '创建智能体',
        'create citc workspace': '创建 CitC 工作区',
        'create cog workspace': '创建 Cog 工作区',
        'create new': '新建',
        'create a fig shared workspace': '创建 Fig 共享工作区',
        'create a jj worktree': '创建 JJ Worktree',
        'create a new fig workspace from your initial prompt. customize in general settings, under advanced.': '根据首条提示词新建 Fig 工作区，可在“通用设置 → 高级”中自定义。',
        'create automation': '创建自动化任务',
        'create plugin': '创建插件',
        'create with prompt': '通过提示词创建',
        'created outline': '已生成大纲',
        'creating fork...': '正在创建分支对话...',
        'creating environment...': '正在创建环境...',
        'creating worktree for the forked conversation...': '正在为分叉对话创建 Worktree...',
        'credentials expired. this automation will not run until credentials are refreshed': '凭据已过期，刷新凭据前此自动化任务将无法运行',
        'credentials expiring soon. refresh credentials to keep this automation running': '凭据即将过期，请及时刷新以保证自动化任务继续运行',
        'credentials for one or more automations have expired.': '一个或多个自动化任务的凭据已过期。',
        'ctrl+click to open': 'Ctrl+点击打开',
        'custom models are only supported on linux machines.': '自定义模型仅支持在 Linux 设备上使用。',
        'custom schedule': '自定义定时计划',
        'dm · thread': '私信 · 话题',
        'download_blocked: the agent browser does not download this file type': '下载已拦截：智能体浏览器禁止下载此类文件',
        'daily limit': '每日限额',
        'dark preview': '深色预览',
        'data loss': '数据丢失',
        'deadline exceeded': '已超时',
        'declared by': '声明方：',
        'deep and velvety': '低沉醇厚',
        'delete environment variable': '删除环境变量',
        'delete agent': '删除智能体',
        'delete plugin': '删除插件',
        'delete server': '删除服务器',
        'describe your changes': '描述你的修改内容',
        'describe your changes, or leave empty to auto-generate': '描述你的修改内容（留空将自动生成提交说明）',
        'directory not shown': '目录未显示',
        'disable text selection': '关闭文本选择',
        'disabled by organization policy': '已被组织策略禁用',
        'disabled by your organization': '已被所在组织禁用',
        'disconnect account': '断开账户连接',
        'disk is full. search will no longer match in conversation bodies until you clear up space and restart.': '磁盘空间已满，释放空间并重启前，搜索将不再匹配对话正文。',
        'dismiss conversation open elsewhere warning': '忽略“对话已在其他位置打开”提示',
        'doc reviewed': '已审阅文档',
        'docs, sheets, slides, and folders': '文档、表格、幻灯片与文件夹',
        'document attachment': '文档附件',
        'document created and ready to review.': '文档已创建，可供审阅。',
        'don\'t enter corp passwords': '请勿输入公司内部密码',
        'download from': '下载来源：',
        'downloads, in progress': '下载中',
        'dragged in browser': '已在浏览器中拖拽',
        'dragging in browser': '正在浏览器中拖拽',
        'each rule lets the agent run the listed workflow files on the listed refs — each a comma-separated list like ci.yml, deploy.yml and main, dev (glob patterns like fix-* allowed), or * for all. both fields must be set for a rule to grant anything.': '每条规则允许智能体在指定引用上运行所列工作流文件（均用逗号分隔，如 ci.yml, deploy.yml 与 main, dev，支持 fix-* 通配符或用 * 表示全部）；两个字段都填写后规则才会生效。',
        'empty message': '空消息',
        'enable best-of-2': '启用双路优选（Best-of-2）',
        'enable recommended skills': '启用推荐技能',
        'enable macos permissions': '开启 macOS 权限',
        'end live chat': '结束实时对话',
        'end voice mode': '结束语音模式',
        'enlarged media': '放大查看媒体',
        'enter value': '输入值',
        'entering your corp password in the web terminal triggers a chrome password alert (watchword) forced password reset, so this prompt was automatically cancelled.': '在网页终端输入公司密码会触发 Chrome Password Alert 强制重置密码，因此已自动取消本次输入。',
        'enterprise gateway': '企业网关',
        'env var': '环境变量',
        'error during tool execution': '工具执行出错',
        'error editing file': '编辑文件出错',
        'error editing notebook': '编辑 Notebook 出错',
        'error reading notebook': '读取 Notebook 出错',
        'error viewing file': '查看文件出错',
        'event fired': '事件已触发',
        'event type': '事件类型',
        'events and stdout streams will appear here as they occur.': '事件与标准输出流将在产生时实时显示在此处。',
        'exit fullscreen': '退出全屏',
        'exit fullscreen (f)': '退出全屏 (F)',
        'exit inspect element mode (esc)': '退出元素检查模式 (Esc)',
        'expand full view': '展开完整视图',
        'expand panel': '展开面板',
        'expand questionnaire': '展开问卷',
        'expand queued messages': '展开排队消息',
        'failed precondition': '前置条件未满足',
        'failed to delete skill.': '删除技能失败。',
        'failed to determine plugin install directory': '无法确定插件安装目录',
        'failed to edit': '编辑失败',
        'failed to list custom agents': '获取自定义智能体列表失败',
        'failed to load media': '加载媒体失败',
        'failed to load plugins. please try again.': '加载插件失败，请重试。',
        'failed to load your customizations. please try again.': '加载自定义配置失败，请重试。',
        'failed to read': '读取失败',
        'fig share': 'Fig 共享工作区',
        'file attachment': '文件附件',
        'finalizing transcription...': '正在完成语音转写...',
        'fit to page': '适应页面',
        'fit to width': '适应宽度',
        'fix with agent': '让智能体修复',
        'flags come from mendel experiments and from the host app. overrides are local to this browser and change how every feature gated on the flag resolves. some features are only read at startup — reload the window if a change does not take effect.': '开关来自 Mendel 实验与宿主应用，此处的覆盖仅保存在当前浏览器本地。部分开关仅在启动时读取，修改后若未生效请刷新窗口。',
        'focus this tile': '聚焦此分栏',
        'fold code block': '折叠代码块',
        'folder doesn\'t exist': '文件夹不存在',
        'fork in current workspace': '在当前工作区分叉',
        'fork in shared workspace': '在共享工作区分叉',
        'forked conversation': '已分叉对话',
        'former user': '前用户',
        'from a plugin': '来自插件',
        'full logs': '完整日志',
        'full machine': '整台设备',
        'fullscreen (f)': '全屏 (F)',
        'generated image': '生成的图片',
        'generated image preview': '生成图片预览',
        'get more ai credits': '获取更多 AI 额度',
        'get started': '开始使用',
        'go to home': '返回主页',
        'going back': '正在后退',
        'going forward': '正在前进',
        'google3 projects are being deprecated. select a citc workspace instead.': 'Google3 项目即将下线，请改选 CitC 工作区。',
        'google3 projects are deprecated': 'Google3 项目已停用',
        'grand total': '总计',
        'grant administrator access for': '授予管理员权限：',
        'grant repository access': '授予仓库权限',
        'group chat · thread': '群聊 · 话题',
        'html extension is disabled on strict mode': '严格模式下已禁用 HTML 扩展',
        'html viewer': 'HTML 查看器',
        'header name': '请求头名称',
        'help me self-troubleshoot an issue, configure jetski, or file a bug or feature request about jetski.': '协助排查问题、配置 Jetski 或提交相关反馈。',
        'hide error': '隐藏错误',
        'hide thumbnail sidebar': '隐藏缩略图侧边栏',
        'hide advanced': '隐藏高级选项',
        'hide earlier steps': '收起较早步骤',
        'hide from this list': '从此列表中隐藏',
        'hide link previews': '隐藏链接预览',
        'hide matching messages list': '隐藏匹配消息列表',
        'hide token': '隐藏令牌',
        'hide tools': '隐藏工具',
        'host file-chooser interception bridge is unavailable': '宿主文件选择拦截桥接不可用',
        'host native setinputfiles bridge is unavailable': '宿主原生文件注入桥接不可用',
        'host upload path resolver bridge is unavailable': '宿主上传路径解析桥接不可用',
        'if that machine is a cloudtop, reach it via': '若该机器为 Cloudtop，可通过以下方式访问：',
        'image attachment': '图片附件',
        'image viewer': '图片查看器',
        'in system settings, click': '在“系统设置”中点击',
        'in system settings, turn on': '在“系统设置”中开启',
        'in review': '审阅中',
        'included by': '包含来源：',
        'included with plugin': '随插件附带',
        'incompatible event type': '事件类型不兼容',
        'incomplete operator at end of expression': '表达式末尾运算符不完整',
        'indexed cel helper functions': '已索引的 CEL 辅助函数',
        'initialized with': '初始化自',
        'inspected commit': '已检查提交',
        'inspecting documentation, config, or issues...': '正在查看文档、配置或历史问题...',
        'installed in': '安装位置：',
        'invalid cel': '无效的 CEL 表达式',
        'invalid input': '输入无效',
        'invalid loopback url': '无效的本地回环 URL',
        'invoked subagent': '已调用子智能体',
        'issue actions': 'Issue 操作',
        'issue numbers': 'Issue 编号',
        'issued by': '颁发者',
        'issued to': '颁发对象',
        'its customizations are now available': '其自定义配置现已可用',
        'jj worktree': 'JJ Worktree',
        'json attachment': 'JSON 附件',
        'learn more by visiting our': '了解更多请访问我们的',
        'leave a comment': '添加评论',
        'let\'s tailor the experience for you. what best describes your work?': '让我们为你定制使用体验，以下哪项最符合你的日常工作？',
        'license required': '需要许可证',
        'light mode': '浅色模式',
        'light and precise': '清晰轻快',
        'light preview': '浅色预览',
        'live chat': '实时对话',
        'live chat in progress': '实时对话进行中',
        'live preview unavailable': '实时预览不可用',
        'live transcript': '实时转写',
        'load more results': '加载更多结果',
        'load older': '加载更早记录',
        'loading notebook view...': '正在加载 Notebook 视图...',
        'loading cookies...': '正在加载 Cookie...',
        'loading messages': '正在加载消息',
        'loading messages...': '正在加载消息...',
        'loading more results...': '正在加载更多结果...',
        'loading newer messages': '正在加载较新消息',
        'loading newer messages...': '正在加载较新消息...',
        'loading resources...': '正在加载资源...',
        'local only': '仅限本地',
        'long pages like this one will be broken down into outlines and read as needed. read more at our': '此类长页面会先拆分为大纲再按需读取。了解更多请查看',
        'looks good': '没问题',
        'lost connection to the remote instance. please wait a minute or refresh the page.': '与远程实例的连接已断开，请稍候或刷新页面。',
        'mcp app': 'MCP 应用',
        'mcp error': 'MCP 错误',
        'mcp server': 'MCP 服务器',
        'manage permissions': '管理权限',
        'managed by application menu': '由应用菜单管理',
        'manager error': '管理器错误',
        'manually rejected': '已手动拒绝',
        'mark read': '标为已读',
        'mark done': '标为完成',
        'markdown attachment': 'Markdown 附件',
        'marked 1 conversation as read': '已将 1 个对话标为已读',
        'marked done': '已标为完成',
        'match case (aa)': '区分大小写 (Aa)',
        'match whole word (ab)': '全字匹配 (ab)',
        'maximize width': '最大化宽度',
        'merge conflict': '合并冲突',
        'mermaid diagram': 'Mermaid 图表',
        'message queued.': '消息已加入队列。',
        'microphone blocked. allow in': '麦克风权限被阻止，请在以下位置允许：',
        'microphone problem': '麦克风异常',
        'microphone silent': '未检测到麦克风声音',
        'migrate with agent': '让智能体迁移',
        'missing required field': '缺少必填字段',
        'most popular first': '按热门优先',
        'most popular matches first': '按热门匹配优先',
        'mouse button pressed': '已按下鼠标按键',
        'mouse button released': '已松开鼠标按键',
        'moved mouse in browser': '已在浏览器中移动鼠标',
        'moving mouse in browser': '正在浏览器中移动鼠标',
        'mute mic': '静音麦克风',
        'needs relaunch': '需要重新启动',
        'needs sign-in': '需要登录',
        'needs your approval': '等待你的批准',
        'new fig workspace': '新建 Fig 工作区',
        'new secret value': '新密钥值',
        'next match (enter)': '下一处匹配 (Enter)',
        'next voice': '下一个音色',
        'next: review permissions': '下一步：检查权限',
        'no mcp servers available.': '暂无可用的 MCP 服务器。',
        'no access': '无访问权限',
        'no agent is working right now.': '当前没有正在运行的智能体。',
        'no answer provided': '未提供回答',
        'no apps available.': '暂无可用应用。',
        'no branches found': '未找到分支',
        'no changes to amend': '没有可修补提交的变更',
        'no commit to amend': '没有可修补的提交',
        'no commits to push': '没有待推送的提交',
        'no commits yet': '暂无提交记录',
        'no connectors available in this project': '当前项目暂无可用连接器',
        'no conversation': '暂无对话',
        'no environment variables saved for this project yet.': '此项目尚未保存任何环境变量。',
        'no hosts in ~/.ssh/config yet': '~/.ssh/config 中暂无主机记录',
        'no matching hosts': '没有匹配的主机',
        'no matching repositories': '没有匹配的仓库',
        'no message text': '无消息内容',
        'no method available to open mcp config file': '没有可用的方式打开 MCP 配置文件',
        'no mic audio detected': '未检测到麦克风音频输入',
        'no network secrets saved for this project yet.': '此项目尚未保存任何网络密钥。',
        'no pinned conversations': '暂无固定的对话',
        'no plugins match your search.': '没有符合搜索条件的插件。',
        'no rate card for this model; showing comparable rates.': '暂无此模型的费率表，当前显示同级别参考费率。',
        'no remote configured': '尚未配置远程仓库',
        'no repositories found': '未找到仓库',
        'no resources added yet.': '尚未添加任何资源。',
        'no skills or rules yet.': '暂无技能或规则。',
        'no upcoming run.': '暂无即将执行的计划任务。',
        'not pii/ntk': '非 PII/NTK 数据',
        'not available on your plan': '当前订阅套餐不可用',
        'not configured': '未配置',
        'not now': '暂不',
        'not on a branch': '当前未处于分支上',
        'not responding': '无响应',
        'not running': '未运行',
        'not secure': '不安全',
        'notebook cell output': 'Notebook 单元格输出',
        'notebook execution not implemented': '暂未实现 Notebook 执行功能',
        'notebook viewer': 'Notebook 查看器',
        'nothing in this view': '此视图暂无内容',
        'one or more, comma-separated': '输入一个或多个（逗号分隔）',
        'only for': '仅适用于',
        'only this conversation uses this preset.': '仅当前对话使用此预设。',
        'open antigravity ide': '打开 Antigravity IDE',
        'open mcp config': '打开 MCP 配置',
        'open mermaid diagram preview': '打开 Mermaid 图表预览',
        'open project picker': '打开项目选择器',
        'open ssh host': '打开 SSH 主机',
        'open system settings ↗': '打开系统设置 ↗',
        'open a merge request': '发起合并请求',
        'open a pull request': '发起 Pull Request',
        'open doc': '打开文档',
        'open image preview': '打开图片预览',
        'open in antigravity ide': '在 Antigravity IDE 中打开',
        'open in hub': '在 Hub 中打开',
        'open in remote': '在远程打开',
        'open link': '打开链接',
        'open linked conversation': '打开关联对话',
        'open parent conversation': '打开父对话',
        'open plugin page': '打开插件页面',
        'open skill page': '打开技能页面',
        'open the change': '查看此变更',
        'open thread': '打开话题',
        'open video preview': '打开视频预览',
        'open ↗': '打开 ↗',
        'opened url in browser': '已在浏览器中打开链接',
        'opened browser': '已打开浏览器',
        'opening url in browser': '正在浏览器中打开链接',
        'opening page': '正在打开页面',
        'organization mcp allowlist (read-only)': '组织 MCP 白名单（只读）',
        'other (write your answer)': '其他（自行填写回答）',
        'other conversation': '其他对话',
        'out of range': '超出范围',
        'outside of project': '项目外部',
        'pdf attachment': 'PDF 附件',
        'pdf viewer': 'PDF 查看器',
        'pr details unavailable': 'PR 详情不可用',
        'parent thread': '父话题',
        'paste a code instead': '改为粘贴授权码',
        'paste new key': '粘贴新密钥',
        'pause (k)': '暂停 (K)',
        'permission denied': '权限被拒绝',
        'pick a model to change it.': '选择一个模型进行切换。',
        'play (k)': '播放 (K)',
        'please describe the feature you\'d like to see. the more detailed the requirements, the easier it will be for our team to incorporate your ideas. some helpful information includes:': '请描述你期望的功能需求，越详细越有助于团队采纳实现。可补充以下信息：',
        'please describe the issue in detail. the more actionable your feedback, the quicker our team can address your request. some helpful information includes:': '请详细描述遇到的问题，信息越具体越有助于团队快速排查。可补充以下信息：',
        'please describe your auth or billing issue. more details will help our support team resolve your issue quicker. some helpful information includes:': '请描述账号或账单问题，更多细节有助于支持团队更快处理。可补充以下信息：',
        'please provide a more detailed description (at least 10 characters).': '请提供更详细的描述（至少 10 个字符）。',
        'please provide more detailed steps to reproduce (at least 5 characters).': '请提供更详细的复现步骤（至少 5 个字符）。',
        'plugins are disabled by your organization.': '所在组织已禁用插件。',
        'pressing key': '正在按键',
        'previous match (shift+enter)': '上一处匹配 (Shift+Enter)',
        'previous chats live under a deprecated google3 project': '历史对话位于已停用的 Google3 项目下',
        'previous voice': '上一个音色',
        'privacy notice': '隐私声明',
        'privacy settings': '隐私设置',
        'proceed anyway': '仍然继续',
        'proceed with implementation plan': '按实施方案继续执行',
        'proceeded with': '已继续：',
        'project + worktree': '项目 + Worktree',
        'project already exists': '项目已存在',
        'project required': '需要指定项目',
        'published site ready to view.': '已发布站点，点击即可查看。',
        'pull request actions': 'Pull Request 操作',
        'pull request numbers': 'Pull Request 编号',
        'qr code': '二维码',
        'query param': '查询参数',
        'question waiting': '待回答问题',
        'ran command': '已运行命令',
        'read browser page in browser': '已在浏览器中读取页面',
        'read url': '读取链接',
        'read page': '读取页面',
        'reading browser page in browser': '正在浏览器中读取页面',
        'reading page': '正在读取页面',
        'ready for your review and sign-off.': '已准备好，等待你审阅并确认。',
        'ready for your review.': '已准备好，可供审阅。',
        'reconnect account': '重新连接账户',
        'refreshed browser page': '已刷新浏览器页面',
        'refreshing browser page': '正在刷新浏览器页面',
        'refreshing credentials...': '正在刷新凭据...',
        'reject all': '全部拒绝',
        'reload window': '重新加载窗口',
        'reloading page': '正在重新加载页面',
        'remote branch': '远程分支',
        'remote only': '仅限远程',
        'remove bundle': '移除插件包',
        'remove or retry failed attachments before sending': '发送前请先移除或重试上传失败的附件',
        'removed bookmark': '已移除收藏',
        'removing bookmark': '正在移除收藏',
        'removing the message from the queue...': '正在从队列移除消息...',
        'reopen ↗': '重新打开 ↗',
        'replace variable': '替换变量',
        'reply to /help... (esc to minimize)': '回复 /help...（按 Esc 最小化）',
        'repo default': '仓库默认',
        'requested changes': '已请求修改',
        'requesting a one-time administrator (uac) elevation': '正在请求一次性管理员（UAC）权限提升',
        'required by your organization': '所在组织要求必填',
        'resets in <1m': '将在 1 分钟内重置',
        'resized browser window': '已调整浏览器窗口大小',
        'resizing browser window': '正在调整浏览器窗口大小',
        'resolve conflicts first': '请先解决冲突',
        'resolve conversation': '将对话标为已解决',
        'resource exhausted': '资源配额已耗尽',
        'restart sign-in': '重新开始登录',
        'restart to update': '重启以更新',
        'restore pane': '还原面板',
        'resume environment': '恢复环境',
        'resuming environment...': '正在恢复环境...',
        'retrieved console logs from browser': '已获取浏览器控制台日志',
        'retrieving browser pages': '正在获取浏览器页面',
        'retrieving console logs from browser': '正在获取浏览器控制台日志',
        'return to inbox': '返回收件箱',
        'reveal in finder': '在 Finder 中显示',
        'review contents': '检查内容',
        'review details': '查看详情',
        'rewinds the conversation only. files in this workspace stay as they are now.': '仅回退对话记录，当前工作区中的文件保持不变。',
        'run (unsandboxed)': '运行（非沙箱）',
        'run now': '立即运行',
        'run cleared': '已清除运行记录',
        'run in a new git worktree': '在新的 Git Worktree 中运行',
        'run in a new jj workspace or fig share': '在新的 JJ 工作区或 Fig 共享工作区中运行',
        'running command': '正在运行命令',
        'runs in a cloud environment': '在云端环境中运行',
        'runs on this machine': '在此设备上运行',
        'save & continue': '保存并继续',
        'save comment': '保存评论',
        'save variable': '保存变量',
        'save video': '保存视频',
        'schedule type': '定时类型',
        'scheduled task': '定时任务',
        'scheduled automation': '定时自动化任务',
        'scheduled automation is running now.': '定时自动化任务正在运行。',
        'scheduled run': '定时运行',
        'scheduled run is waiting for your input.': '定时运行正在等待你的输入。',
        'schedules and events.': '定时计划与触发事件。',
        'screenshot must be under 10 mb': '截图大小不能超过 10 MB',
        'scroll turns down': '向下滚动轮次',
        'scroll turns up': '向上滚动轮次',
        'scrollable table': '可滚动表格',
        'scrolled down in browser': '已在浏览器中向下滚动',
        'scrolled in browser': '已在浏览器中滚动',
        'scrolled up in browser': '已在浏览器中向上滚动',
        'scrolling down': '正在向下滚动',
        'scrolling down in browser': '正在浏览器中向下滚动',
        'scrolling in browser': '正在浏览器中滚动',
        'scrolling up in browser': '正在浏览器中向上滚动',
        'search conversations, commands, and code...': '搜索对话、命令和代码...',
        'search for files in the project...': '在项目中搜索文件...',
        'search messages...': '搜索消息...',
        'search or enter a url': '搜索或输入 URL',
        'search tabs, files and more': '搜索标签页、文件及更多内容',
        'search workspace files': '搜索工作区文件',
        'search workspace folders': '搜索工作区文件夹',
        'searched files': '已搜索文件',
        'searched for files': '已搜索文件',
        'searched web': '已搜索网页',
        'searching older messages': '正在搜索更早消息',
        'searching older messages...': '正在搜索更早消息...',
        'secret value': '密钥值',
        'see activity': '查看动态',
        'see more': '查看更多',
        'select abfs workspace (alpha)': '选择 ABFS 工作区（Alpha）',
        'select citc workspace': '选择 CitC 工作区',
        'select cog workspace': '选择 Cog 工作区',
        'select folder(s)': '选择文件夹',
        'select resource(s)': '选择资源',
        'select a model in the model selector': '请在模型选择器中选择模型',
        'select all in': '全选所在范围：',
        'select model, current': '选择模型，当前',
        'selected option in browser': '已在浏览器中选择选项',
        'selected element preview': '已选元素预览',
        'selected event types conflict with event_type in cel filter': '所选事件类型与 CEL 过滤条件中的 event_type 冲突',
        'selected region': '已选区域',
        'selecting option': '正在选择选项',
        'selecting option in browser': '正在浏览器中选择选项',
        'semantic searched': '已完成语义搜索',
        'semantic searching': '正在进行语义搜索',
        'send a message in the main conversation first to start a side question': '请先在主对话中发送一条消息，再发起侧边提问',
        'sending transcribed message...': '正在发送转写消息...',
        'sends after agent finishes working': '将在智能体完成当前工作后发送',
        'sends after background work finishes.': '将在后台任务完成后发送。',
        'settings ↗': '设置 ↗',
        'setup script': '初始化脚本',
        'show 1 earlier step': '显示更早的 1 个步骤',
        'show whitespace changes': '显示空白符变更',
        'show all resources': '显示全部资源',
        'show fewer resources': '收起部分资源',
        'show in file explorer': '在文件资源管理器中显示',
        'show in file manager': '在文件管理器中显示',
        'show in sidebar': '在侧边栏显示',
        'show link previews': '显示链接预览',
        'show matching messages list': '显示匹配消息列表',
        'show token': '显示令牌',
        'side panel preview': '侧边面板预览',
        'side question:': '侧边提问：',
        'sidecar disabled': '侧边组件已禁用',
        'sign in with sso': '使用 SSO 登录',
        'sign in needed': '需要登录',
        'sign in with a different account': '使用其他账户登录',
        'sign up for newsletters, tips and tricks, and other notifications about': '订阅产品动态、使用技巧与其他通知：',
        'signed in as': '当前已登录：',
        'simulated key press in browser': '已在浏览器中模拟按键',
        'simulating key press in browser': '正在浏览器中模拟按键',
        'skipped command': '已跳过命令',
        'snooze for 24 hours': '24 小时内不再提醒',
        'some non-image binary content was truncated.': '部分非图片二进制内容已被截断。',
        'something else (optional)': '其他原因（可选）',
        'sort and filter conversations': '排序和筛选对话',
        'stage and amend all changes into the current commit': '暂存并将全部更改合并到当前提交（Amend）',
        'stage and commit all changes': '暂存并提交全部更改',
        'start automation': '启动自动化任务',
        'start live chat': '开始实时对话',
        'start voice mode': '开启语音模式',
        'started during': '开始于',
        'started from': '发起自',
        'still connecting...': '仍在连接中...',
        'still running': '仍在运行',
        'stop recording': '停止录制',
        'stop recording and send': '停止录制并发送',
        'stop all agents': '停止全部智能体',
        'stream transport error': '流传输错误',
        'subagent cleared': '已清除子智能体',
        'subagent ended': '子智能体已结束',
        'subagent needs approval': '子智能体等待批准',
        'submit appeal': '提交申诉',
        'submit code': '提交授权码',
        'summarizing call...': '正在总结通话内容...',
        'switch branch': '切换分支',
        'switch ide workspace': '切换 IDE 工作区',
        'switch to dark mode': '切换到深色模式',
        'switch to light mode': '切换到浅色模式',
        'switch to rtl text direction': '切换为从右到左文本方向',
        'switch to default text direction': '切换为默认文本方向',
        'switching tabs': '正在切换标签页',
        'system ui': '系统界面',
        'table of contents': '目录',
        'taking screenshot': '正在截图',
        'task log': '任务日志',
        'telemetry is off for all conversations.': '所有对话均已关闭遥测统计。',
        'telemetry is turned off in settings': '设置中已关闭遥测统计',
        'telemetry will be disabled for this conversation; click to enable.': '此对话已关闭遥测统计，点击可开启。',
        'telemetry will be enabled for this conversation; click to disable.': '此对话已开启遥测统计，点击可关闭。',
        'terminal sandbox is not supported in this environment': '当前环境不支持终端沙箱',
        'text attachment': '文本附件',
        'text viewer': '文本查看器',
        'thanks for helping make gemini better! this is a critical part of evaluating and improving our models.': '感谢帮助我们改进 Gemini！这对评估和提升模型效果非常重要。',
        'the orchestrator\'s own planner': '主控模型（Orchestrator）自带规划器',
        'the agent has a question for you:': '智能体向你提问：',
        'the agent has questions for you:': '智能体有几个问题需要你确认：',
        'the browser subagent has been disabled by your administrator. contact your administrator to enable browser use.': '管理员已禁用浏览器子智能体，请联系管理员启用浏览器功能。',
        'the conversation was compacted to fit within the context window.': '对话已自动压缩以适应上下文窗口限制。',
        'the files below were changed by the agent and will be reverted, but other files may also be affected if your workspace changed for other reasons (e.g. a sync) in the meantime.': '以下由智能体修改的文件将被还原；如果期间工作区因其他原因（如同步）发生变更，其他文件也可能会受影响。',
        'the plugin marketplace is disabled by your organization.': '所在组织已禁用插件市场。',
        'the remote workspace is not running': '远程工作区未运行',
        'the skill is now available': '此技能现已可用',
        'this automation is currently stopped. events and stdout streams will appear here once started.': '此自动化任务当前已停止，启动后事件和标准输出流将显示在此处。',
        'this client was started with no custom flags.': '当前客户端未启用任何自定义开关。',
        'this file type is not currently supported in remote mode': '远程模式暂不支持预览此文件类型',
        'this page says': '此页面提示',
        'this server needs you to sign in before the agent can use its tools.': '智能体使用此服务器工具前需要你先登录。',
        'this setting is turned off for your account.': '你的账户已关闭此设置。',
        'this subagent was killed and can no longer be messaged.': '此子智能体已被终止，无法继续发送消息。',
        'thread reply': '话题回复',
        'timed out fetching the google drive file\'s title. the link was kept as-is.': '获取 Google 云端硬盘文件标题超时，已保留原始链接。',
        'to switch accounts, sign out in the': '如需切换账户，请先在以下位置退出登录：',
        'to use browser tools, you need to enable remote debugging:': '使用浏览器工具前需要先开启远程调试：',
        'turbo mode': '极速模式（Turbo）',
        'turned off by your admin': '已被管理员关闭',
        'type a message or attach an image to send': '输入消息或附带图片发送',
        'type a message to send': '输入要发送的消息',
        'type to search file contents': '输入以搜索文件内容',
        'typed into browser': '已在浏览器中输入',
        'typing into browser': '正在浏览器中输入',
        'typing your corp password here may trigger a password alert reset.': '在此输入公司密码可能会触发 Password Alert 重置提醒。',
        'ui plugin (sidepanel)': '界面插件（侧边栏面板）',
        'unable to load preview media.': '无法加载预览媒体。',
        'unarchive the main conversation to insert': '取消归档主对话后再插入',
        'unbalanced parentheses or brackets': '括号未成对闭合',
        'unclosed string literal': '字符串字面量未闭合',
        'unfold code block': '展开代码块',
        'unknown worktree': '未知 Worktree',
        'unknown edit': '未知编辑',
        'unknown execution error': '未知执行错误',
        'unknown file edit': '未知文件编辑',
        'unmute mic': '取消麦克风静音',
        'unpin tab': '取消固定标签页',
        'update anyway': '仍然更新',
        'upload to google drive': '上传到 Google 云端硬盘',
        'uploading to drive...': '正在上传到云端硬盘...',
        'use add mcp to browse the store, or add a custom server via the mcp config.': '点击“添加 MCP”浏览商店，或通过 MCP 配置文件添加自定义服务器。',
        'use business account': '使用企业账户',
        'use existing': '使用现有配置',
        'use global settings': '使用全局设置',
        'use google cloud project instead': '改用 Google Cloud 项目',
        'use regular expression (.*)': '使用正则表达式 (.*)',
        'used mcp tool': '已调用 MCP 工具',
        'used tool': '已调用工具',
        'useful for tasks that require file access across your full machine. the agent has full read and write access to all local files, but all proposed terminal commands require manual review and approval before running.': '适合需要访问整机文件的任务。智能体可读写本机所有文件，但所有终端命令在运行前仍需人工审批。',
        'user uploaded image': '用户上传的图片',
        'uses your local files and tools. schedules only.': '使用你的本地文件与工具（仅限按计划定时运行）。',
        'using browser': '正在使用浏览器',
        'using system default microphone': '正在使用系统默认麦克风',
        'valid until': '有效期至',
        'validated with github and stored in': '已通过 GitHub 验证并保存至',
        'validation timed out.': '校验超时。',
        'video attachment': '视频附件',
        'video player': '视频播放器',
        'videos must be at least 1 second long': '视频时长至少需 1 秒',
        'view branches': '查看分支',
        'view file': '查看文件',
        'view logs': '查看日志',
        'view stacked diff': '查看堆叠差异',
        'view plans': '查看方案',
        'viewing diff': '正在查看差异',
        'voice mode in progress': '语音模式进行中',
        'voice transcript': '语音转写',
        'waiting for approval to grant administrator access': '等待批准授予管理员权限',
        'waiting for attachments to finish uploading...': '正在等待附件上传完成...',
        'waiting for response... (esc to minimize)': '等待回复中...（按 Esc 最小化）',
        'waiting for your approval': '等待你的批准',
        'waiting for your input': '等待你的输入',
        'warm and approachable': '亲切自然',
        'warm and engaging': '生动热情',
        'we\'ll keep waiting, or you can open it directly in a new tab.': '我们将继续等待，你也可以直接在新标签页中打开。',
        'websocket rpc error': 'WebSocket RPC 错误',
        'weekly limit': '每周限额',
        'what should this agent accomplish?': '这个智能体需要完成什么任务？',
        'work in google3. create conversations in new and existing workspaces.': '在 Google3 中工作，可在新建或现有工作区发起对话。',
        'work in a citc workspace.': '在 CitC 工作区中工作。',
        'work in a cog workspace.': '在 Cog 工作区中工作。',
        'work in an abfs workspace.': '在 ABFS 工作区中工作。',
        'worker execution error': '执行节点出错',
        'working directory:': '工作目录：',
        'working copy': '工作副本',
        'workspace + worktree': '工作区 + Worktree',
        'workspace > restore to snapshot': '工作区 > 恢复到快照',
        'workspace uri not found': '未找到工作区 URI',
        'workspaces are not available for this project': '当前项目不支持工作区功能',
        'worktree branch': 'Worktree 分支',
        'worktree branches': 'Worktree 分支',
        'worktrees are available for git repositories': '仅 Git 仓库支持 Worktree',
        'worktrees are not available for this project': '当前项目不支持 Worktree',
        'write a message': '写消息',
        'yes, allow for this conversation': '是，仅在当前对话允许',
        'yes, and always allow': '是，并始终允许',
        'yes, and always allow in this conversation': '是，并在当前对话始终允许',
        'yes, save rule globally': '是，保存为全局规则',
        'yes, save rule in this conversation': '是，仅在当前对话保存规则',
        'you are logged in using application default credentials (adc). to log out, undo any changes to ~/.gemini/config/config.json (or unset agy_adc_auth if launched from terminal) and restart the application.': '当前正使用应用默认凭据（ADC）登录。如需退出，请还原 ~/.gemini/config/config.json 的改动（或取消 AGY_ADC_AUTH 环境变量）后重启应用。',
        'you are logged in using environment credentials and cannot sign out from the application.': '当前使用环境变量凭据登录，无法在应用内直接退出登录。',
        'you can change this in': '你可以在以下位置更改：',
        'you cannot sign out from remote control. please sign out on your local application.': '无法在远程控制中退出登录，请在本地应用中操作。',
        'you don\'t have access to this google drive file, so its title couldn\'t be added. the link was kept as-is.': '你没有此 Google 云端硬盘文件的访问权限，无法获取标题，已保留原始链接。',
        'you have a conversation in progress. updating will cancel it and you\'ll need to manually restart it.': '当前仍有对话在进行中，更新将会中断该对话并需要手动重启。',
        'you have a conversation in progress. updating will interrupt it, and it will automatically resume once the update completes.': '当前仍有对话在进行中，更新会暂时中断它并在更新完成后自动恢复。',
        'you\'re all caught up': '已全部处理完毕',
        'you\'re viewing a blank page': '正在查看空白页',
        'you\'re viewing a local or shared file': '正在查看本地或共享文件',
        'your ai credits balance is too low to continue.': '你的 AI 额度余额不足，无法继续。',
        'your remote setting': '你的远程端设置',
        'your this computer setting': '你的本机设置',
        'your connection to this site is not fully secure': '你与此网站的连接不完全安全',
        'your connection to this site is not secure': '你与此网站的连接不安全',
        'zip attachment': 'ZIP 压缩包附件'
    };

    const ACTION_DICT = Object.assign({}, EXACT_DICT);

    function translateActionName(action) {
        const key = normalizeKey(action).toLowerCase();
        if (Object.prototype.hasOwnProperty.call(ACTION_DICT, key)) {
            return ACTION_DICT[key];
        }
        return action.trim();
    }

    const EFFORT_SUBMENU_DICT = {
        minimal: '极低（Minimal）',
        low: '低（Low）',
        medium: '中（Medium）',
        high: '高（High）',
        'extra high': '极高（Extra High）',
        extra: '极高（Extra）',
        max: '最高（Max）'
    };

    function translateDuration(text) {
        return text
            .replace(/,\s*/g, ' ')
            .replace(/\bless than (?:a|1) minute\b/gi, '不到 1 分钟')
            .replace(/<1m\b/gi, '不到 1 分钟')
            .replace(/\b(\d+)\s+days?\b/gi, '$1 天')
            .replace(/\b(\d+)\s+hours?\b/gi, '$1 小时')
            .replace(/\b(\d+)\s+minutes?\b/gi, '$1 分钟')
            .replace(/\b(\d+)\s+seconds?\b/gi, '$1 秒')
            .replace(/\b(\d+)\s+weeks?\b/gi, '$1 周')
            .replace(/\b(\d+)\s+months?\b/gi, '$1 个月')
            .replace(/\b(\d+)\s+years?\b/gi, '$1 年')
            .replace(/\b(\d+)d\b/gi, '$1 天')
            .replace(/\b(\d+)h\b/gi, '$1 小时')
            .replace(/\b(\d+)m\b/gi, '$1 分钟')
            .replace(/\b(\d+)s\b/gi, '$1 秒')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function translateQuotaWindow(raw, leadingSpace = false) {
        const lower = String(raw || '').trim().toLowerCase();
        let label = raw;
        if (lower === 'weekly') {
            label = '本周';
        } else if (lower === 'daily') {
            label = '每日';
        } else if (lower === '5-hour' || lower === 'five-hour' || lower === 'five hour') {
            label = '5 小时';
        } else {
            const match = lower.match(/^(\d+)(?:-hour|h|-day|d|-minute|m|-second|s)$/);
            if (match) {
                const n = match[1];
                if (lower.endsWith('hour') || lower.endsWith('h')) {
                    label = `${n} 小时`;
                } else if (lower.endsWith('day') || lower.endsWith('d')) {
                    label = `${n} 天`;
                } else if (lower.endsWith('minute') || lower.endsWith('m')) {
                    label = `${n} 分钟`;
                } else if (lower.endsWith('second') || lower.endsWith('s')) {
                    label = `${n} 秒`;
                }
            }
        }
        if (leadingSpace && /^\d/.test(label)) {
            return ` ${label}`;
        }
        return label;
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
            pattern: /^You have used some of your (weekly|daily|\d+-hour|five[- ]hour) limit,\s*it will (fully )?refresh in (.+?)\.$/i,
            replace: (match, win, fully, dur) => `已使用部分${translateQuotaWindow(win, true)}配额，将在 ${translateDuration(dur)} 后${fully ? '完全' : ''}刷新。`
        },
        {
            pattern: /^You have hit your (weekly|daily|\d+-hour|five[- ]hour) limit,\s*it (?:will (?:fully )?refresh|refreshes) in (.+?)\.\s*If on a supported paid plan,\s*you can use AI credits in the interim or upgrade to a higher tier\.$/i,
            replace: (match, win, dur) => `已达到${translateQuotaWindow(win, true)}配额上限，将在 ${translateDuration(dur)} 后刷新。若为受支持的付费套餐，期间可使用 AI 额度或升级至更高套餐。`
        },
        {
            pattern: /^You have hit your (weekly|daily|\d+-hour|five[- ]hour) limit,\s*it (?:will (?:fully )?refresh|refreshes) in (.+?)\.\s*If on a supported paid plan,\s*you can use AI credits in the interim\.$/i,
            replace: (match, win, dur) => `已达到${translateQuotaWindow(win, true)}配额上限，将在 ${translateDuration(dur)} 后刷新。若为受支持的付费套餐，期间可使用 AI 额度。`
        },
        {
            pattern: /^You have hit your (weekly|daily|\d+-hour|five[- ]hour) limit,\s*the (weekly|daily|\d+-hour|five[- ]hour) limit does not currently apply\.\s*Your (weekly|daily|\d+-hour|five[- ]hour) limit will (?:fully )?refresh in (.+?)\.$/i,
            replace: (match, hitWin, otherWin, refreshWin, dur) => `已达到${translateQuotaWindow(hitWin, true)}配额上限，${translateQuotaWindow(otherWin, false)}配额暂不适用。你的${translateQuotaWindow(refreshWin, true)}配额将在 ${translateDuration(dur)} 后完全刷新。`
        },
        {
            pattern: /^You have hit your (weekly|daily|\d+-hour|five[- ]hour) limit,\s*the (weekly|daily|\d+-hour|five[- ]hour) limit does not currently apply\.$/i,
            replace: (match, hitWin, otherWin) => `已达到${translateQuotaWindow(hitWin, true)}配额上限，${translateQuotaWindow(otherWin, false)}配额暂不适用。`
        },
        {
            pattern: /^You have hit your (weekly|daily|\d+-hour|five[- ]hour) limit,\s*it (?:will (?:fully )?refresh|refreshes) in (.+?)\.$/i,
            replace: (match, win, dur) => `已达到${translateQuotaWindow(win, true)}配额上限，将在 ${translateDuration(dur)} 后刷新。`
        },
        {
            pattern: /^You (?:have not|haven't) used any of your (weekly|daily|\d+-hour|five[- ]hour) limit\.?$/i,
            replace: (match, win) => `尚未使用${translateQuotaWindow(win, true)}配额。`
        },
        {
            pattern: /^You have used all of your (weekly|daily|\d+-hour|five[- ]hour) limit,\s*it (?:will (?:fully )?refresh|refreshes) in (.+?)\.$/i,
            replace: (match, win, dur) => `已用完${translateQuotaWindow(win, true)}配额，将在 ${translateDuration(dur)} 后刷新。`
        },
        {
            pattern: /^(Daily|Weekly|\d+[smhd])\s+limit,\s*resets in (.+)$/i,
            replace: (match, win, dur) => `${translateQuotaWindow(win, false)}限额，${translateDuration(dur)}后重置`
        },
        {
            pattern: /^(\d+[smhd])\s+limit$/i,
            replace: (match, win) => `${translateQuotaWindow(win, false)}限额`
        },
        {
            pattern: /^Resets in (.+)$/i,
            replace: (match, dur) => `${translateDuration(dur)}后重置`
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
        },
        {
            pattern: /^(\d+)\s+days?$/i,
            replace: (match, n) => `${n} 天`
        },
        {
            pattern: /^(\d+(?:\.\d+)?)x playback speed$/i,
            replace: (match, speed) => `${speed} 倍播放速度`
        },
        {
            pattern: /^(\d+)\s+drafts?$/i,
            replace: (match, n) => `${n} 条草稿`
        },
        {
            pattern: /^Welcome to (.+?)!$/i,
            replace: (match, target) => `欢迎使用 ${target}！`
        },
        {
            pattern: /^Hello,\s*(.+?)!$/i,
            replace: (match, user) => `你好，${user}！`
        },
        {
            pattern: /^Help us improve (.+?)\.$/i,
            replace: (match, product) => `帮助我们改进 ${product}。`
        },
        {
            pattern: /^Agent:\s*(.+)$/i,
            replace: (match, name) => `智能体：${name}`
        },
        {
            pattern: /^Task\s+"(.+)"$/i,
            replace: (match, name) => `任务“${name}”`
        },
        {
            pattern: /^Plugin:\s*(.+)$/i,
            replace: (match, name) => `插件：${name}`
        },
        {
            pattern: /^Environment:\s*(.+)$/i,
            replace: (match, name) => `环境：${name}`
        },
        {
            pattern: /^You:\s*(.+)$/i,
            replace: (match, content) => `你：${content}`
        },
        {
            pattern: /^Thread:\s*(.+)$/i,
            replace: (match, name) => `话题：${name}`
        },
        {
            pattern: /^Thread\s+(.+)$/i,
            replace: (match, name) => `话题 ${name}`
        },
        {
            pattern: /^Your quota for (.+?) has been reached\. Switch to another available model to continue\.$/i,
            replace: (match, model) => `你的 ${model} 配额已用完。请切换到其他可用模型继续。`
        },
        {
            pattern: /^Your quota for (.+?) has been reached\.$/i,
            replace: (match, model) => `你的 ${model} 配额已用完。`
        },
        {
            pattern: /^Your quota for (.+?) will reset on (.+?)\. Switch to another available model to continue\.$/i,
            replace: (match, model, when) => `你的 ${model} 配额将于 ${when} 重置。请切换到其他可用模型继续。`
        },
        {
            pattern: /^Your quota for (.+?) resets in (.+?)\.$/i,
            replace: (match, model, dur) => `你的 ${model} 配额将在 ${translateDuration(dur)} 后重置。`
        },
        {
            pattern: /^Your quota for (.+?) resets (.+?)\.$/i,
            replace: (match, model, when) => `你的 ${model} 配额重置时间：${translateDuration(when)}。`
        },
        {
            pattern: /^Your plan's baseline quota will refresh on (.+?)\.$/i,
            replace: (match, when) => `当前套餐的基础配额将于 ${when} 刷新。`
        },
        {
            pattern: /^You need (.+?) AI Credits to send messages\. To continue using (.+?) now, purchase more AI Credits\.$/i,
            replace: (match, credits, product) => `发送消息需要 ${credits} AI 额度。如需立即继续使用 ${product}，请购买更多 AI 额度。`
        },
        {
            pattern: /^Credentials expire in (.+?)\. Refresh credentials to keep this automation running$/i,
            replace: (match, dur) => `凭据将在 ${translateDuration(dur)} 后过期，请刷新凭据以保证该自动化任务继续运行`
        },
        {
            pattern: /^Working\s*[·•]\s*(\d+)s$/i,
            replace: (match, s) => `运行中 · ${s} 秒`
        },
        {
            pattern: /^Thinking \((\d+)s\)\.\.\.$/i,
            replace: (match, s) => `思考中（${s} 秒）...`
        },
        {
            pattern: /^Thought for (\d+)h\s*(\d+)m$/i,
            replace: (match, h, m) => `已思考 ${h} 小时 ${m} 分`
        },
        {
            pattern: /^Thought for (\d+)m\s*(\d+)s$/i,
            replace: (match, m, s) => `已思考 ${m} 分 ${s} 秒`
        },
        {
            pattern: /^Thought for (\d+)s$/i,
            replace: (match, s) => `已思考 ${s} 秒`
        },
        {
            pattern: /^Thought for (\d+)m$/i,
            replace: (match, m) => `已思考 ${m} 分钟`
        },
        {
            pattern: /^Question (\d+) of (\d+)$/i,
            replace: (match, cur, total) => `第 ${cur} / ${total} 题`
        },
        {
            pattern: /^Show (\d+) earlier steps?$/i,
            replace: (match, n) => `显示更早的 ${n} 个步骤`
        },
        {
            pattern: /^Show (\d+) More$/i,
            replace: (match, n) => `再显示 ${n} 项`
        },
        {
            pattern: /^See (\d+) more\s+(.+)$/i,
            replace: (match, n, thing) => `查看另外 ${n} 个${translateActionName(thing)}`
        },
        {
            pattern: /^See (\d+) more$/i,
            replace: (match, n) => `查看另外 ${n} 项`
        },
        {
            pattern: /^Sort and filter conversations \((\d+) active\)$/i,
            replace: (match, n) => `排序和筛选对话（${n} 个活跃）`
        },
        {
            pattern: /^Showing first (\d+) references$/i,
            replace: (match, n) => `显示前 ${n} 条引用`
        },
        {
            pattern: /^Showing latest (\d+) browser steps$/i,
            replace: (match, n) => `显示最近 ${n} 步浏览器操作`
        },
        {
            pattern: /^Marked (\d+) conversations? as read$/i,
            replace: (match, n) => `已将 ${n} 个对话标记为已读`
        },
        {
            pattern: /^Downloads,\s*(\d+)% complete$/i,
            replace: (match, pct) => `下载进度：${pct}%`
        },
        {
            pattern: /^Waiting for command completion \(up to (\d+) seconds\)$/i,
            replace: (match, sec) => `等待命令执行完成（最多 ${sec} 秒）`
        },
        {
            pattern: /^Model unavailable,\s*retrying in (\d+)s(.*)$/i,
            replace: (match, sec, rest) => `模型暂不可用，${sec} 秒后重试${rest || ''}`
        },
        {
            pattern: /^Model unavailable,\s*retrying(.*)$/i,
            replace: (match, rest) => `模型暂不可用，正在重试${rest || ''}`
        },
        {
            pattern: /^Retrying transcription \(attempt (\d+)\)\.\.\.$/i,
            replace: (match, n) => `正在重试语音转写（第 ${n} 次尝试）...`
        },
        {
            pattern: /^Exited with code (-?\d+)\.$/i,
            replace: (match, code) => `已退出，退出码 ${code}。`
        },
        {
            pattern: /^Process exited with code (-?\d+)\.$/i,
            replace: (match, code) => `进程已退出，退出码 ${code}。`
        },
        {
            pattern: /^Terminal process (.+?) exited with non-zero code (-?\d+)$/i,
            replace: (match, proc, code) => `终端进程 ${proc} 异常退出（退出码 ${code}）`
        },
        {
            pattern: /^(\d+) accounts?$/i,
            replace: (match, n) => `${n} 个账户`
        },
        {
            pattern: /^(\d+) attachment\(s\)$/i,
            replace: (match, n) => `${n} 个附件`
        },
        {
            pattern: /^(\d+) background tasks?$/i,
            replace: (match, n) => `${n} 个后台任务`
        },
        {
            pattern: /^(\d+) browser steps?$/i,
            replace: (match, n) => `${n} 步浏览器操作`
        },
        {
            pattern: /^(\d+) chunks?$/i,
            replace: (match, n) => `${n} 个分段`
        },
        {
            pattern: /^(\d+) comments?$/i,
            replace: (match, n) => `${n} 条评论`
        },
        {
            pattern: /^(\d+) hidden hosts?$/i,
            replace: (match, n) => `${n} 个已隐藏主机`
        },
        {
            pattern: /^(\d+) models? selected$/i,
            replace: (match, n) => `已选择 ${n} 个模型`
        },
        {
            pattern: /^(\d+) notebook cells?$/i,
            replace: (match, n) => `${n} 个 Notebook 单元格`
        },
        {
            pattern: /^(\d+) repl(?:y|ies)$/i,
            replace: (match, n) => `${n} 条回复`
        },
        {
            pattern: /^(\d+) subagents?$/i,
            replace: (match, n) => `${n} 个子智能体`
        },
        {
            pattern: /^(\d+) tools?$/i,
            replace: (match, n) => `${n} 个工具`
        },
        {
            pattern: /^(\d+) waiting on you$/i,
            replace: (match, n) => `${n} 项等待你处理`
        },
        {
            pattern: /^(\d+) settings?$/i,
            replace: (match, n) => `${n} 项设置`
        },
        {
            pattern: /^(\d+) added$/i,
            replace: (match, n) => `已添加 ${n} 项`
        },
        {
            pattern: /^(\d+) installed$/i,
            replace: (match, n) => `已安装 ${n} 项`
        },
        {
            pattern: /^(\d+) failed$/i,
            replace: (match, n) => `${n} 项失败`
        },
        {
            pattern: /^(\d+) skipped$/i,
            replace: (match, n) => `已跳过 ${n} 项`
        },
        {
            pattern: /^(\d+) excluded$/i,
            replace: (match, n) => `已排除 ${n} 项`
        },
        {
            pattern: /^(\d+) more$/i,
            replace: (match, n) => `另外 ${n} 项`
        },
        {
            pattern: /^Where the agent runs,\s*current:\s*(.+)$/i,
            replace: (match, val) => `智能体运行环境，当前：${translateActionName(val)}`
        },
        {
            pattern: /^System default \((.+)\)$/i,
            replace: (match, val) => `系统默认（${val}）`
        },
        {
            pattern: /^Automatically create a new (.+?) workspace when the conversation starts$/i,
            replace: (match, vcs) => `开始对话时自动创建新的 ${vcs} 工作区`
        },
        {
            pattern: /^Compare responses from (\d+) models side-by-side to find the best result\.$/i,
            replace: (match, n) => `并排对比 ${n} 个模型的回复，选出最佳结果。`
        },
        {
            pattern: /^Are you sure you want to delete the hook "(.+)"\?$/i,
            replace: (match, name) => `确定要删除钩子“${name}”吗？`
        },
        {
            pattern: /^Recording shortcut for (.+?)\. Press keys to bind, Enter to save, Escape to cancel\.$/i,
            replace: (match, action) => `正在为“${translateActionName(action)}”录制快捷键。请按下组合键，按 Enter 保存，按 Esc 取消。`
        },
        {
            pattern: /^Conflicts with "(.+)" \((.+)\)$/i,
            replace: (match, action, scope) => `与“${translateActionName(action)}”冲突（${scope}）`
        },
        {
            pattern: /^Conflicts with your configured Ask permission:\s*(.+)$/i,
            replace: (match, rule) => `与你配置的“询问确认”权限规则冲突：${rule}`
        },
        {
            pattern: /^No MCP servers found for "(.+)"$/i,
            replace: (match, q) => `未找到与“${q}”匹配的 MCP 服务器`
        },
        {
            pattern: /^No apps found for "(.+)"\.$/i,
            replace: (match, q) => `未找到与“${q}”匹配的应用。`
        },
        {
            pattern: /^No plugins found for "(.+)"\.$/i,
            replace: (match, q) => `未找到与“${q}”匹配的插件。`
        },
        {
            pattern: /^No connectors match "(.+)"$/i,
            replace: (match, q) => `没有连接器匹配“${q}”`
        },
        {
            pattern: /^No matching languages for "(.+)"$/i,
            replace: (match, q) => `没有与“${q}”匹配的语言`
        },
        {
            pattern: /^No settings match (.+)$/i,
            replace: (match, q) => `没有与 ${q} 匹配的设置`
        },
        {
            pattern: /^Search for "(.+)" in the Marketplace$/i,
            replace: (match, q) => `在插件市场中搜索“${q}”`
        },
        {
            pattern: /^The (.+?) MCP server requires configuration parameters before it can be started\.$/i,
            replace: (match, name) => `MCP 服务器 ${name} 需要配置参数后才能启动。`
        },
        {
            pattern: /^MCP server (.+?) requires authentication$/i,
            replace: (match, name) => `MCP 服务器 ${name} 需要身份验证`
        },
        {
            pattern: /^MCP server (.+?) requires authentication: sign in to "(.+?)" in the Accounts section of plugin "(.+?)"$/i,
            replace: (match, srv, prov, plugin) => `MCP 服务器 ${srv} 需要身份验证：请在插件“${plugin}”的“账户”部分登录“${prov}”`
        },
        {
            pattern: /^Account this MCP server uses:\s*(.+)$/i,
            replace: (match, acc) => `此 MCP 服务器使用的账户：${acc}`
        },
        {
            pattern: /^All tools in this MCP server \((.+?) tokens\) exceeded the customization budget and were excluded from context\.$/i,
            replace: (match, tokens) => `此 MCP 服务器中的全部工具（${tokens} tokens）超出了自定义配置预算，已从上下文中排除。`
        },
        {
            pattern: /^Exceeded the customization token budget \((.+?) tokens\) and was excluded from context\.$/i,
            replace: (match, tokens) => `已超出自定义配置 token 预算（${tokens} tokens），已从上下文中排除。`
        },
        {
            pattern: /^Exceeded the rules token budget\. Full rule content \((.+?) tokens\) was replaced with a lightweight file-path pointer in context\.$/i,
            replace: (match, tokens) => `已超出规则 token 预算，完整规则内容（${tokens} tokens）在上下文中已替换为轻量文件路径引用。`
        },
        {
            pattern: /^(.+?) needs you to sign in before it can be used\.$/i,
            replace: (match, target) => `${target} 需要你先登录才能使用。`
        },
        {
            pattern: /^Sign in to use (.+?)!$/i,
            replace: (match, target) => `登录后即可使用 ${target}！`
        },
        {
            pattern: /^Sign in to (.+?) remotely$/i,
            replace: (match, target) => `远程登录 ${target}`
        },
        {
            pattern: /^Sign in to (.+)$/i,
            replace: (match, target) => `登录 ${target}`
        },
        {
            pattern: /^Signed in:\s*(.+)$/i,
            replace: (match, acc) => `已登录：${acc}`
        },
        {
            pattern: /^You're signing in on (.+?)\. Your sign-in stays on that machine\.$/i,
            replace: (match, host) => `你正在 ${host} 上登录。登录状态仅保留在该设备上。`
        },
        {
            pattern: /^Sign-ins to (.+?) are kept in the cloud with your account\.$/i,
            replace: (match, target) => `${target} 的登录状态将随你的账号保存在云端。`
        },
        {
            pattern: /^Connecting to (.+?)\.\.\.$/i,
            replace: (match, target) => `正在连接到 ${target}...`
        },
        {
            pattern: /^Connected to (.+)$/i,
            replace: (match, target) => `已连接到 ${target}`
        },
        {
            pattern: /^Couldn't connect to (.+)$/i,
            replace: (match, target) => `无法连接到 ${target}`
        },
        {
            pattern: /^Delete cookies for (.+)$/i,
            replace: (match, site) => `删除 ${site} 的 Cookie`
        },
        {
            pattern: /^Deleted cookies for (.+)$/i,
            replace: (match, site) => `已删除 ${site} 的 Cookie`
        },
        {
            pattern: /^The folder "(.+?)" does not exist\. Would you like to create it\?$/i,
            replace: (match, dir) => `文件夹“${dir}”不存在，是否创建？`
        },
        {
            pattern: /^Can't create this path — "(.+?)" is a file, not a folder\.$/i,
            replace: (match, p) => `无法创建此路径：“${p}”是一个文件。`
        },
        {
            pattern: /^No server is listening on port (\d+) inside the remote workspace\. Start it, or ask the agent to, then retry\.$/i,
            replace: (match, port) => `远程工作区中的端口 ${port} 暂未有服务监听。请先启动服务或让智能体启动后再重试。`
        },
        {
            pattern: /^Nothing is running on port (\d+)$/i,
            replace: (match, port) => `端口 ${port} 上没有正在运行的服务`
        },
        {
            pattern: /^The preview did not respond on port (\d+)\.$/i,
            replace: (match, port) => `端口 ${port} 的预览服务未响应。`
        },
        {
            pattern: /^The browser blocked the download of (.+)$/i,
            replace: (match, target) => `浏览器已拦截下载：${target}`
        },
        {
            pattern: /^(.+?) refused to connect\.$/i,
            replace: (match, host) => `${host} 拒绝连接。`
        },
        {
            pattern: /^(.+?) took too long to respond\.$/i,
            replace: (match, host) => `${host} 响应时间过长。`
        },
        {
            pattern: /^(.+?) could not find the requested page\.$/i,
            replace: (match, host) => `${host} 找不到请求的页面。`
        },
        {
            pattern: /^(.+?) is currently unable to handle this request\.$/i,
            replace: (match, host) => `${host} 当前无法处理此请求。`
        },
        {
            pattern: /^(.+?) is read-only$/i,
            replace: (match, target) => `${target} 为只读`
        },
        {
            pattern: /^Low contrast ratio \((.+?):1\)\. Text may be hard to read\.$/i,
            replace: (match, ratio) => `对比度较低（${ratio}:1），文字可能较难辨认。`
        },
        {
            pattern: /^File exceeds the (\d+)MB display limit \((\d+(?:\.\d+)?)MB\), so it can't be opened or downloaded here\.$/i,
            replace: (match, limit, size) => `文件超出 ${limit}MB 显示上限（实际 ${size}MB），无法在此打开或下载。`
        },
        {
            pattern: /^Recording exceeds 15MB limit \((.+?)MB\)$/i,
            replace: (match, size) => `录音超出 15MB 上限（当前 ${size}MB）`
        },
        {
            pattern: /^Failed to compress image to fit within (\d+)MB$/i,
            replace: (match, limit) => `压缩图片至 ${limit}MB 以内失败`
        },
        {
            pattern: /^(\d+) folders? in this project could not be loaded because their locations are invalid\.$/i,
            replace: (match, n) => `此项目中有 ${n} 个文件夹位置无效，无法加载。`
        },
        {
            pattern: /^Branch (.+?) no longer exists$/i,
            replace: (match, branch) => `分支 ${branch} 已不存在`
        },
        {
            pattern: /^Detached at (.+)$/i,
            replace: (match, ref) => `分离头指针位于 ${ref}`
        },
        {
            pattern: /^Amended commit on (.+?)\.$/i,
            replace: (match, branch) => `已在 ${branch} 修补提交。`
        },
        {
            pattern: /^Forked from (.+)$/i,
            replace: (match, src) => `分叉自 ${src}`
        },
        {
            pattern: /^Used MCP tool:\s*(.+)$/i,
            replace: (match, tool) => `已调用 MCP 工具：${tool}`
        },
        {
            pattern: /^Used tool:\s*(.+)$/i,
            replace: (match, tool) => `已调用工具：${tool}`
        },
        {
            pattern: /^Ran command:\s*`(.+)`$/i,
            replace: (match, cmd) => `已运行命令：\`${cmd}\``
        },
        {
            pattern: /^Wants to run:\s*(.+)$/i,
            replace: (match, cmd) => `请求运行：${cmd}`
        },
        {
            pattern: /^Typed '(.+)' in Browser$/i,
            replace: (match, txt) => `已在浏览器输入 '${txt}'`
        },
        {
            pattern: /^Typing '(.+)' in Browser$/i,
            replace: (match, txt) => `正在浏览器输入 '${txt}'`
        },
        {
            pattern: /^Started voice chat\s*[·•]\s*(.+)$/i,
            replace: (match, detail) => `已开始语音对话 · ${detail}`
        },
        {
            pattern: /^Stopped voice chat\s*[·•]\s*(.+)$/i,
            replace: (match, detail) => `已结束语音对话 · ${detail}`
        },
        {
            pattern: /^Line (\d+)\s*→\s*(\d+)$/i,
            replace: (match, a, b) => `第 ${a} → ${b} 行`
        },
        {
            pattern: /^Line (\d+)$/i,
            replace: (match, n) => `第 ${n} 行`
        },
        {
            pattern: /^Fold lines (\d+)-(\d+)$/i,
            replace: (match, a, b) => `折叠第 ${a}-${b} 行`
        },
        {
            pattern: /^Unfold lines (\d+)-(\d+)$/i,
            replace: (match, a, b) => `展开第 ${a}-${b} 行`
        },
        {
            pattern: /^Go to page (\d+)$/i,
            replace: (match, p) => `跳转到第 ${p} 页`
        },
        {
            pattern: /^Comment on page (\d+)$/i,
            replace: (match, p) => `第 ${p} 页上的评论`
        },
        {
            pattern: /^Search match on page (\d+)$/i,
            replace: (match, p) => `第 ${p} 页的搜索匹配`
        },
        {
            pattern: /^Page (\d+) failed to load$/i,
            replace: (match, p) => `第 ${p} 页加载失败`
        },
        {
            pattern: /^Open image (\d+) of (\d+)$/i,
            replace: (match, cur, total) => `打开第 ${cur} / ${total} 张图片`
        },
        {
            pattern: /^Select at least (\d+) items?$/i,
            replace: (match, n) => `请至少选择 ${n} 项`
        },
        {
            pattern: /^Select at most (\d+) items?$/i,
            replace: (match, n) => `最多只能选择 ${n} 项`
        },
        {
            pattern: /^Maximum length is (\d+)$/i,
            replace: (match, n) => `最大长度为 ${n}`
        },
        {
            pattern: /^Minimum length is (\d+)$/i,
            replace: (match, n) => `最小长度为 ${n}`
        },
        {
            pattern: /^Maximum value is (-?\d+(?:\.\d+)?)$/i,
            replace: (match, n) => `最大值为 ${n}`
        },
        {
            pattern: /^Minimum value is (-?\d+(?:\.\d+)?)$/i,
            replace: (match, n) => `最小值为 ${n}`
        },
        {
            pattern: /^Allow (.+?) to (.+?)\?$/i,
            replace: (match, who, what) => `是否允许 ${who} ${what}？`
        },
        {
            pattern: /^Save rule to always allow (.+?)\?$/i,
            replace: (match, target) => `是否保存规则以始终允许 ${target}？`
        },
        {
            pattern: /^Review permissions for (.+)$/i,
            replace: (match, target) => `检查 ${target} 的权限`
        },
        {
            pattern: /^Review (.+?) before installing$/i,
            replace: (match, target) => `安装前请检查 ${target}`
        },
        {
            pattern: /^Requires manual confirmation:\s*(.+)$/i,
            replace: (match, detail) => `需要人工确认：${detail}`
        },
        {
            pattern: /^Stop (\d+) selected$/i,
            replace: (match, n) => `停止选中的 ${n} 项`
        },
        {
            pattern: /^Copied link to (.+)$/i,
            replace: (match, target) => `已复制 ${target} 的链接`
        },
        {
            pattern: /^Copy link to (.+)$/i,
            replace: (match, target) => `复制 ${target} 的链接`
        },
        {
            pattern: /^Open conversation ([0-9a-f-]{8,})$/i,
            replace: (match, id) => `打开对话 ${id}`
        },
        {
            pattern: /^Open URL in system browser:\s*(.+)$/i,
            replace: (match, url) => `在系统浏览器中打开链接：${url}`
        },
        {
            pattern: /^Open Google Chrome on (.+?)\.$/i,
            replace: (match, host) => `在 ${host} 上打开 Google Chrome。`
        },
        {
            pattern: /^This window's agents, files, and terminals are on (.+?)\.$/i,
            replace: (match, host) => `当前窗口的智能体、文件和终端均运行在 ${host} 上。`
        },
        {
            pattern: /^(.+?) color picker$/i,
            replace: (match, name) => `${translateActionName(name)}颜色选择器`
        },
        {
            pattern: /^Select (.+?) Theme$/i,
            replace: (match, name) => `选择 ${name} 主题`
        },
        {
            pattern: /^Build with (.+?) Plugins$/i,
            replace: (match, vendor) => `Build with ${vendor} 插件`
        },
        {
            pattern: /^Agent finished:\s*(.+)$/i,
            replace: (match, name) => `智能体已完成：${name}`
        },
        {
            pattern: /^You reacted with (.+)$/i,
            replace: (match, emoji) => `你回应了 ${emoji}`
        },
        {
            pattern: /^Move to Group:\s*(.+)$/i,
            replace: (match, group) => `移动到分组：${group}`
        },
        {
            pattern: /^More actions for (.+)$/i,
            replace: (match, target) => `${target} 的更多操作`
        },
        {
            pattern: /^More options for (.+)$/i,
            replace: (match, target) => `${target} 的更多选项`
        },
        {
            pattern: /^Open (.+?) settings$/i,
            replace: (match, target) => `打开${translateActionName(target)}设置`
        },
        {
            pattern: /^Reset (.+?) to default$/i,
            replace: (match, target) => `将${translateActionName(target)}恢复默认`
        },
        {
            pattern: /^Hid (.+?) from sidebar$/i,
            replace: (match, target) => `已从侧边栏隐藏 ${target}`
        },
        {
            pattern: /^Remove (.+?) from Recent$/i,
            replace: (match, target) => `从最近记录中移除 ${target}`
        },
        {
            pattern: /^Removed (.+?) from Recent$/i,
            replace: (match, target) => `已从最近记录中移除 ${target}`
        },
        {
            pattern: /^Remove (.+?) from list$/i,
            replace: (match, target) => `从列表中移除 ${target}`
        },
        {
            pattern: /^Show (.+?) in folder$/i,
            replace: (match, target) => `在文件夹中显示 ${target}`
        },
        {
            pattern: /^Show (.+?) in the list again$/i,
            replace: (match, target) => `在列表中重新显示 ${target}`
        },
        {
            pattern: /^Showing (.+?) again$/i,
            replace: (match, target) => `已重新显示 ${target}`
        },
        {
            pattern: /^Failed to (.+?):\s*(.+)$/i,
            replace: (match, act, err) => `${translateActionName(act)}失败：${err}`
        },
        {
            pattern: /^Error (.+?):\s*(.+)$/i,
            replace: (match, act, err) => `${translateActionName(act)}出错：${err}`
        },
        {
            pattern: /^Could not (.+?):\s*(.+)$/i,
            replace: (match, act, err) => `无法 ${act}：${err}`
        },
        {
            pattern: /^Couldn't (.+?):\s*(.+)$/i,
            replace: (match, act, err) => `无法 ${act}：${err}`
        },
        {
            pattern: /^Loading (.+)\.\.\.$/i,
            replace: (match, target) => `正在加载 ${translateActionName(target)}...`
        },
        {
            pattern: /^Creating (.+)\.\.\.$/i,
            replace: (match, target) => `正在创建 ${translateActionName(target)}...`
        },
        {
            pattern: /^(\d+)\s+MCP servers? failed to start$/i,
            replace: (match, n) => `${n} 个 MCP 服务器启动失败`
        },
        {
            pattern: /^(\d+)\s+audio attachments?$/i,
            replace: (match, n) => `${n} 个音频附件`
        },
        {
            pattern: /^(\d+)\s+image attachments?$/i,
            replace: (match, n) => `${n} 张图片附件`
        },
        {
            pattern: /^(\d+)\s+video attachments?$/i,
            replace: (match, n) => `${n} 个视频附件`
        },
        {
            pattern: /^(\d+)\s+hours?$/i,
            replace: (match, n) => `${n} 小时`
        },
        {
            pattern: /^(\d+)\s+minutes?$/i,
            replace: (match, n) => `${n} 分钟`
        },
        {
            pattern: /^(\d+)\s+seconds?$/i,
            replace: (match, n) => `${n} 秒`
        },
        {
            pattern: /^(\d+)\s+weeks?$/i,
            replace: (match, n) => `${n} 周`
        },
        {
            pattern: /^(\d+)\s+months?$/i,
            replace: (match, n) => `${n} 个月`
        },
        {
            pattern: /^(\d+)\s+years?$/i,
            replace: (match, n) => `${n} 年`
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
        if (/^[A-Za-z0-9_./:-]+(?:\(\))?$/.test(trimmed) && (/[_./]/.test(trimmed) || /:(?!$)/.test(trimmed) || /\(\)$/.test(trimmed))) {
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
        const canonical = normalized
            .replace(/\u2026/g, '...')
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201c\u201d]/g, '"');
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

    function lookupContextualTranslation(parent, normalized) {
        if (normalized === 'New') {
            if (parent && typeof parent.closest === 'function') {
                if (parent.closest('[data-testid="sidecar-new-button"]')) {
                    return '新建';
                }
                const btn = parent.closest('button');
                if (btn && !parent.closest('[data-tooltip-id], [data-testid="customization-new-badge"], .rounded-full, [role="menuitem"]')) {
                    const btnText = normalizeKey(btn.textContent || '');
                    if (btnText === 'New' || btnText === '新建') {
                        return '新建';
                    }
                }
            }
            return null;
        }
        if (parent && typeof parent.closest === 'function' && parent.closest('[data-testid="model-selector-effort-option"]')) {
            const key = normalized.toLowerCase();
            if (Object.prototype.hasOwnProperty.call(EFFORT_SUBMENU_DICT, key)) {
                return EFFORT_SUBMENU_DICT[key];
            }
        }
        return lookupTranslation(normalized);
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
        const translatedCore = lookupContextualTranslation(parent, normalized);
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
