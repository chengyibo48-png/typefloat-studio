# 游戏制作 · 第二轮 Skills 选用指南

《字有引力》的首批 13 个技能已安装到当前项目。以下 12 个是本轮新筛出的候选，均未安装。示例围绕一个可选的「星邮投递」挑战模式展开，现有自由吐槽功能保持原样。

## 先选能做出一局的技能

如果只选两个，优先考虑 `game-loop` 与 `design-game-encounters`。前者负责把一个想法做成能重复玩的作品，后者帮助设计每一轮的选择和难度。已经安装的 `game-feel` 可以处理操作反馈，`web-game-playtest` 可以验证实际流程。

| 方向 | 技能与来源 | 约安装量 | 用在哪里 | 建议的验证方式 |
|---|---|---:|---|---|
| 可玩的一局 | [game-loop](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/game-loop) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/workflows/game-loop/SKILL.md) | 9.0K | 安排开局、行动、结算与重开，反复试玩并改进。 | 赢、输各一次，点重玩时分数和计时都归零。 |
| 难度与节奏 | [design-game-encounters](https://skills.sh/mengto/skills/design-game-encounters) · [mengto 源码](https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/design-game-encounters/SKILL.md) | 2.5K | 安排每轮目标、出现时机、提示和失误后的恢复时间。 | 先静止信箱，再移动信箱，最后两只交错。每轮只增加一种难点。 |
| 手机适配 | [build-mobile-threejs-games](https://skills.sh/mengto/skills/build-mobile-threejs-games) · [mengto 源码](https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/build-mobile-threejs-games/SKILL.md) | 2.5K | 处理多点触控、横竖屏、后台恢复、音频解锁和画质分级。 | 发射中旋转屏幕，判定不重复，字数和剩余时间连续。 |
| 存档与恢复 | [save-systems](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/save-systems) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/save-systems/SKILL.md) | 35.3K | 划分局内状态和长期记录，处理旧版本存档与异常。 | 只记最高分、关卡和偏好。清空或损坏存档后仍能开局。 |

## 根据制作阶段补充

| 方向 | 技能与来源 | 约安装量 | 用在哪里 | 建议的验证方式 |
|---|---|---:|---|---|
| 玩法原型 | [prototype-fast](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/prototype-fast) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/workflows/prototype-fast/SKILL.md) | 31.9K | 用少量占位素材试一种机制，比较两种方案再决定取舍。 | 对比点按择时与拖动瞄准，分别记录首次成功率、误触和再玩意愿。 |
| 一页策划案 | [game-docs](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/game-docs) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/workflows/game-docs/SKILL.md) | 22.0K | 梳理目标、规则和功能状态，让文档里的数值与代码保持一致。 | 写清整段计分、超时判定与重开规则，列出每项的验收方式。 |
| 每日挑战 | [procedural-gen](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/procedural-gen) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/procedural-gen/SKILL.md) | 33.9K | 用种子生成可复现的目标顺序和位置，并验证可达性。 | 相同日期与版本生成同一组信箱。每次生成都有可命中的时机。 |
| 可视化关卡编辑 | [build-game-map-editor](https://skills.sh/mengto/skills/build-game-map-editor) · [mengto 源码](https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/build-game-map-editor/SKILL.md) | 2.3K | 关卡多起来后，在浏览器中摆放目标、预览、校验并导出草稿。 | 改动草稿不会污染正式关卡或玩家存档，导出再导入位置不变。 |

## 按玩法选择

| 方向 | 技能与来源 | 约安装量 | 用在哪里 | 建议的验证方式 |
|---|---|---:|---|---|
| 文字解谜 | [puzzle](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/puzzle) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/genres/puzzle/SKILL.md) | 30.7K | 面向格子类玩法，实现规则、撤销、判定与可解性检查。 | 把散落的字按顺序送入方格，验证关卡有解且撤销可还原。 |
| 成长数值 | [rpg](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/rpg) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/genres/rpg/SKILL.md) | 31.8K | 从期望升级时长倒推经验曲线、属性和奖励，并用表格或脚本查异常。 | 比较不同熟练度下解锁第二款外观所需的局数，检查是否突然变难。 |
| 移动角色 | [game-ai](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/game-ai) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-ai/SKILL.md) | 35.2K | 设计角色状态、感知、移动和寻路。适合需要反应和决策的目标。 | 小机器人巡逻、注意到来信、移动接收，最后回到原路线。 |
| 分支剧情 | [dialogue-systems](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/dialogue-systems) · [gamedev-skills 源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/dialogue-systems/SKILL.md) | 32.9K | 用对话节点、条件和变量记录选择，组织多条故事线路。 | 小兔根据投递结果回信，验证失败、成功、再次投递三条分支都可继续。 |

## 一段可以直接试用的提示词

在选装前两个技能后，可以用下面的任务检验它们与现有项目的配合。

> 使用 $game-loop 和 $design-game-encounters，在《字有引力》现有 Three.js 项目中加一个独立的「星邮投递」挑战入口，保留原来的自由吐槽模式和离线打开能力。先做三轮，从静止信箱到移动信箱，再到两个交错信箱。每次扣动只判定一次，整段只计一次分。用首字发出的时刻判断命中，等待后续字飞完期间暂停挑战计时。无论命中或错过，都给玩家清楚的反馈。能结算、重试、回到自由模式。用 $web-game-playtest 验证 5 字和 100 字两种情况，记录命中判定、计分和重开后的状态。默认不保存输入原文。

## 项目安装命令备查

以下命令仅供选装，未在本次查询中执行。在 `D:\试验` 按需运行对应行。安装前可通过表格中的源码链接复核 SKILL.md 和引用的脚本。

```powershell
# 可玩的一局与配套功能
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill game-loop --agent codex
npx skills add mengto/skills --skill design-game-encounters --agent codex
npx skills add mengto/skills --skill build-mobile-threejs-games --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill save-systems --agent codex

# 制作阶段
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill prototype-fast --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill game-docs --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill procedural-gen --agent codex
npx skills add mengto/skills --skill build-game-map-editor --agent codex

# 可选玩法
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill puzzle --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill rpg --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill game-ai --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill dialogue-systems --agent codex
```

## 核验与取舍

- [GameDev Agent Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) 约 1.81 万星。通用技能中部分代码示例采用 Godot 或 Python，接入本项目时按现有 JavaScript 和 Three.js 实现。
- [MengTo/Skills](https://github.com/MengTo/Skills) 约 1.41 万星。表中三个来自该仓库的技能面向 Three.js 或浏览器游戏。
- 以上安装量取自查询时的技能详情页，K 表示千。所列 12 个候选的 Gen Agent Trust Hub、Socket 和 Snyk 均显示 Pass。扫描结果会变化，也不能代替项目试用。
- [level-design](https://www.skills.sh/gamedev-skills/awesome-gamedev-agent-skills/level-design) 查询时显示 Snyk Warn，暂未列入推荐。现阶段可先用 `design-game-encounters` 解决目标出现、难度与奖励节奏问题。
