# 字有引力 · 3D 吐槽枪的 Skills 选用指南

按 V5「星邮航线」的网页源码和现有截图整理。建议先选 4 个，其他技能等到对应任务再加。这里的技能给 Codex 提供工作方法，安装后还需要实际修改、测试和对比效果。

## 第一轮先做什么

第一轮先测满仓与发射的耗时，再调扳机节奏、字仓惯性和玻璃高光。目标是让人看清每个字从晃动、出仓到落成一句话的全过程。

| 优化目标 | Skill 与源码 | 安装量约 | 这版可以怎么用 | 对应文件或函数 |
|---|---|---:|---|---|
| 扳机手感 | [game-feel](https://www.skills.sh/gamedev-skills/awesome-gamedev-agent-skills/game-feel) · [源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-feel/SKILL.md) | 43.1K | 首字给清晰回应，普通字轻弹，重音稍强，句末收住。静音时也要看懂。 | app.js · tickShots()、flight.js · score() |
| 字仓物理 | [physics-tuning](https://www.skills.sh/gamedev-skills/awesome-gamedev-agent-skills/physics-tuning) · [源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/physics-tuning/SKILL.md) | 33.5K | 调漂移、阻尼与碰壁回弹。短句晃得活泼，满仓时能分开、停稳。 | motion.js · drift() |
| 水光与字形 | [threejs-shaders](https://www.skills.sh/cloudai-x/threejs-skills/threejs-shaders) · [源码](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-shaders/SKILL.md) | 47.0K | 玻璃边缘接光，中央让出文字，降低水纹与字边争抢对比度的情况。 | chamber.js、letters.js、jet.js |
| 满仓性能 | [threejs-performance](https://www.skills.sh/cloudai-x/threejs-skills/threejs-performance) · [源码](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-performance/SKILL.md) | 31.1K | 分开测首次编译、碰撞计算、渲染耗时。区分静置局部重绘与连发时的整帧重绘。 | motion.js、app.js · animate() |

在项目根目录 `D:\试验` 下，下面两条命令会选择首批 4 个技能，面向 Codex，保留交互确认。也可以删掉不需要的技能名。这里只列命令，未执行安装。

```powershell
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill game-feel physics-tuning --agent codex
npx skills add cloudai-x/threejs-skills --skill threejs-shaders threejs-performance --agent codex
```

## 按需求补充

| 优化目标 | Skill 与源码 | 安装量约 | 这版可以怎么用 | 对应文件或函数 |
|---|---|---:|---|---|
| 机械动画 | [threejs-animation](https://www.skills.sh/cloudai-x/threejs-skills/threejs-animation) · [源码](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-animation/SKILL.md) | 53.6K | 把 GLB 机械动作与程序控制的回弹对齐，检查长按结束时的复位。 | app.js · mixer.setTime() |
| 漆面与金属 | [threejs-materials](https://www.skills.sh/cloudai-x/threejs-skills/threejs-materials) · [源码](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-materials/SKILL.md) | 46.5K | 拉开奶油色外壳、珐琅漆与黄铜的粗糙度差异，让兔子驾驶舱保持醒目。 | finish.js、app.js |
| 立体中文字 | [threejs-geometry](https://www.skills.sh/cloudai-x/threejs-skills/threejs-geometry) · [源码](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-geometry/SKILL.md) | 44.9K | 对比短句几何字和长句实例化文字的厚度、轮廓与开销。 | letters.js · letterSet()、glyph.js |
| 触控与命中 | [threejs-interaction](https://www.skills.sh/cloudai-x/threejs-skills/threejs-interaction) · [源码](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-interaction/SKILL.md) | 43.6K | 核对扳机、握把与旋钮的点击范围，区分点按、拖动和双指缩放。 | app.js · onpointerdown、onpointerup |
| 手机布局 | [game-ui-ux](https://www.skills.sh/gamedev-skills/awesome-gamedev-agent-skills/game-ui-ux) · [源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/game-ui-ux/SKILL.md) | 42.9K | 让新用户能发现握把装填、枪尾换色。竖屏长句避开工具栏和屏幕边缘。 | template.html、flight.js · compose() |
| 机械音效 | [audio-design](https://www.skills.sh/gamedev-skills/awesome-gamedev-agent-skills/audio-design) · [源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/disciplines/audio-design/SKILL.md) | 36.2K | 区分装填、水泡、单字与句末声。保留默认静音，控制连续发射时的叠加音量。 | foley.js、app.js |
| 浏览器测试 | [web-game-playtest](https://www.skills.sh/gamedev-skills/awesome-gamedev-agent-skills/web-game-playtest) · [源码](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/web-engines/web-game-playtest/SKILL.md) | 9.1K | 沿用 Playwright，补触控、手势取消、横竖屏切换和断网重开，核对截图与字数。 | check05.cjs、build.cjs |
| 离线体积 | [threejs-asset-pipeline](https://www.skills.sh/cloudai-x/threejs-skills/threejs-asset-pipeline) · [源码](https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-asset-pipeline/SKILL.md) | 29.0K | 对比 GLB 大小、解码成本和首次可操作时间，确保动画轨道与节点名保留。 | optimize.mjs、build.cjs |
| 模型精修 | [blender-hardsurface-modeling](https://www.skills.sh/el4cteo/blender-skills/blender-hardsurface-modeling) · [源码](https://github.com/EL4CTEO/blender-skills/blob/main/skills/blender-hardsurface-modeling/SKILL.md) | 3.5K | 只在改 Blender 基础模型时参考，检查外壳倒角、握把接缝和机械件间隙。先核对版本。 | 海盐蜜桃汽水.blend、_studio/v2_*.py |

网页源码位于 `_studio/viewer`。V5 的水波、文字和星屑由网页实时绘制，修改它们不需要重新导出 Blender 模型。单独选装时，每次只运行下方需要的一行。

```powershell
npx skills add cloudai-x/threejs-skills --skill threejs-animation --agent codex
npx skills add cloudai-x/threejs-skills --skill threejs-materials --agent codex
npx skills add cloudai-x/threejs-skills --skill threejs-geometry --agent codex
npx skills add cloudai-x/threejs-skills --skill threejs-interaction --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill game-ui-ux --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill audio-design --agent codex
npx skills add gamedev-skills/awesome-gamedev-agent-skills --skill web-game-playtest --agent codex
npx skills add cloudai-x/threejs-skills --skill threejs-asset-pipeline --agent codex
npx skills add el4cteo/blender-skills --skill blender-hardsurface-modeling --agent codex
```

## 可以直接交给 Codex 的任务

### 1. 先量出 100 字满仓的成本

> 用 $threejs-performance 和 $physics-tuning 检查 V5。用相同浏览器、视角和分辨率对比 5 字、12 字、13 字和 100 字。分别记录静置、拖动急停、连续发射时的帧耗中位数和第 95 百分位数，单独记录首次发射。把碰撞循环、文字更新与渲染分开计时。只在测到瓶颈后提出修改，保留现有离线能力。说明测试设备与限制。

满仓时 `motion.js` 的双层循环每个模拟子步最多检查 100 × 99 ÷ 2 = 4,950 对字。提前跳过、距离筛选会减少实际求解量。这个上限只用来确定测量位置。现有测试脚本会改写时间，测帧耗时要使用真实时间。

### 2. 让吐槽听得出轻重，看得清标点

> 用 $game-feel 调整「不想加班！」和「好，收到……明天再说！」的发射反馈。沿用 score() 和 tickShots()。让首字迅速响应，普通字轻弹，逗号和省略号停顿，末字落稳。保留一次一段、按住连发和减少动态效果模式。给出修改前后同一时刻的截图，并验证静音时也能认出开始与结束。

### 3. 保住透明感和中文可读性

> 用 $threejs-shaders 检查字仓玻璃和文字。相同视角对比 12 个和 13 个纯汉字，再试「嗨👩‍🎨，小兔！」和 100 字长句。看字边厚度、玻璃反光、字形重叠和标点位置，分别检查薄荷青、蜜桃粉、星紫。保留现有 WebGL 渲染器，并检查 390 × 844 竖屏的最终落字。

这里特意选择 12 字和 13 字，因为 `letters.js` 对符合条件的短句尝试生成几何字，更长的句子改用字形图集。彗尾和部分星屑画在 `flight.js` 的 Canvas 上，调整这些效果时要单独检查这一层。

### 4. 验证手机和离线交互

> 用 $web-game-playtest 和 $threejs-interaction 复用 check05.cjs。在桌面与手机触控模拟下验证单击只发一段、按住连续发、从扳机拖开不误发、双指缩放后不残留按压、换色不扣段数。测试纯汉字 100 字不重不漏、101 字拦截、带表情和空行的输入。断网重新打开互动预览，记录失败截图和控制台错误。把触控模拟和真机性能结果分开写。

## 贡献者、版本和审计

- [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) 约 1.81 万星。上表的手感、物理、界面、音效和试玩技能来自此仓库。
- [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) 约 5,700 星，维护上表的 Three.js 技能。示例面向 Three.js r188 和 glTF Transform 4.5。本项目锁定 Three.js 0.181.2 和 glTF Transform 4.2.1，使用示例前核对接口，保留单文件离线预览。
- [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) 约 7,600 星。仓库面向 Blender 5.2 / 5.3，本地 V2 审计记录为 4.5.10 LTS。可以先参考造型原则，涉及脚本和工具时另查兼容性。
- 以上安装量来自查询时各技能的 [skills.sh](https://www.skills.sh/) 详情页，K 表示千。所列 13 项的 Gen Agent Trust Hub、Socket 和 Snyk 均显示 Pass。审计状态和版本可能变化，安装前可点击各行的源码，复核 SKILL.md、引用的脚本及权限。通过扫描不代表已在本项目实测。
