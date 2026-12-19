import bpy, zipfile
from pathlib import Path
d=Path('dist/Atelier').resolve()
names=['Yoshida','Classmates','Neighbors','Athletics','AfterClass']
files=[]
for i,n in enumerate(names):
    path=d/(n+'.blend')
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    objs=[v for v in bpy.context.scene.objects if v.type=='MESH']
    print('OK',n,len(objs),'mesh objects',sum(len(z.data.vertices) for z in objs),'vertices',sum(z.data.shape_keys is not None for z in objs),'morph objects',[(z.name,z.location[:]) for z in objs[:2]])
    assert len(objs)>5
    files.append(path)
target=d.parent/'吉田-人物与场景-Blender.zip'
if (d.parent/'Mio.blend').is_file():
    source=d.parent/'Mio.blend'
    bpy.ops.wm.open_mainfile(filepath=str(source),load_ui=False,use_scripts=False)
    assert any(o.type=='MESH' for o in bpy.context.scene.objects)
    files.append(source)
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as out:
    for f in files:
        out.write(str(f),f.name)
    out.write('art/yoshida/README.md','制作与编辑说明.md')
    out.write('CREDITS.txt','CREDITS.txt')
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    print('Archive validated',z.namelist(),target.stat().st_size)
