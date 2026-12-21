---
name: okspin-loader
description: 在 Domain Studio 制作、核验或发布 OKSpin 的 l编号加载页。仅在需求包含 Loader 时使用，普通 UI、EC 任务无需加载。
---

核对主页配色、风格与进度样式。所有 Loader 必须跨域名复用，只展示居中的加载进度，禁止添加域名、品牌文字、Logo 或专属标识。忽略旧品牌配置，检查源码、预览图和构建产物。加载页跨语言共用，不将玩法业务文案写入素材。优先使用工作台 Loader 卡片，保留审核前的本地草稿。纯 UI 或 EC 修改不应触发 Loader 发布。

使用 OKSPIN_LOADER_ROOT 或 ./okspin-tml-loader。校验 origin 为 team/loader-project，按远端 master 和本机预留编号分配 lN。构建使用独立检出，禁止清空用户 dist 或重置工作树。保留 src/base/rem.js 和 load.js，进度来自 loadTml 回调，限制在 0 至 100。模拟定时器仅供画布预览。使用 CSS 和文本实现条形、旋转或数字效果，保留可读对比度与减少动效偏好。新增位图使用本地压缩 WebP。

在隔离环境执行 node lib/pack.js -s lN，核对 dist/lN/index.html，实测初始、部分、完成及进入测试玩法。生成预览图。编辑后核对当前需求与构建指纹。失败时展示原因，保留重试。

必须由运营在独立发布弹窗验收并明确确认。只提交指定 src/lN，禁止修改 package.json。先推送 master，再单独推送北京时间 release-YYMMDDHHMM 附注标签，附注仅一行 --dir lN。禁止强推、重建标签或本地直传。分别核对提交、标签、Jenkins 状态和 CDN /tml/l/lN/index.html。Admin 使用实际预览图，确认后台路径映射后由人工更新 Verifying。
