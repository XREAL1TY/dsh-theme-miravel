<h1 align="center">镜岚 Miravel × DeepSeek Harness</h1>

<p align="center">
  <img src="icon.svg" width="96" height="96" alt="镜岚 Miravel 棱镜图标">
  <a href="https://github.com/deepseek-ai/deepseek-harness">
    <img src="docs/assets/dsh-logo.svg" width="48" height="48" alt="DeepSeek Harness logo">
  </a>
</p>

<p align="center">
  <strong>Prism 玻璃。Aether 色彩。本地壁纸。</strong><br>
  为 DeepSeek Harness 0.3.x 打造的视觉主题插件。
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
  <a href="https://github.com/deepseek-ai/deepseek-harness"><img src="https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white" alt="powered by dsh"></a>
</p>

<p align="center">
  简体中文 | <a href="README.md">English</a>
</p>

<p align="center">
  <img src="docs/assets/preview-light.webp" alt="镜岚 Miravel 的 Clear 玻璃档位设置页，包含默认开启的 dsh-theme-miravel 总开关" width="820">
</p>

镜岚 Miravel 是一个独立的社区主题，并非 DeepSeek 官方产品。它为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)
带来冷靛色的 Aether 调色板、两档 Prism 玻璃，以及浅色与深色独立的本地壁纸。它只改变色彩、玻璃材质、背景与可访问性；字体、圆角、阴影、层级、焦点环和布局仍由 DSH 掌管。

## 亮点

- **默认开启的总开关。** **设置 → 镜岚 Miravel** 顶部的 `dsh-theme-miravel` 默认开启。关闭后立即撤下主题样式表、token 覆盖、首帧注入行以及档位和无障碍属性，无需刷新即可恢复 DSH 原版外观。玻璃档位、壁纸、模糊、护读蒙版和已上传文件都会保留，重新开启即可继续使用。**恢复默认**会重新打开开关。
- **Aether 调色板。** 共 264 个 token 覆盖，每个都是明确的 `{light, dark}` 字面量：冷靛色文字与表面，辅以紫到青的强调色。普通内容表面保持不透明。
- **两档玻璃。** `Regular` 为默认；`Clear` 更通透，同时保留可读的护读洗纱。Prism 玻璃覆盖输入卡、展开的右侧 Sidebar、模态对话框、可选的 `dsh-cost-meter` 计费卡、消息气泡、改动与呈现文件卡片、右侧上下文面板、顶部菜单栏与共享菜单。在 macOS 上会隐藏 DSH 菜单背后不透明的原生振动材质，让玻璃真实模糊页面内容。
- **统一的设置表面。** 设置内的原生与插件卡片、主题选项、选择器、紧凑按钮和当前导航行都用半透明 tint 叠在对话框玻璃之上，不再使用不透明的中性实心框。左导航与右侧内容之间有一条安静的细分隔线。主按钮和状态提示保留实色强调，保证清晰。
- **Aurora 或自己的壁纸。** 内置 Aurora；浅色与深色各可上传一张本地图片。壁纸只铺在会话内容区和展开的右侧 Sidebar。图片完整居中显示，空白由同图的模糊延展填满；右栏收起时不绘制任何内容。
- **专属设置页。** **设置 → 镜岚 Miravel** 提供总开关、玻璃档位、浅色/深色壁纸的上传与移除、主图模糊、护读蒙版和恢复默认。
- **可读的玻璃。** 正文与次要文字在两档玻璃、浅色与深色以及最差情况的自定义壁纸下都通过对比度门禁。Aurora 经过对比度采样，并带有固定的区域内洗纱。
- **本地优先且无障碍。** 没有遥测、远程抓取或 base64 存储。上传文件只保存在本地磁盘，并仅通过固定、需要认证的同源路由提供。系统启用 `prefers-reduced-transparency`、`prefers-contrast: more` 或 `forced-colors` 时，主题会移除模糊并回退到不透明的 Miravel 材质。

## 浅色与深色

<p align="center">
  <img src="docs/assets/preview-dark.webp" alt="使用镜岚 Miravel Aether 深色调色板与玻璃卡片的 DeepSeek Harness 设置页" width="620">
</p>

调色板跟随 DSH 当前生效的色彩方案。Regular 与 Clear 都各自定义了浅色和深色的 tint 与滤镜数值；系统要求降低透明度或增强对比度时，玻璃回退为不透明材质。

## 环境要求与兼容性

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0`；0.1.2 版在 DSH 0.3.0-rc.4 上测试。
- 安装由 DSH 自带的插件管理器使用仓库中已提交的 `client.js` 完成，安装机器**不需要** Node.js 或 pnpm。
- 从源码构建与测试需要 Node.js 24+ 和 pnpm 12.8.1，已在 `package.json` 中固定。

DSH 插件使用内部客户端 API 与呈现钩子。后续 DSH 版本可能需要更新选择器或 token。反馈问题时请附上 DSH 版本与平台。

## 从 GitHub 安装

Miravel 以 GitHub 仓库分发，并未发布到 npm。请通过 DSH 自带的插件系统安装；不需要把仓库手动 clone 到 profile、建立本地链接或预先构建。仓库已包含插件管理器所需的构建产物 `client.js` 与组合包元数据。

1. 在 DeepSeek Harness 中打开 **插件 → 添加插件**。
2. 输入仓库地址：

   ```text
   https://github.com/XREAL1TY/dsh-theme-miravel
   ```

   也支持简写 `github:XREAL1TY/dsh-theme-miravel`。默认跟随默认分支；如需可复现安装，可固定发布提交：

   ```text
   https://github.com/XREAL1TY/dsh-theme-miravel#<40位完整提交SHA>
   ```

3. 点击 **安装** 并确认。DSH 插件管理器会获取仓库、校验组合包声明与兼容范围，将其安装为 profile 依赖并自动启用。
4. 如果之前安装过本地开发版本，请先在 **插件** 页面移除旧条目；否则插件管理器会提示 `dsh-theme-miravel` 已安装。
5. 如果 DSH 提示刷新或重启，请照做。不要同时启用另一个也调用 `overrideTokens` 的主题。
6. 打开 **设置 → 镜岚 Miravel** 配置主题。开关默认开启。

最新版本为 v0.1.2。版本说明与历史版本见
[Releases 页面](https://github.com/XREAL1TY/dsh-theme-miravel/releases)。

## 配置

全部六个字段保存在 profile 条目 `dsh-theme-miravel` 中，均为 volatile：

| 字段 | 取值 | 默认 |
| --- | --- | --- |
| `enabled` | 布尔值 | `true` |
| `glassTier` | `regular` / `clear` | `regular` |
| `wallpaperLight` | `''`（Aurora）/ `upload` | `''` |
| `wallpaperDark` | `''`（Aurora）/ `upload` | `''` |
| `wallpaperBlur` | 整数 0–80 px | `32` |
| `wallpaperWash` | 整数 0–90 % | `86` |

请使用设置页，不要手动编辑 profile。`enabled` 只接受真正的布尔值；非法枚举会被拒绝；超出范围的数字由界面夹紧并由主题规范化。默认护读蒙版为 86%，低于 86 时会警告文字对比度可能低于 WCAG AA。关闭总开关采用乐观更新并立即生效；保存被拒绝时会回滚到已保存状态并重新开启主题。

## 隐私与本地文件

- 壁纸只会写入 `$DSH_HOME/dsh-theme-miravel/`（回退到 `~/.dsh/dsh-theme-miravel/`）：`wallpaper-light.<ext>`、`wallpaper-dark.<ext>` 以及可选的 `meta.json`。
- 通过魔数校验接受最大 20 MiB 的 PNG、JPEG、WebP 和 AVIF；拒绝 SVG、GIF、HTML、远程 URL 与路径型 slot 名。浏览器只通过 `/dsh-theme-miravel/wallpaper` 下固定、同源的路由获取图片；`?slot=` 只选择两个固定文件之一，永远不是文件系统路径。
- POST 与 DELETE 需要经过认证的 WebServer peer，并拒绝跨源或跨站浏览器请求。在设置中移除某个 slot 会删除其本地文件并回到 Aurora。卸载插件不会删除已上传文件；需要手动删除数据目录。
- 禁用**插件**会移除样式表、变量、token、档位属性与壁纸路由。页面内的 `dsh-theme-miravel` 总开关则更轻量：立即移除主题覆盖与样式表，但保留设置页及需要认证的路由以便重新开启，且从不删除已上传文件。关闭状态下重新加载不会注入 Miravel 首帧行，保持 DSH 原版主题。

## 开发

```sh
pnpm install --frozen-lockfile
pnpm build              # 从 src/ 重新生成 client.js
pnpm checking           # 语法、token 清单与对比度门禁
pnpm test               # node --test test/*.test.mjs
```

检查会在 `reports/` 下生成机器可读结果与叙述式报告；该目录是本地验证输出，已被 git 忽略，依赖、缓存、`.env*` 文件以及编辑器/系统杂项也同样被忽略。`client.js` 是生成文件，但保留在版本控制中，因此 GitHub 安装不需要构建步骤，也不需要批准安装期脚本。

- [docs/DETAIL.md](docs/DETAIL.md)：架构、token 与玻璃分层、路由与验证边界。
- [test/](test/)：基于 Node 的单元与集成测试，包含各玻璃表面及其无障碍回退的 CSS 契约测试。
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)：单独取得的 Miravel 设计 token 与 DSH logo 素材的来源及许可状态。
- 提交 PR 前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)；漏洞请按 [SECURITY.md](SECURITY.md) 私下报告。

贡献设计约束：只改色彩、玻璃、背景与可访问性；优先使用 DSH 语义 DOM 钩子而不是生成的类哈希；新增表面时同步维护 `--mvt-*` 玻璃变量与所有回退。

## 许可证

`dsh-theme-miravel` 原创代码与文档以 [MIT 许可证](LICENSE)发布，版权归 2026 dsh-theme-miravel contributors 所有。

**范围说明：** 仓库内附带的 Miravel v1.5.0 设计 token 快照（`src/shared/miravel.tokens.json`）来自单独提供的设计参考资料，其中未找到独立许可文件。该快照**不包含在本项目的 MIT 授权范围内**；再分发前请向设计所有者确认许可，或移除、替换该快照。运行时生成的 `client.js` 不读取它。详情见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
