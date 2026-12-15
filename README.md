# 京都大学模拟器 · 吉田的秋天 IV

**[打开网页直接游玩](https://michaeljinhengwang-beep.github.io/yoshida-kyoto-simulator/)**　·　[下载第四版桌面离线包](https://github.com/michaeljinhengwang-beep/yoshida-kyoto-simulator/releases/download/v4.0.0/Yoshida-Kyoto-IV.html)

在支持 WebGL 2 和 gzip 流解压的浏览器中打开。手机首次约需载入 58 MB，桌面约 97 MB，完成后自动进入京都大学正门。网页和离线文件的进度分开保存。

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

双击生成的 **`dist/京都大学模拟器.html`**，用支持 WebGL 2 的 Edge 或 Chrome 打开。约 137 MB 的单文件内含游戏资源，可离线运行。仓库根目录的 `index.html` 是构建模板。

游戏渲染上限为 1920 × 1080。按 Esc 可调画面档位、帧率和术式音效。角色、旅印、余额和纪念品保存在当前浏览器本地。移动游戏文件或换浏览器可能读不到旧进度。

运行 `npm run build:pages`，可以生成 `dist/pages/` 静态网站。把此目录放到 HTTPS 服务器或 localhost 下即可使用。本站由 `gh-pages` 分支发布，加载器会校验每一块资源，网络中断时可以在当前页面继续载入。

## 手机触控

建议横屏。左侧摇杆轻推步行、推到底奔跑。右侧滑动转向，双指开合调整镜头。点右下角跳跃，点小地图切换地点。菜单中可乘车、查看行囊或调整画质。

点右上角「角色」选择术师。右下角可释放三种攻击和领域，演出时点右上角提前发射或跳过。五条悟起飞后可长按上升和下降，点降落自动着陆，遇到遮挡可在菜单返回起飞点。

手机默认 30 帧，提供流畅、平衡、精细三个画质档，缩小纹理和阴影，按设备选择渲染尺寸。通过 `npm run test:mobile` 可在 Edge 模拟多指触控、横竖屏切换、飞行、投篮及乘车，真机速度与可用内存取决于设备。

## 键鼠

| 按键 | 操作 |
| --- | --- |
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

先按 **C** 选择角色。选伏黑惠按 **G** 可看嵌合暗翳庭的结印、影池与式神登场。选五条悟按 **J / K / L** 分别施放苍、赫、虚式「茈」，蓄力时按空格可以直接发射。

三名术师的攻击命中 NPC 即致死，店员死亡时暂停交易。切换角色或在本区换视点会保留结果，按当前区域的数字键重新载入可恢复。领域可空放，内部施放的招式不会伤及外界。

![实机画面，影庭、苍、赫和虚式茈](docs/techniques.jpg)

## 代码与复验

- `src/main.js` 负责输入、区域和镜头，`src/arts.js` 控制术式时序。领域、投射物和姿势在游戏中实时渲染。
- `src/presence.js` 和 `src/defeat.js` 管理角色命中、倒地与消散。游戏使用 Three.js、WebGL 2 和 GLSL。场景资源以预处理数据随代码提供。
- `npm test` 生成调试版，用本机 Edge 离线测试三名角色的九种攻击、移动 NPC、重复命中、领域隔离与十处商铺店员关联。设置环境变量 `BROWSER_CHANNEL=chrome` 可改用已安装的 Chrome。

## 来源与许可

非官方同人项目，与京都大学、寺社、交通机构或原作方无隶属关系。公开构建使用合成音效与音乐。素材与第三方软件各自的署名、许可和范围见 [CREDITS.txt](CREDITS.txt) 与 [licenses](licenses/)。角色与原作设定的权利归原权利人所有。

地理数据 © OpenStreetMap contributors，按 ODbL 1.0 提供。另使用国土地理院高程数据和国土交通省 Project PLATEAU 的京都市数据。部分植被素材来自 Wildfire Games 的 0 A.D.，采用 CC BY-SA 3.0。
