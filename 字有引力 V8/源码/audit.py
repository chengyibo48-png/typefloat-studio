"""Check Blender re-open, scene inventory, embedded textures and binary glTF."""
import bpy, sys, os, struct, json, numpy as np
from pathlib import Path
here=Path(__file__).resolve().parent
root=Path(os.getenv('TF_OUT',here.parent if here.name=='源码' else here.parents[2]/'字有引力 V8'))
out=here/'test';out.mkdir(exist_ok=True)
files=sorted((root/'模型').glob('*.blend'))
assert len(files)==12
report=[]
for f in files:
    gl=f.with_suffix('.glb')
    raw=gl.read_bytes()
    magic,version,size,js,head=struct.unpack('<4sIII4s',raw[:20])
    assert magic==b'glTF' and version==2 and size==len(raw) and head==b'JSON'
    body=json.loads(raw[20:20+js])
    binbytes,kind=struct.unpack('<I4s',raw[20+js:28+js])
    data=raw[28+js:]
    assert kind==b'BIN\0' and binbytes==len(data)
    def chunk(view):
        q=body['bufferViews'][view];o=q.get('byteOffset',0)
        b=data[o:o+q['byteLength']]
        assert len(b)==q['byteLength']
        return b
    def decode(accessor):
        q=body['accessors'][accessor]
        b=chunk(q['bufferView'])
        dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'<u1'}[q['componentType']]
        dim={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[q['type']]
        a=np.frombuffer(b,dtype=dtype,count=dim*q['count'],offset=q.get('byteOffset',0))
        return a.reshape(-1,dim)
    assert len(body['animations'])==1
    clip=body['animations'][0]
    affected=[body['nodes'][a['target']['node']]['name'] for a in clip['channels']]
    assert 'Frame' in affected and 'Trigger' in affected
    maxT=0
    for tr in clip['samplers']:
        times=decode(tr['input']).ravel()
        maxT=max(maxT,times[-1])
        assert np.all(np.diff(times)>0) and np.all(np.isfinite(decode(tr['output'])))
    assert 5.95<maxT<6.01
    tris=0;uv=0;null=0
    for geom in body['meshes']:
        for primitive in geom['primitives']:
            at=primitive['attributes'];mat=body['materials'][primitive['material']]
            v=decode(at['POSITION']);a=decode(at['NORMAL']);t=decode(primitive['indices'])
            assert np.all(np.isfinite(v)) and np.all(np.isfinite(a)) and len(t)%3==0 and np.max(t)<len(v)
            assert np.min(np.linalg.norm(a,axis=1))>.88
            if 'baseColorTexture' in mat.get('pbrMetallicRoughness',{}):
                tex=decode(at['TEXCOORD_0'])
                assert np.all(np.isfinite(tex)) and len(tex)==len(v)
                uv+=1
            tris+=len(t)//3
            q=v[t.reshape(-1,3)];area=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)
            null+=int(np.sum(area<1e-10))
            if np.min(area)<1e-10:print('THIN',geom['name'],np.sum(area<1e-10))
    for im in body.get('images',[]):
        assert im['mimeType']=='image/png' and chunk(im['bufferView'])[:8]==b'\x89PNG\r\n\x1a\n'
    assert uv>0
    bpy.ops.wm.open_mainfile(filepath=str(f),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    ms=[o for o in s.objects if o.type=='MESH']
    assert all(o.data.polygons and o.active_material is not None and o.parent for o in ms)
    assert s.camera.name.startswith('Cover') and 'Side' in s.objects and 'Back' in s.objects and 'Frame' in s.objects
    assert s.frame_end==180 and s.render.fps==30 and s.frame_current==38
    assert len([o for o in ms if o.name.startswith('Glyph ')])==7
    assert sum(marker.name.startswith('EMIT') for marker in s.timeline_markers)==7
    for im in bpy.data.images:
        if im.type=='IMAGE' and im.source=='FILE':assert im.packed_file is not None,im.name
    s.frame_set(1); start=s.objects['Trigger'].rotation_quaternion.copy()
    s.frame_set(45); assert start.rotation_difference(s.objects['Trigger'].rotation_quaternion).angle>.05
    stat=dict(id=f.stem,meshes=len(ms),primitives=len(body['meshes']),pivots=len([o for o in s.objects if o.type=='EMPTY']),triangles=tris,zeroArea=null,channels=len(affected),duration=round(float(maxT),3),uv=uv,images=len(body.get('images',[])),materials=len(body['materials']),nativeSize=f.stat().st_size,glbSize=size)
    report.append(stat)
    print('CHECK',f.stem,'parts',len(ms),'tri',tris,'flat',null,'textures',stat['images'],flush=True)
(out/'audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf-8')
print('verified',len(report),flush=True)
