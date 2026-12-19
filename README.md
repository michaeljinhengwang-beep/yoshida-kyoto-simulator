# 京都大学模拟器 · 自由选修

**[打开网页直接游玩](https://michaeljinhengwang-beep.github.io/yoshida-kyoto-simulator/)**　·　[旧版本存档 · 第四版离线包](https://github.com/michaeljinhengwang-beep/yoshida-kyoto-simulator/releases/download/v4.0.0/Yoshida-Kyoto-IV.html)

在支持 WebGL 2 和 gzip 流解压的浏览器中打开。手机首次约需载入 54 MB，桌面约 93 MB。网页和离线文件的进度分开保存在本机浏览器。

![入学日，钟楼东翼的锁门与白石澪](docs/electives.jpg)

## 人物图鉴

标题页选「人物图鉴」，拖动查看正面和背面，切换近景与全身。白石澪的头部由 Blender 曲面网格构成，眨眼与口型跟随脸部表面。另三位人物和两套玩家穿搭沿用原有 Rocketbox 人体与动画，绑定新发饰、护具、眼镜、背包和随身物品。自由漫步单独保留原来的装扮。

![白石澪在钟楼后门与新生会面](docs/mio.jpg)

## 自由选修 · 第一周

选择「开始第一周」登记入学。第一天是 4 月 6 日，试玩到 4 月 13 日回访。按 **E** 和眼前的人或场景互动，**P** 打开手机，手机上直接点时钟。正常步行不扣课时。手机里的「今日」有快行入口，想自己找路可以按路牌走。

- 周一和白石澪绕过锁住的门，决定从球场边还是雨廊走。进新生研讨室后，选一个地标，拖动画面把转角留在画面里。按 **F** 或点快门拍照。给《空一节》加时段、读者和范围，再看一名新生怎样试走。
- 在手机课表中试听九门选修。周二的生活经济学和声音采集冲突，周四运动与体能和信息设计冲突。交作品后能看到反馈。新生研讨和分组汇报为共同课。
- 「消息」里可以聊天、约见、请假和补约。回复由本地规则生成。周三午休在和葵拼桌、去球馆参加陆的半场练习、独处之间选择。传球、换人和掩护会改变结果。
- 「生活」里可以进食、训练、打零工和休息。在「今日」结束一天。周日睡醒后，到食堂看看靠窗的桌子，互动查看回访与本周记录。
- 进度保存在当前浏览器，登记新生时会覆盖该浏览器里的第一周存档。选择「生活」中的「存档并回到标题」可切回自由漫步。课程、人物和校园变化为虚构设计。

## 自由漫步

从京都大学正门走到钟楼，在图书馆盖章，或搭公交和地铁去清水坂、伏见稻荷。也可以切换到术师，在同一座校园里施放术式、展开领域。

![游戏内京都大学吉田校区钟楼和大楠树](docs/yoshida.jpg)

本作支持手机触控及电脑键鼠。三片区域通过交通和地图相连。建筑、地形与商店依公开资料近似还原，部分场所可进入。站间路程和运行时间有所压缩，不能用于实地导航。

## 本地构建

在装有 Git、Node.js 和 npm 的电脑上运行以下命令。已在 Windows 上用 Node.js 24、Edge 和 WebGL 2 验证。

```sh
git clone https://github.com/michaeljinhengwang-beep/yoshida-kyoto-simulator.git
cd yoshida-kyoto-simulator
npm ci
npm run build
```

双击生成的 **`dist/京都大学模拟器.html`**，用支持 WebGL 2 的 Edge 或 Chrome 打开。约 136 MB 的单文件内含游戏资源，可离线运行。仓库根目录的 `index.html` 是构建模板。

游戏渲染上限为 1920 × 1080。按 Esc 可调画面档位、帧率和术式音效。角色、旅印、余额和纪念品保存在当前浏览器本地。移动游戏文件或换浏览器可能读不到旧进度。

运行 `npm run build:pages`，可以生成 `dist/pages/` 静态网站。把此目录放到 HTTPS 服务器或 localhost 下即可使用。本站由 `gh-pages` 分支发布，加载器会校验每一块资源，网络中断时可以在当前页面继续载入。

## 手机触控

建议横屏。左侧摇杆轻推步行、推到底奔跑。右侧滑动转向，双指开合调整镜头。点右下角跳跃，点小地图切换地点。菜单中可乘车、查看行囊或调整画质。

点右上角「角色」选择术师。右下角可释放三种攻击和领域，演出时点右上角提前发射或跳过。五条悟起飞后可长按上升和下降，点降落自动着陆，遇到遮挡可在菜单返回起飞点。

手机默认 30 帧，提供流畅、平衡、精细三个画质档，缩小纹理和阴影，按设备选择渲染尺寸。通过 `npm run test:mobile` 可在 Edge 模拟多指触控、横竖屏切换、飞行、投篮及乘车，真机速度与可用内存取决于设备。

## 键鼠

| 按键 | 操作 |
| --- | --- |
| P | 手机，查看日程、聊天、学业与手记 |
| WASD · Shift · 空格 | 移动、奔跑、跳跃 |
| 鼠标拖动或方向键 · 滚轮 | 转动镜头、调整距离 |
| V · Q · H | 切换第一或第三人称、按住看正面、隐藏界面 |
| E · I | 就近互动、查看行囊和旅印 |
| M · 1 / 2 / 3 | 区域地图、直达京都大学 / 清水寺 / 伏见稻荷 |
| B · Enter | 公交地铁、乘车时快进到站 |
| C · J / K / L | 选择角色、朝镜头方向施放三种攻击 |
| G · 空格 | 展开或解除领域、演出期间跳过起手 |
| F · 空格 / X · Z | 五条悟起飞或降落、升降、回起飞点 |

## 术式

先按 **C** 选择角色。选伏黑惠按 **J / K / L** 召唤玉犬、鵺、满象，按钮同样支持触屏。结印后会切入式神特写，按空格或点「出击」可以提前进入实战。按 **G** 可看嵌合暗翳庭的结印、影池与式神登场。选五条悟按 **J / K / L** 分别施放苍、赫、虚式「茈」，蓄力时按空格可以直接发射。

三名术师的攻击命中 NPC 即致死，店员死亡时暂停交易。切换角色或在本区换视点会保留结果，按当前区域的数字键重新载入可恢复。领域可空放，内部施放的招式不会伤及外界。

![实机画面，影庭、苍、赫和虚式茈](docs/techniques.jpg)

## 代码与复验

- `src/main.js` 负责输入、区域和镜头，`src/arts.js` 控制术式时序。领域、投射物和姿势在游戏中实时渲染。
- `src/presence.js` 和 `src/defeat.js` 管理角色命中、倒地与消散。游戏使用 Three.js、WebGL 2 和 GLSL。场景资源以预处理数据随代码提供。
- `npm test` 生成调试版，用本机 Edge 离线测试三名角色的九种攻击、移动 NPC、重复命中、领域隔离与十处商铺店员关联。设置环境变量 `BROWSER_CHANNEL=chrome` 可改用已安装的 Chrome。

- `npm run test:week` 测试日程、课程与社交规则。用 `node build.cjs qa` 和 `node qa/elective.cjs` 跑完整桌面流程，触屏版用 `node build.cjs touchqa` 和 `node qa/elective.cjs mobile`。运行 `node qa/electiveCampusRoutes.cjs` 复验校园落点与步行路线。
- `src/elective.js` 接入校园和手机。课程、社交、校园场景和时间推进分别在 `electiveStudy.js`、`electivePeople.js`、`electiveCampus.js` 和 `electiveWeek.js`。

## Blender 工程

网页直接读取预先导出的网格。编辑模型时可用 Blender 4.5 在项目根目录依次执行以下命令。四个生成脚本分别写入 qa 目录的可编辑工程和 src 的数据。最后两步将游戏内的白石澪以问候姿势组合成分件模型，保留关节原点。嘴部动画与眼睛着色器在游戏内执行。

```sh
blender -b --factory-startup --python art/mioSculpt.py
blender -b --factory-startup --python art/mioKit.py
blender -b --factory-startup --python art/electiveCostume.py
blender -b --factory-startup --python art/studentKit.py
npm run build
node art/mioFigure.mjs
blender -b --factory-startup --python art/mioFigure.py
```

## 来源与许可

非官方同人项目，与京都大学、寺社、交通机构或原作方无隶属关系。五条悟和伏黑惠的术式与领域含日语短台词，和程序合成的音乐、音效一起播放。按 Esc 或点暂停可开关「术式声音」。素材与第三方软件各自的署名、许可和范围见 [CREDITS.txt](CREDITS.txt) 与 [licenses](licenses/)。角色与原作设定的权利归原权利人所有。

地理数据 © OpenStreetMap contributors，按 ODbL 1.0 提供。另使用国土地理院高程数据和国土交通省 Project PLATEAU 的京都市数据。部分植被素材来自 Wildfire Games 的 0 A.D.，采用 CC BY-SA 3.0。
