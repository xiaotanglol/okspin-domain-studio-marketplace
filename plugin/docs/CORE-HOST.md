# 默认域名 UI 宿主

工作台自动查找本机 core，已确认任务的域名组件 `src/domain-ui/<域名>/index.vue` 就绪后，画布会自动创建或复用预览宿主，无需先完成页面登记。手动停止后可重新启动。未找到时填写 core 根目录。停止预览后可查看已登记的设计快照。EC 服务独立运行。两种预览分别使用独立的 Vite 缓存，避免同时启动时相互覆盖。

所有项目共用 `core/src/views/DomainStudio/`。首次运行会生成本地 Git 仓库，或将当前任务下经过文件校验的旧宿主 `DomainStudioHost_<任务UUID去连字符>` 迁移到该目录，保留仓库和其他文件。切换项目时先停止之前的 UI 进程，再按域名和语言更新 `build.json` 中的 `DomainStudio` 配置。插件从 `templates/core-host/` 同步入口与预览组件。非托管同名目录、链接和手动改动会阻止覆盖。在其他工作台运行时，请先停止该工作台的 UI 预览。

默认从环境变量、当前工作区和 Windows、macOS 常用项目目录中查找。可通过 `DOMAIN_STUDIO_CORE_PATH` 设置 core 根目录，或在工作台输入；Node 使用启动插件的运行环境。没有绑定活动时使用 core 自身的本地 SDK 环境，其本地接口和记录不能视为线上用户数据。

默认宿主沿用公共 Home、Option、SDK ready、getMyRewards 和返回链路。关闭奖品示例后，首次打开和重新进入奖品页时读取当前 SDK 的记录，空记录展示空态，异常展示错误；不调用 getReward，不给 SDK 添加假记录。规则奖池和用户获奖列表分开。领取由域名组件将完整 Campaign 传入原 clickReward，只有用户实际点击才触发。客服使用公共 Feedback 和 AiChat。预览内固定模拟 FAQ、提交、回复与评价，聊天页直接打开示例会话。即使从 SDK 奖品列表返回入口，客服仍只在本地模拟。域名须公开 openChat(content)，转调公共 Option.onFeedbackSubmitSuccess。

支持 `#?page=entry|rules|noTimes|noPrize|prizes|feedback|chat&lan=en&exa=0|1`，语言优先使用任务选择。适配旧域名时，仍需按实际组件检查语言 prop 及接口；宿主不会自动补齐域名尚未制作的语言。

域名可选公开 `openSupport()`，转调原 Option 的客服入口并遵守 SDK 的 `fb` 开关，以便客服卡片进入原流程；缺少该方法时仍可从真实入口手动进入，不探查 Vue 私有组件树。core 独立挂载的首次自动规则弹窗如有标准 `role=dialog` 和带标签的关闭按钮，宿主通过原关闭按钮收起，再展示选中的卡片状态，不修改 SDK 的 meta、storage 或获奖记录。示例会话加载失败时直接提示，无需连接真实客服。

手动准备（在插件目录运行）：

```sh
node dist/core-host.cjs --core <core根目录> --task <任务UUID> --brand <域名UI目录> --language en
```

然后在 core 目录运行：

```sh
node scripts/run.js serve --dir DomainStudio
```

工作台服务只停止自身启动的 core 进程。进程启动成功不等于 SDK 初始化成功，卡片会报告 SDK 超时或失败。所有制作进度、人工验收及发布确认仍按原流程执行，启动本地宿主不登记页面完成、不提交业务仓库、不发布上线。

## 历史画布中的客服入口

放大历史 UI 卡片时，工作台在通过原文件校验的 HTML 响应中接入公共客服入口。点击 `.iap_kefu` 或 `[data-studio-support]` 后，画布核对消息来源和窗口，打开 06 的本地 Feedback 预览。保留原归档和校验信息，其他按钮沿用原交互。

## 示例数据预览

「示例数据」开关只放在「我的奖品」卡片标题旁和放大预览中，两处状态同步，默认开启。开启时，预览宿主向列表传入独立示例数据并显示示例标识；点击商品素材或领取仅显示预览反馈，不调用真实领取、跳转或写入 SDK。关闭时仅奖品页面切换到当前 core 的 Home/getMyRewards 数据，其余预览保留。历史画布同样仅为该卡片切换到本地 SDK，并标出数据来源。没有可用的 core 时显示未连接，禁止将历史示例当成 SDK 记录。只有 page=prizes 且 sample=0 会读取 SDK 记录。sample 参数只属于预览宿主，正式域名组件、SDK 和业务存储不改变。
