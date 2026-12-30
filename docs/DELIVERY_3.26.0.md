# 3.23–3.26 自动化交付记录

Windows / Node 24.12.0。基线 3.22.2 (0265e8e)，174 项。按授权合并为一次正式发布，各版本分别提交，未分发中间版本。

|检查点|npm run verify|新增证据|
|---|---|---|
|3.23.0 01c2250|176/176|output-request、output-integration：缓存稿、离屏快照、取消|
|3.24.0 fead791|178/178|block-map、preview-follow：30 个锚点、50 轮模拟、旧修订抑制|
|3.25.0 3ce2471|180/180|dark-proof、table-presentation；Chrome 合成综合稿五种配方，含历史和自定义样例、配色密度变体，共 568 组合，无横溢、抽查色对均达 4.5。整段样式覆盖失败已改为逐属性合并并复测|
|3.26.0 见正式标签|182/182|page-plan：1000 组；Chrome 320/375/414px，11/9/8 页 PNG，分别验证 36 个位置标记|

运行 node scripts/check-mobile-proof.mjs 和 node scripts/check-page-output.mjs 后以浏览器加载 output/playwright 中对应 proof.html、page.html，等正文显示最终 JSON 或 PASS。脚本生成文件本身不代表通过。宿主检查 0 错误，保留 8 条基线警告。生产依赖审计 0 已知漏洞。

范围差异：自动化样本不等同于五篇真实微信稿；未实测 Obsidian、微信后台、设备字体及系统下载权限，未做真实库降级演练、全链路 P95/内存基准或每个故障注入。滚动以可唯一识别的文本块定位，歧义时退回插值；深色为近似模拟。回退见发行说明。
