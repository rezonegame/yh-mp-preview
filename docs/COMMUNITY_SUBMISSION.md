# Obsidian 官方目录提交记录

## 当前状态（2026-12-27）

2026-12-27 11:29 UTC，官方公开页 Current version 和 GitHub 最新稳定版均为 3.22.1，官方目录 JSON 中 ID 和仓库均匹配。未获取管理后台审核明细，不等于已实测客户端更新。

### 正式版发布检查

1. 在干净的候选分支执行 `npm ci`、`npm run build`、`npm run verify`。官方推荐规则覆盖 src、manifest.json 和 package.json。界面样式使用 CSS 类；文章导出必须保留的样式经属性白名单处理。
2. 发布前运行 `npm run check:release -- --tag X.Y.Z --require-build --official`。在[管理页](https://community.obsidian.md/account/plugins/yh-mp-preview)选择 Review branch，对待发提交做预审，确认没有阻断错误。预审需要维护者登录；本地 lint 不等于官方审核。
3. 仅授权发布后推送同一提交的纯数字标签。测试标签不参加商城核对。正式发布后 CI 自动读取公开目录与详情页，待同步会标为警告，网络或解析失败会单独报错，不重复发布。
4. 等待收录后用 `npm run check:directory` 严格复查，未匹配会返回非零。需要时在管理页选择 Check for new releases，核对正式扫描结果并在商店搜索插件名。区分公开收录、后台审核与客户端实测。

### 3.22.1 正式发行与目录核对

沿用已上架的 `yh-mp-preview` 条目。用户授权仅做自动测试并直接发布。GitHub [3.22.1](https://github.com/rezonegame/yh-mp-preview/releases/tag/3.22.1) 已是最新稳定发行，标签 35bcd21；两轮 172/172 测试及 GitHub CI 通过，13 个下载附件均匹配 GitHub 摘要和标签源码的全新 LF 构建。内嵌 CSS 换行差异见[核验记录](../reports/release-3.22.1-publication.json)。未做真实宿主、BRAT、微信或客户端更新检测。

26 Dec 2026 15:14:16 UTC 首轮复查，[公开条目](https://community.obsidian.md/plugins/yh-mp-preview) 的 Current version 仍为 3.22.0。管理页要求登录，未手动触发检查，未取得 3.22.1 官方扫描结果。已有条目按[官方流程](https://docs.obsidian.md/community-directory/manage-entry)定期检查发行，无需重新提交。

## 历史记录（截至 2026-10-03）

### 3.22.0 已验收稳定晋级并同步官方条目

用户回复“可以了，你直接发布吧”，接受 P3 候选并授权发布。稳定标签固定 `36106769a6fbbd003248c16bfcd91fbf2128df35`，源码／依赖／JS/CSS 与 `3.22.0-beta.1` 不变；154 项自动门和既有 CI 37103458526 通过，13 个实际发行资产逐字节匹配标签、GitHub 摘要及晋级指纹。旧稳定 `3.21.0` 可回退，不改历史标签。见 `reports/release-3.22.0-promotion.json` 与 `reports/release-3.22.0-publication.json`。

精确数字提交预检 Completed、0 Error 后，正式说明先补齐，再对现有条目只触发一次发行检查。正式扫描 Completed、0 Error、16 组 Warning、6 组 Recommendation，依赖及 main.js 逐字节复现 Pass。管理页 Current release 与公开 Current version 均为 `3.22.0`；不是来源认证，不新增政策承诺，不改条目归属，历史与第三方许可保留。见 `reports/official-3.22.0-update.json`。

隔离库原生安装器实际下载并启用已核验仓库／版本，12 项检查通过，设置、启用列表和原文不变；不是 BRAT 实测或自动目录发现，本轮没有验证应用内自动更新。详见 `reports/appearance-stable-native-install.json`，Marketing 未改。P4 尚未执行。

### 3.21.0 已完整验收、稳定发布并同步官方条目

维护者先确认 beta.3 引用修复正常，又在明确询问长文／教程／报告及其他主题的复制、后台保存和手机预览后回复“都测试过了”。据此完整 P2 验收通过。稳定标签固定 `17fceeca5b6a7a34115023505e6430df827845f3`，源码、依赖、JS/CSS 与 beta.3 不变；151 项自动门和 CI 37098626493 通过，13 资产重新下载核验。证据见 `reports/release-3.21.0-promotion.json` 与 `reports/release-3.21.0-publication.json`。

先对同一数字提交做非发布预检（Completed、0 Error），再发布稳定标签，只提交一次官方发行检查。正式扫描 Completed：0 Error、16 组 Warning、7 组 Recommendation，依赖及 main.js 逐字节复现 Pass。管理页 Current release 和公开页 Current version 均为 3.21.0。缺少发行说明建议为扫描先于补充说明的缓存结果，当前 GitHub 说明非空，不重复扫描掩盖历史。许可附加资产保留；不将扫描解释为来源认证。详见 `reports/official-3.21.0-update.json`。

隔离 Windows Obsidian 1.13.7 的普通 CLI 安装拒绝覆盖已有 beta；自动更新检查返回无候选，旧 `obsidianmd/obsidian-releases/community-plugins.json` 未包含此 ID。没有把失败改成目录自动更新成功。随后用宿主原生安装器按官方条目指向的仓库及已核验版本实际下载／启用稳定包，12 项检查通过，设置和原文不变。安装器会追加 `/* nosourcemap */` 尾注，排除这一已知尾注后 JS 主体与发布包相同，CSS／manifest 一致。证据 `reports/reading-stable-native-install.json`。不是应用内自动目录发现或全部旧版迁移；Marketing 未改。

### 3.20.0 已验收稳定晋级并同步官方条目

维护者于 2026-10-03 回复“好的，已验收”，确认 `3.20.0-beta.1`。已按原升级与发布授权提升为 [3.20.0](https://github.com/rezonegame/yh-mp-preview/releases/tag/3.20.0)，固定提交 `0221c342575c5083153a2fd570f383cfbf47334d`。JS/CSS、源码、依赖与验收候选不变，manifest 仅改版本；141 项自动测试和原 CI 通过，13 个下载资产与标签及 GitHub 摘要一致。证据见 [晋级核验](../reports/release-3.20.0-promotion.json) 与 [发行核验](../reports/release-3.20.0-publication.json)。

现有官方条目已识别数字版 `3.20.0`／`0221c34`，仅提交一次“Check for new releases”。扫描已到终态 Completed：0 Error、16 Warning、6 Recommendation，依赖检查 Pass、发行 main.js 逐字节构建复现 Pass。管理页 Current release 与实际打开的公开页 Current version 均为 `3.20.0`；没有重新创建条目、点击 Publish、接受新的政策承诺或更改所有权。证据见 [官方同步记录](../reports/official-3.20.0-update.json) 及公开页版本卡截图。应用内实际稳定安装未运行；Marketing 未改。

现有警告仍完整保留，包含类型／宿主 API、CSS、仓库建议；本次官方报告还指出修订注册表中的类型位置，留待后续有运行验证的修订处理，不在稳定晋级混入代码变更。旧“缺少发行说明”建议不再出现，新发行说明在提交扫描前已保存。许可证额外资产和来源披露不为清除建议而删除。来源独立性及未测环境仍单独说明，不将 Completed 表述为完整认证。

### 3.19.1 已同步官方公开条目

按维护者确认验收后的发布授权，在原仓库发布稳定版 `3.19.1`，沿用现有官方条目。GitHub CI 成功，下载的 13 个发行文件与标签、GitHub 摘要一致，三个核心文件也与验收晋级记录一致。官方管理页的“Check for new releases”仅提交一次，识别 `3.19.1`／`834e87e77fead70e7819c807cc1cee45837d1b86`。扫描到达 Completed：0 Error、16 Warning、7 Recommendation，依赖检查 Pass，官方逐字节复现发行 `main.js`。现有条目在扫描后自动把 Current release 更新为 `3.19.1`，无需再次 Publish；公开页面 Current version 也已实查为 `3.19.1`。

长介绍已同步本版预览优先工作台，保留分类、免费模式、所有权和来源声明。发行说明补齐后的 GitHub 内容已核验；扫描较早缓存的“缺少发行说明”建议未以重复扫描清除。历史许可附件继续分发，不为消除“额外文件”建议而删除。应用内实际更新安装未运行，网站同步不冒充安装验收；Marketing 库未修改。证据见 [发行验证](../reports/release-3.19.1-publication.json) 和 [官方更新记录](../reports/official-3.19.1-update.json)。

### 历史：官方旧条目删除后重新申请

维护者要求重新提交完整的 3.19.0。此次核验确认官方账号中旧 `yh-mp-preview` 条目已删除；GitHub Release／标签仍存在，未删除或重复覆盖。维护者自行在浏览器确认政策及持续维护承诺后，新条目已建立。当前条目显示 3.19.0 Completed、0 Error、依赖及构建复现 Pass；新版介绍已保存并执行 Publish。后台草稿状态消失，实际打开的 [官方公开页面](https://community.obsidian.md/plugins/yh-mp-preview) 显示版本 3.19.0 及 Add to Obsidian 入口。网站公开已核验；旧 GitHub 目录索引尚未发现该 ID，应用内搜索／安装未验收。发布不是独立创作或原作者同意的证明，来源声明保留。详见 [重新提交记录](OFFICIAL_3.19_RESUBMISSION.md) 和 [当前公开验证](../reports/official-3.19-resubmission.json)。以下为此前草稿阶段的历史报告。

### 历史：3.19.0 原仓库更新及旧草稿

维护者明确选择直接更新原仓库。按此授权在 `rezonegame/yh-mp-preview` 准备数字版本 `3.19.0`，沿用插件 ID、配置兼容性与 BRAT 地址，不新建仓库、不覆盖旧标签／资产、不改写 Git 历史。开发阶段的 `3.19.0-beta.1` 从未公开发布。

发布前重新构建并运行全量自动测试、官方数字版本门禁及隔离宿主回归；发布后还须核验 GitHub CI、下载实际资产及刷新官方草稿。路径已确定，不能再将“等待仓库选择”当作当前阻断。官方来源资格仍单独未解决；维护者选择原仓库及零精确匹配不替代原作者公开同意。不得据此填报不实来源声明或将技术扫描通过当作正式上架。

本版发布前构建、126 项自动测试和 147 项隔离宿主检查通过，包括真实剪贴板、完整长图、分段图、设置／主题兼容与自定义目录存储。完整 Lint 0 错误、30 个警告，官方版本元数据门禁通过，完整依赖审计 0 漏洞。当前构建证据见 [3.19.0 验证](../reports/release-3.19-verification.json)，旧 beta／3.18 报告按其原哈希保留。

以下“独立上架目标续办”记录的是此前 `3.18.0` 扫描与本地 beta 阶段，时间边界保留，不代表当前还在等待路径确认。最终发行及复核结果将补充于本节。

已在原仓库发行 [3.19.0](https://github.com/rezonegame/yh-mp-preview/releases/tag/3.19.0)，固定提交 `7fd37377b1668cbb2d6f32c43646976bccc2818a`。GitHub CI success，13 个下载资产与标签一致，三个核心文件也与真实宿主受测文件一致，见 [发行验证](../reports/release-3.19-publication.json)。官方草稿“Check for new releases”已识别数字版 3.19.0，只提交一次刷新请求。扫描随后到达终态 Completed：本版本 0 个 Error，依赖检查 Pass，构建逐字节复现 release main.js；仍有仓库／源码／CSS 警告及发行／行为建议，详见 [3.19.0 官方复核](../reports/official-3.19-review.json)。未点击 Publish，来源资格尚缺可核验公开同意；Completed 不是正式上架。

### 历史：独立上架目标续办

维护者再次明确目标为独立完成官方上架，并要求 agent 自行验收与处理。本轮重新查看登录的官方草稿，发现它此前仍缓存 `v3.15.0` 的发行信息和旧预检结果；已通过“Check for new releases”刷新，后台识别出 `3.18.0`／`fa187fedc64fb73fa7d213ade372ec2e905ea257` 并排队扫描，随后完成。扫描已是终态，不继续等待或重复创建相同请求。当前草稿仍未 Publish。

官方列表的短／长介绍已保存为英语，分别为 113／925 字符，说明当前功能、桌面限定、可选笔记增强、显式图片注释编辑、远程图片请求及历史来源。不修改所有权、付费模式或安全权限。当前本地 README 另补完整英语 overview，避免仅少量英语句子被扫描误判为没有英语说明；此修改尚未进入已发布 `3.18.0`，因此不能据此宣称该稳定包的 README 警告已清除。

刷新后扫描已到达终态 `Completed`：该次 `3.18.0` 检查有 0 个 Error，依赖检查通过，官方成功逐字节复现发行 `main.js`。仓库未开启 Issues、缺少 artifact attestations、源码／CSS 及 README 英语检测仍有警告或建议；Completed 不是作者来源资格批准，也不是 Publish。依据为当前发行对应的 review 块，不混入两个历史 Failed 预检块。结构化记录见 [本轮官方扫描](../reports/official-release-review.json)。依赖许可附件虽然不会被 Obsidian 安装器下载，仍保留以完整分发声明，不为消除建议而删除。

新增 `check:release -- --official --tag <numeric-version>` 元数据门禁与 4 项测试。普通 BRAT beta 仍允许发布准备，官方路径必须是数字版本和完全相同的裸标签；当前 `3.19.0-beta.1` 的官方门禁预期失败，不会将其直接当作官方正式版。此门禁不判断作者资格，也不替代线上检查。新增后完整 `npm run verify` 通过 121 项自动测试，0 失败；本轮未修改运行源码或构建资产，上一轮 137 项宿主通过／1 项跳过的证据仍仅对应其已测文件摘要。

新仓库会改变项目提交路径，已向维护者询问是否采用 `rezonegame/mp-typeset` 独立项目路径，并保留现有仓库／回退发行不动。尚未得到该路径选择；不自行联系原作者、改写历史、创建仓库或声明来源资格已满足。来源审核的事实与正式发布授权分开处理。此次目标仍未完成。

最后一次续办核验：新仓库仍不存在，当前会话中未收到路径确认；官方条目仍明确显示 draft，公共 `community-plugins.json` 未包含现有插件 ID／仓库，GitHub latest 仍为 `3.18.0`。只读检查了上游当前 README、全部 issue 标题／正文，以及分页 issue 评论中原作者涉及同意／上架／fork 的记录，没有找到可用的公开同意；这个范围不是全互联网证明，也不推断作者不可联系。没有向原作者发消息或创建 issue。

后续必需决策：批准新仓库独立项目路径并接受来源审核，或提供原作者可公开核验的上架同意记录／明确授权联系请求。正式 Publish、来源资格批准和公共可安装列表仍未完成。技术扫描已经结束，不再以等待扫描或重复测试来延续此阻断；需要维护者输入才能继续对应的必要动作。

续办复核另修复非默认配置目录的笔记增强存储回退，新增 5 项单元与 7 项真实宿主检查；正式构建和完整 126 项自动测试通过，Lint 0 错误、30 个警告。此前完整输出回归保持旧摘要，不冒充此轮构建的重新验证；当前资产与覆盖见 [配置目录回归](../reports/config-directory-regression.json)。上架路径确认仍未收到，未改变仓库／BRAT 路径或执行公开发行。

稳定版 `3.18.0` 已发行并验收，P2–P4 架构重构完成，本地完整 Lint 为 0 错误；此前的 79 个基线报告位置不可作为当前尚未修复数。官方后台对稳定版的新扫描结果已在上文核对，本文不代表来源资格审核通过或已 Publish。

当前本地候选版 `3.19.0-beta.1` 已按维护者授权重建上次发现的剩余背景／表单／设置／主题应用／预览锁定片段及七份样式基础，删除单行转发、旧二维码管理器与资源。个人联系仅使用维护者提供的二维码。95 个源码文件在固定上游与未改变阈值下的整文件、方法体、长片段、合格 CSS 规则匹配均为 0；运行依赖与辅助代码完整许可已补齐。完整实现范围、哈希及限制见 [当前来源说明](SOURCE_PROVENANCE.md)、[机器报告](../reports/source-provenance-audit.json) 与 [本轮验证](../reports/source-rebuild-verification.json)。

本轮技术重建完成不等于 clean-room 独立创作证明。当前没有可核验的原作者公开书面同意，也未创建符合独立项目路径的新仓库；来源门禁仍须单独处理，历史版权不会删除。2026-10-01 已重新读取官方开发者政策核对上述区分。本次只实施本地候选版与测试，不创建新仓库、不迁移 ID、不联系原作者、不发布新版、不点击官方 Publish。此前草稿尚未取得本候选版重新扫描结果。

以下各节是 `3.15.0`／P1 的历史研究记录，保留固定基线与审核证据，不是当前代码清单。

日期：2026-09-30。检查基线：稳定版 `3.15.0`，提交 `74824816a2251299872ab0534c9fb1ff35f84047`。

## 研究时状态（3.15.0 基线）

已在登录的维护者账号下创建 [yh-mp-preview 上架草稿](https://community.obsidian.md/account/plugins/yh-mp-preview)，尚未点击 Publish，也尚未公开上架。对默认分支的自动检查已完成，结果为 Failed。现有 BRAT 稳定版未改动。

## 产品定位与代码来源

当前产品独立维护，方向已明显不同于早期的公众号预览实现。README 和第三方声明据此区分产品责任与早期代码来源，不把当前产品表述成原作者的官方版本。

但当前不能声明“没有继承原仓库代码”。本次从原仓库默认分支读取源码，与本地基线比较，确认以下两个方法在忽略空白后完全相同；这只是抽样，不是整个项目的重复率统计：

| 本地位置 | 方法 | 方法行数 |
| --- | --- | --- |
| `src/backgroundManager.ts` | `BackgroundManager.setBackground` | 21 |
| `src/copyManager.ts` | `CopyManager.processImages` | 22 |

来源：[backgroundManager.ts](https://github.com/Yeban8090/mp-preview/blob/main/src/backgroundManager.ts)、[copyManager.ts](https://github.com/Yeban8090/mp-preview/blob/main/src/copyManager.ts)。当前保留 MIT 版权和来源署名；上述声明不代替公开书面同意。

依据 [官方开发者政策](https://github.com/obsidianmd/obsidian-developer-docs/blob/main/en/Community%20directory/Developer%20policies.md#forks)，功能路线不同或 GitHub 仓库未标记为 fork，本身不豁免保留原代码时的目录来源要求。目前尚未获得可核验的原作者公开书面同意记录。维护者说明当前内容由后续独立开发，不等同于提供该同意记录。

继续上架前，需要维护者决定并完成其一：取得原作者可公开核验的书面同意；或另行批准彻底的来源审计和独立实现工作，确认满足官方政策。不得只删除声明或改写措辞就标记来源问题已解决。本次未向原作者发消息或创建 issue。

## 自动检查的阻断项

| 类别 | 位置数 | 后续修复要求 |
| --- | --- | --- |
| 直接设置静态样式 | 56 | UI 使用官方样式 API／CSS；公众号结果仍须保留必要内联样式，回归复制和全部导出 |
| 不安全的 `innerHTML` 赋值 | 10 | 安全构建或清洗 DOM；回归组件、用户内容及主题样式，不能用全面禁用检查绕过 |
| 设置页直接创建标题 | 13 | 使用 `Setting.setHeading()`，保留折叠、搜索和现有布局行为 |

以上是 3 类、79 个报告位置，不是 79 个独立功能缺陷。具体位置以草稿 Reviews 报告为准。未经修复和重新审核，不得标记通过。

## 发行准备与验证

- 官方目录需要与 manifest 版本完全相同、不带 `v` 的发行标签；目前只有 `v3.15.0`，后台尚未识别出匹配的发行。后续修复发布时需调整发行工作流与标签校验，兼顾现有 BRAT 安装。不要移动现有稳定标签或覆盖已验收版本。
- `minAppVersion` 当前为 `0.15.0`；应按实际使用的编辑器与设置 API 核实最低宿主版本，并同步发行兼容性表，不能继续凭旧声明认定兼容。
- 自动检查另报 `nanoid` 依赖风险等非阻断警告，发布前核对并处理适用项。当前安装版本为 `5.1.5`。
- 已补充中英文产品、来源、安装入口和网络行为说明。
- 每次功能代码修复后运行 `npm run verify`，补充对应安全／回归测试，再在官方后台触发审核。文档调整本身不代表技术问题已经解决。
- 真实宿主验证至少覆盖加载、设置页、主题画廊、笔记增强、复制 HTML、长图和分段图，确保公众号内联样式未被清洗或丢失。来源问题与技术问题都解决后才能 Publish。

## P1 执行更新

候选版 `3.15.1-beta.1` 已修复本地宿主／安全阻断项，加入DOM行为测试；最低宿主改为1.7.2、nanoid固定5.1.16、新发行使用裸版本标签。完整ESLint仍有旧TypeScript债务，详见 [实施台账](REFACTOR_EXECUTION.md)，不声称全规则通过。官方重新检查结果待更新；当前仍是未Publish的草稿，来源公开同意尚缺失。

已发布 beta 并通过GitHub CI；在官方草稿“Review branch”表单对固定提交 `1754de1323ea3534e7acf75c1d11c67be1b5bb66` 提交了新的自动预检请求，不点击Publish。此请求提交状态与最终技术结果分别核对，不因提交成功就记为审核通过。

以下回溯说明描述研究阶段，不代表后续实施没有改变版本或产物。

## 研究阶段回溯边界

本次仅修改项目说明、来源措辞及提交记录，不更改插件行为、版本号、发行资产或本地 Obsidian 安装。后续技术修复应单独提交、测试并发布补丁版本，不能冒充已经验收的 `3.15.0` 产物。
