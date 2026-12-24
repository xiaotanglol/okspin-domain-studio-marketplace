# OKSpin Domain Studio · 0.4.2

首次打开可选择由 Codex 或系统默认浏览器打开工作台。Codex 决定链接打开位置。发布异常时可点击「交给 Codex 修复」，复检后仍需人工确认发布。

## 在工作台更新

打开工作台，点击左下角的 **v0.4.2 · 检查更新**。有新版时入口会显示 **有新版本**。查看更新内容，选择 **立即更新** 或 **稍后更新**。更新成功后完全退出并重新打开 Codex，再看左下角版本号。

- 工作台打开时自动检查 GitHub 正式市场，点击 **立即更新** 后才会安装。请先完成制作、配置、核验和发布，停止 UI 和 EC 预览。
- 更新期间保持 Codex 打开。遇到网络或任务占用提示，按提示处理后点 **重试**。本地项目、修改意见和环境配置保存在插件目录之外。
- 工作台内升级适用于从下方 GitHub 地址安装的正式插件。本地开发目录和 ZIP 版仅支持检查版本。

## 0.3.0 及更早版本首次升级

如果之前通过本仓库的 GitHub 链接安装，请先保存工作，等正在制作或发布的任务结束。把下面这句话发给 Codex 即可。

> 请执行 `codex plugin marketplace upgrade okspin-domain-studio` 更新 Domain Studio，检查已安装版本是否为 0.4.2 或更高。保留项目和配置，无需卸载。

也可以在终端自行运行同一条命令。

```sh
codex plugin marketplace upgrade okspin-domain-studio
```

更新完成后重启 Codex，输入 **打开 Domain Studio 工作台**。确认工作台左下角出现版本入口。项目保存在本机，更新时无需删除项目文件。

- 如果旧版通过脚本直接修改了插件缓存，请提前从管理员处领取 `domain-studio.config.json`，放入当前用户的 Downloads 文件夹。旧缓存会随更新替换，首次启动新版后点一次 **一键配置工作环境**。新版会将验证过的配置保存在用户数据目录。
- 如果提示找不到插件市场，或之前安装的是本地开发版、ZIP 版，请先用下方 GitHub 链接添加正式市场。停用同名开发版，避免重复加载。
- 若命令提示不支持 `upgrade`，请先更新 Codex CLI。遇到网络错误，请确认当前电脑可以通过 Git 访问 GitHub 后重试。

## 首次安装

已安装 Codex CLI、Git 和 Node.js 22.12 或更高版本的用户，可以把以下内容发给 Codex。

> 请从 https://github.com/xiaotanglol/okspin-domain-studio-marketplace.git 安装 okspin-domain-studio 插件，检查 Node.js、Git 和插件服务是否可用。

手动安装时依次运行以下两行。

```sh
codex plugin marketplace add https://github.com/xiaotanglol/okspin-domain-studio-marketplace.git
codex plugin add okspin-domain-studio@okspin-domain-studio
```

重启 Codex，打开工作台，选择 **配置工作环境 → 一键配置工作环境**。请先连接公司网络并完成个人账号授权。首次打开时可以体验示例项目。

## 0.3.0 更新记录

- 增加 13 项环境检查，支持查看进度、后台运行和单项重试。
- 自动查找 Core 和 Loader，按需克隆仓库、安装依赖并验证浏览器。
- 业务配置独立保存，支持管理员下发或从本机导入。公开插件包不含公司配置文件。

配置过程会使用本机 Codex、Git 和浏览器。仓库检查只验证读取权限，提交及正式发布仍需人工确认。详见[环境配置与故障处理](plugin/docs/ENVIRONMENT.md)。
