# Antigravity 界面汉化

用于 Chrome Tampermonkey 的 Google Antigravity（`https://antigravity.google.com/`）网页端简体中文汉化脚本，采用纯本地词典与正则即时替换界面文案，无任何外部网络请求。

## 功能特点

- **纯本地即时替换**：在 `document-start` 挂载 `MutationObserver` 同步替换新增与变更节点，打开设置弹窗或切换页签无延迟闪烁，不发送任何网络请求。
- **完整覆盖内外框架**：同时匹配外层壳页面 `antigravity.google.com` 与远程控制主界面 iframe `antigravity.static.usercontent.goog`，并支持跨框架同步中英文状态。
- **保留专有名词与人名**：保留 `Gemini`、`Claude`、`GPT`、`Orchestrator`、`API`、`MCP`、`CLI`、`Git`、`SSH`、`VS Code`、`Antigravity` 等常见名称与工程术语，跳过邮箱、代码区、图标字体及人名，避免误译。
- **零侵入交互**：默认不显示悬浮圆钮，按 `Alt + T` 或在 Tampermonkey 菜单即可切换中/英文；扩展菜单支持手动显示悬浮圆钮及导出跨框架未命中词条。

## 修改前后对比

以下 3 组对比图均在同一浏览器视口下通过 `Alt + T` 实时切换截取，裁剪尺寸一致（`1218×1198`）。

### 通用设置

| 修改前 | 修改后 |
| --- | --- |
| ![通用设置修改前](docs/images/general-before.png) | ![通用设置修改后](docs/images/general-after.png) |

### 模型与用量设置

| 修改前 | 修改后 |
| --- | --- |
| ![模型设置修改前](docs/images/models-before.png) | ![模型设置修改后](docs/images/models-after.png) |

### 快捷键设置

| 修改前 | 修改后 |
| --- | --- |
| ![快捷键设置修改前](docs/images/shortcuts-before.png) | ![快捷键设置修改后](docs/images/shortcuts-after.png) |

## 安装与使用

1. 在 Chrome 安装 [Tampermonkey](https://www.tampermonkey.net/) 扩展。
2. 新建用户脚本（或导入本仓库的 [`antigravity-zh-cn.user.js`](antigravity-zh-cn.user.js)），全选粘贴后按 `Ctrl + S` 保存。
3. 打开或刷新 `https://antigravity.google.com/` 即可生效。

### 快捷键与扩展菜单

- `Alt + T`：在当前页面即时切换简体中文 / 英文原文（输入框聚焦时不触发）。
- Tampermonkey 扩展菜单：
  - **切换界面翻译（中 / 英） [Alt+T]**
  - **显示/隐藏 右下角切换按钮**（默认关闭）
  - **导出未命中本地词典词条（含子框架）**：汇总外层页面与主界面 iframe 中尚未录入本地词典的英文短语并复制到剪贴板。

## 许可协议

[MIT](LICENSE)
