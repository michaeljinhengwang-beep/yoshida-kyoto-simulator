# 吉田校区的角色与场景

游戏直接读 `src` 下的预处理数据。要修改源模型，可在安装依赖后的项目根目录执行下列命令。已使用 Blender 4.5.4、Node.js 24 与 Edge 验证。调用 Blender 时可将命令名换成本地可执行文件的路径。

```sh
node art/yoshida/rig.mjs
blender --background --factory-startup --python-exit-code 2 --python art/yoshida/people.py
blender --background --factory-startup --python-exit-code 2 --python art/yoshida/commons.py
blender --background --factory-startup --python-exit-code 2 --python art/yoshida/commons.py -- --neighbors
blender --background --factory-startup --python-exit-code 2 --python art/yoshida/uniform.py
blender --background --factory-startup --python-exit-code 2 --python art/yoshida/festival.py
node art/yoshida/icons.cjs
npm run test:year
npm run build
```

## 可编辑资产

| 输出到 `dist/Atelier` | 内容 | 游戏数据 |
| --- | --- | --- |
| Yoshida.blend | 两位可操控新生及七名剧情人物的头部、眼口形态键、头发、日常服和随身物品 | campusFigureData.js |
| Classmates.blend | 十六名校园常驻角色，保留编辑用衣物和远景简模 | campusDailyData.js |
| Neighbors.blend | 十六套独立的路人模型，供校园人流、车站、商家与乘客复用 | campusNeighbors.js |
| Athletics.blend | 九名上场者的两队球服、球鞋和号码，游戏中接到相应角色的头和骨架 | campusMatchData.js |
| AfterClass.blend | 棚架、灯笼、教具、舞台、运动器材、自行车、河岸街屋、踏石和纪念物等四十个部件 | campusPropData.js |

白石澪沿用项目中独立制作的模型。上面的五个文件可由代码重建，重新执行命令会覆盖导出物。脚本是生成流程的源文件，若在 Blender 里另行编辑请另存副本。

## 单位、绑定和绘制

- 生成曲面时以毫米计，Y 向上，Z 朝角色正面。写入 Blender 时变换为米制的 (x, −z, y)，场景为 Z 向上。引擎使用米和 Y 向上，移动角色朝局部 −Z。
- `rig.mjs` 从现有 Microsoft Rocketbox 动作资源中提取关节位置与静止变换，生成 `bind.json` 和 `figureSkeleton.js`。基础待机、行走、跑步和坐姿沿用兼容动作。身体、衣服和头部由本目录脚本创建。授权见仓库根目录 CREDITS.txt 和 licenses。
- `faces.py` 按下颌、颧骨、额头、鼻梁、眼睑、眉弓和嘴唇的参数制作各自的面部。以曲面光线求交确定眼、眉、嘴的位置。眨眼、笑眼和口型使用形态键。虹膜由 `src/figurePaint.js` 在运行时绘制。Blender 的实体视图只显示顶点色，预览完整眼神请看游戏图鉴。
- `hair.py` 与 `commons.py` 使用有方向的曲线截面铺发束，分开制作前发、鬓角和后发。头发通过头骨挂点运动，马尾叠加跟随。服装在 `tailor.py`、`satchel.py` 和 `uniform.py` 中制作。常驻角色共享部分裁片和动作，头部单独生成。
- `bake.py` 在 Blender 中采样附近曲面的遮蔽并写入顶点色。`atelier.py` 生成面、绑定权重、远景简模和压缩的三角网格。游戏用 `src/figureMesh.js` 还原位置、颜色、形态键与每点最多两组关节权重。`src/bodyLanguage.js` 在基础动作之后按实际关节长度对齐车把、踏板、训练器材和篮球。
- `festival.py` 与 `rituals.py` 的模型保留车轴、握持处等局部原点。重复的棚架、灯笼、台阶和建筑可实例化。场景碰撞路径在 `src/yearWorld.js`、`src/yearFair.js`、`src/yearRiver.js` 与 `src/electiveCampus.js` 中独立设置。

## 复验

```sh
node qa/models/render.cjs leads:0:0 leads:1.57:0 daily:0:0 daily:2.25:0
node build.cjs qa
node build.cjs touchqa
node qa/album.cjs
node qa/album.cjs mobile
node qa/yearGround.cjs
node qa/yearIntervals.cjs
node qa/yearFaces.cjs
node qa/yearRoutes.cjs
node qa/yearSport.cjs
node qa/yearSport.cjs mobile
node qa/yearScenes.cjs
```

如需在本机打包源文件，在根目录运行 `blender --background --factory-startup --python-exit-code 2 --python qa/blenderProof.py`。它逐个打开工程，核对模型并打包。如果已有 `dist/Mio.blend`，压缩包也会收录这份原版工程。

图鉴与实景预览均由本机浏览器运行游戏渲染。手机检查是触控和视口模拟，真机内存、发热、下载速度和帧率需要看设备。
