# 苍穹跃迁：最后一班星邮 · AI 试玩入口

这是静态说明，不运行游戏。查玩法和验收步骤请打开 [AI 玩家与验收手册](https://raw.githubusercontent.com/nineanswerer/solaris-drift-starpost/main/docs/ai-player/SKILL.md)。

- [正式游戏（需要支持 WebGL 的浏览器）](https://nineanswerer.github.io/solaris-drift-starpost/)
- [规则核对基线 29ebccc 的源码](https://raw.githubusercontent.com/nineanswerer/solaris-drift-starpost/29ebcccb2e61b5a5bb7480829527c528af7ac679/index.html)
- [启动与结算脚本](https://raw.githubusercontent.com/nineanswerer/solaris-drift-starpost/main/docs/ai-player/solaris_agent.js)

打开游戏后，先从明亮封面进入航站，再选择任务或无尽飞行。正式航程约 80 秒；收集光芯、穿青环，争取点亮三站。检修道保命，特快道提高事件得分。按实时 HUD 判断技能，不能靠抓取页面文本在 WebGL 里开飞机。

验收时注明版本和证据类型，未触发与失败分别记录。自动化状态检查不能替代真人手感；录像不能用于推断真实输入延迟或帧率。
