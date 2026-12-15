# Wei.zhong 技术分享资料

[打开钟威的技术作品集](https://tangyouyou.github.io/share/)

首页的四座岛分别介绍我独立开发 [DoD 值班 Agent](https://tangyouyou.github.io/share/#island-dod)、负责 [11 国大促保障](https://tangyouyou.github.io/share/#island-checkout)、统筹 [MySQL 存储治理](https://tangyouyou.github.io/share/#island-mysql) 和[带团队](https://tangyouyou.github.io/share/#island-team)的经历。点击岛屿可以先看项目中的关键决策，再读[完整复盘](https://tangyouyou.github.io/share/#work)或浏览[五份技术分享](https://tangyouyou.github.io/share/#talks)。

[三份项目分享](https://tangyouyou.github.io/share/#slides)位于海岛和项目复盘之间。每份选取两页，可以直接预览、打开高清原页，或阅读完整演示。

| 项目 | 第一页选读 | 第二页选读 |
| --- | --- | --- |
| DoD 值班 Agent | [三代架构 · 09](https://tangyouyou.github.io/share/#slides-dod-9) | [预读实验 · 39](https://tangyouyou.github.io/share/#slides-dod-39) |
| Checkout 大促保障 | [大促分级 · 13](https://tangyouyou.github.io/share/#slides-checkout-13) | [压测案例 · 21](https://tangyouyou.github.io/share/#slides-checkout-21) |
| MySQL 存储治理 | [成本拆解 · 17](https://tangyouyou.github.io/share/#slides-mysql-17) | [空间回收 · 22](https://tangyouyou.github.io/share/#slides-mysql-22) |

本地可直接在浏览器打开 `index.html`。3D 场景使用本地 [Three.js](assets/three.LICENSE.txt)。不支持 WebGL 的设备会显示静态地图，仍可打开项目和分享。首页与 Harness 演示文稿共用[一分钟短片《熵减》](assets/dod-entropy-60s.mp4)，点击播放时才加载视频。

## 分享主题

### 1. Checkout 大促稳定性保障

[在浏览器中预览 Checkout 大促稳定性保障](https://tangyouyou.github.io/share/checkout-stability.html) · [下载 PPTX](https://tangyouyou.github.io/share/Supply%20Chain%20Checkout%E5%A4%A7%E4%BF%83%E7%A8%B3%E5%AE%9A%E6%80%A7%E4%BF%9D%E9%9A%9C.pptx)

围绕 Checkout 大促流量高峰，介绍容量评估、筹备流程、压测与演练、扩缩容和限流、性能优化，以及大促案例与后续方向。

### 2. DoD 值班机器人架构

[在浏览器中查看 DoD 值班机器人架构](https://tangyouyou.github.io/share/Supply%20Chain%20Dod%20bot%20%E6%9E%B6%E6%9E%84.html#1)

以一条 P0 告警调查为主线，梳理机器人从请求受理、上下文准备、只读取证、结论整理、消息投递，到故障兜底、经验积累和效果评估的流程。

### 3. MySQL 存储优化

[在浏览器中预览 MySQL 存储优化分享](https://tangyouyou.github.io/share/mysql-storage.html) · [打开 PDF 文件](https://tangyouyou.github.io/share/Supply%20Chain%20MySQL%20%E5%AD%98%E5%82%A8%E4%BC%98%E5%8C%96%E5%88%86%E4%BA%AB.pdf)

从存储治理指标和跨团队协作出发，介绍冷热数据隔离与归档、碎片整理、MiniDB、压缩和字段级优化等治理方法。

### 4. LLM、RAG 与 Agent 原理入门

[在浏览器中查看 LLM、RAG 与 Agent 原理入门](https://tangyouyou.github.io/share/LLM%E3%80%81RAG%20%E4%B8%8E%20Agent%20%E5%8E%9F%E7%90%86%E5%85%A5%E9%97%A8.html#1)

用统一示例讲解 LLM、RAG、Workflow 与 Agent 的分工，涵盖 LLM 训练与生成、RAG 检索与重排、Agent 工具调用循环，以及强化学习和奖励设计。

### 5. DoD 值班机器人的 Agent Harness

[在浏览器中查看 DoD 值班机器人的 Agent Harness](https://tangyouyou.github.io/share/dod-agent-harness.html#1)

从下单超时、订单却已写入的案例出发，介绍[三代调查架构](https://tangyouyou.github.io/share/dod-agent-harness.html#9)、[评测方法](https://tangyouyou.github.io/share/dod-agent-harness.html#14)和[决定关闭资料预读的实验](https://tangyouyou.github.io/share/dod-agent-harness.html#39)。
