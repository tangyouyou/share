# Wei.zhong 技术分享资料

[打开钟威的技术作品集](https://tangyouyou.github.io/share/)

四个主题收录五份分享。点击灯塔可阅读 DoD 的 Agent Harness 设计，旁边的架构入口展示一次值班调查的完整流程。其他三座岛分别介绍 Checkout 大促保障、MySQL 存储优化和 LLM 与 Agent 原理。

本地可直接在浏览器打开 `index.html`。不支持 WebGL 的设备也能通过静态地图和文字目录访问全部分享。3D 场景使用本地 [Three.js](assets/three.LICENSE.txt)。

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

从一次 UAT 错库调查出发，讲解值班机器人怎样选择取证工具、管理会话上下文、交付调查结果，以及怎样用执行记录评估改动。
