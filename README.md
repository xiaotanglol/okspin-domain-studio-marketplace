# OKSpin Domain Studio · 0.2.0

## 安装插件

已安装 Codex CLI、Git 和 Node.js 22 的用户，打开终端复制运行以下两行。无需下载源码或安装项目依赖。

```sh
codex plugin marketplace add https://github.com/xiaotanglol/okspin-domain-studio-marketplace.git
codex plugin add okspin-domain-studio@okspin-domain-studio
```

安装成功后重启 Codex，在新对话中输入 **打开域名制作画布**。首次打开项目列表为空时，可以先体验示例项目。

也可将以下内容直接发给 Codex，按客户端提示授权安装。

> 请从 https://github.com/xiaotanglol/okspin-domain-studio-marketplace.git 安装 okspin-domain-studio 插件，检查 Node.js 与 Git 是否可用，并验证插件服务启动。

## 环境与权限

- 终端运行 node -v、git --version、codex plugin add --help 检查环境。找不到 plugin 命令时请先更新 Codex CLI。
- 插件提供域名 UI、EC 与 Loader 工作台。项目数据保存在本机。制作时会调用本机 Codex、读取参考站点、写入工作区并运行构建与浏览器检查。
- 公开包使用占位地址。公司仓库、预览素材和发布服务需要管理员另行提供内部配置，并授予相应访问权限。安装插件本身不会发布业务项目。
- 已安装开发版时，先在插件管理中停用同名开发版，避免服务重复注册。不要删除项目数据。

