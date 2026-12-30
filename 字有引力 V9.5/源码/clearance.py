"""V9 component clearance survey, in kit design units. Run after forge.py and bake.cjs.

In the model's authoring basis, compare a named pair of triangle soups at
every sample of the six-second animation, using both original vertices and
the indexed, quantized triangles actually shipped in the offline web page.
A positive sampled distance is NOT a mathematical lower bound on clearance.
"""
from pathlib import Path
import sys, gzip, struct, json, hashlib, importlib, os, time
ROOT = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
# Never let the local cycles.py shadow Blender's add-on at startup.
sys.path[:] = [p for p in sys.path if Path(p).resolve() != ROOT]
os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import bpy
from mathutils import Quaternion
from mathutils.bvhtree import BVHTree
import numpy as np
sys.path.insert(0,str(ROOT))
import kit as K, forge, cameos, workshop, craft

# Reference and probe mesh names. The metric is restored before each test.
CASES=[
 [('硬印座与伸缩红唇','Nozzle:Die / hard shoe','StampLip:Ink / rolled face'),
  ('邮戳齿与棘爪背梁','Rotor:Index / detent','Dog:Pawl / beak')],
 [('钟镜与秒针','Frame:Quartz','Seconds:Seconds / enamel'),
  *[('偏心销与连杆衬套 '+str(j+1),'ConnectingRod:Crank / liner','Wheel%d:Crank / pin'%j) for j in range(3)]],
 [('泡膜与后方液环','Lip:Fluid','FilmBubble:Bubble / water skin'),
  ('泵头止挡与折囊凸缘','PumpHead:Pump stop','Pump:Pump / annular bead')],
 [('错拍发光触须 1–2','Filament0:Photophore / sheath','Filament1:Photophore / sheath'),
  ('错拍发光触须 3–4','Filament2:Photophore / sheath','Filament3:Photophore / sheath')],
 [('给纸轮与压印轮','PressRoll:Delivery roll','LowerRoll:Impression cylinder'),
  ('纸头与给纸轮','PressRoll:Delivery roll','PaperTongue:News / leader')],
 [('游标玻璃与刻度底板','Frame:Metric / bed','Vernier:Vernier / glass'),
  ('游标刻线与刻度底板','Frame:Metric / bed','Vernier:Vernier / hairline')],
 [('相邻光圈叶片及抛光边 '+str(j+1)+'–'+str(j+2),'Blade%d:Iris blade|Iris / polished arris'%j,'Blade%d:Iris blade|Iris / polished arris'%(j+1)) for j in range(8)],
 [('剪式撑杆交叉点 '+str(j+1),'BarUp%d:Scissor / rod'%j,'BarDown%d:Scissor / rod'%j) for j in range(2)],
 [('内层花瓣滚边与金口 '+str(j+1),'Flower%d:Opening'%j,'Inner%d:Petal fringe'%j) for j in range(2)],
 [('上下双管竹节','Flower0:Node','Flower1:Node'),
  ('上下双管缠线','Flower0:Winding','Flower1:Winding')],
 [('编织网经线与纸盆','Horn:Grille / warp','Diaphragm:Dished diaphragm'),
  ('编织网纬线与纸盆','Horn:Grille / weft','Diaphragm:Dished diaphragm')],
 [('后挡膜与振盆','Horn:Transducer / film','Diaphragm:Dished diaphragm'),
  ('环形灯带与振盆','Horn:Wave / radial strip','Diaphragm:Dished diaphragm')]
]

def web_mesh(code):
    """Attach exact vertex and face slices from the delivery binary to kit parts."""
    raw=(ROOT/'data'/(code+'.bin')).read_bytes()
    data=gzip.decompress(raw)
    h=4+struct.unpack_from('<I',data)[0]
    meta=json.loads(data[4:h])
    assert meta['joints']==json.loads(json.dumps(K.pivots)), 'pivot mismatch'
    bins={}
    for p in K.parts:
        key=(p['owner'],p['m'],p['skin'])
        bins.setdefault(key,[]).append(p)
    for own,mat,k,n,m,uv in meta['groups']:
        pos=np.frombuffer(data,'<i2',count=3*n,offset=h).reshape(-1,3)
        h+=(10+(k==-1)+4*uv)*n+(n%2 if k==-1 else 0)
        faces=np.frombuffer(data,'<u2',count=m,offset=h).astype(np.int32).reshape(-1,3)
        h+=2*m
        parts=bins[own,mat,k]
        # Triangles need not be internally ordered. Their upper index bound
        # is monotone across part boundaries in a packed batch.
        bound=np.maximum.accumulate(faces.max(axis=1))
        start=0; tri=0
        while start<n:
            p=parts.pop(0)
            v=p['v']-K.pivots[own][1]
            end=start+len(v)
            vv=pos[start:end]
            assert np.array_equal(np.rint(v*3000),vv),('stale web mesh',code,p['name'])
            tt=int(np.searchsorted(bound,end))
            ff=faces[tri:tt]-start
            assert np.all((ff>=0)&(ff<len(vv)))
            p['web']=(vv.astype(float)/3000.,ff)
            start=end;tri=tt
        assert tri==len(faces)
    assert h==len(data) and all(not v for v in bins.values())
    return hashlib.sha256(raw).hexdigest()

def poses(track):
    result={}
    n=track['frames']
    for own,(parent,xyz) in K.pivots.items():
        local=np.tile(np.eye(4),(n,1,1))
        if own in track['keys']:
            for j,key in enumerate(track['keys'][own]):
                x,z,y,w,i,k,h,a,c,b=key
                local[j,:3,3]=(x,y,-z)
                local[j,:3,:3]=np.asarray(Quaternion((w,i,h,-k)).normalized().to_matrix())*[a,b,c]
        else:
            local[:,:3,3]=np.array(xyz)-(K.pivots[parent][1] if parent else 0.)
        result[own]=result[parent]@local if parent else local
    return result

def load_mesh(sel,skin,web):
    own,part=sel.split(':',1)
    vv=[];ff=[];index=0
    for p in K.parts:
        if p['skin'] in (-1,skin) and own==p['owner'] and p['name'] in part.split('|'):
            if web:v,f=p['web']
            else:v,f=p['v']-K.pivots[own][1],forge.tr(p['f'])
            vv.append(v);ff.append(index+f)
            index+=len(v)
    if not vv:raise ValueError('missing part: '+sel)
    return np.vstack(vv), np.vstack(ff).tolist()

def survey(a,b,k,trans,web):
    pa,pb=[trans[x.split(':')[0]] for x in (a,b)]
    va,fa=load_mesh(a,k,web)
    vb,fb=load_mesh(b,k,web)
    tree=BVHTree.FromPolygons(va.tolist(),fa,all_triangles=True)
    cache={}
    near=[];collisions=[]
    # Sample both directions. A short sleeve's rim may get close to the
    # middle of a pin even when the pin's cap vertices stay well clear.
    def indices(v):
        return np.unique(np.r_[v.argmin(axis=0),v.argmax(axis=0),
            np.linspace(0,len(v)-1,min(42,len(v)),dtype=int)])
    ia,ib=indices(va),indices(vb)
    # A long flat link has vertices only at its ends. Sample its actual
    # surface below the midline as well, including both ends of the z-axis.
    def midsurface(t,v):
        lo,hi=v.min(axis=0),v.max(axis=0)
        x,y,z=(lo+hi)*.5
        return [t.find_nearest((x,y,q))[0] for q in (lo[2],z,hi[2])]
    for j,(A,B) in enumerate(zip(pa,pb)):
        # Preserve the physical metric if A also stretches (e.g. the soda lip).
        metric=np.linalg.norm(A[:3,:3],axis=0)
        basis=A[:3,:3]/metric
        assert np.allclose(basis.T@basis,np.eye(3),atol=2e-6)
        rot=basis.T@B[:3,:3]; shift=basis.T@(B[:3,3]-A[:3,3])
        signature=np.r_[metric,rot.ravel(),shift].round(9).tobytes()
        if signature not in cache:
            t=tree if np.max(abs(metric-1))<1e-6 else BVHTree.FromPolygons((va*metric).tolist(),fa,all_triangles=True)
            v=vb@rot.T+shift
            test=BVHTree.FromPolygons(v.tolist(),fb,all_triangles=True)
            count=len(t.overlap(test))
            sample=min(min(t.find_nearest(pt)[3] for pt in v[ib].tolist()+midsurface(test,v)),
                       min(test.find_nearest(pt)[3] for pt in (va[ia]*metric).tolist()+midsurface(t,va*metric)))
            cache[signature]=count,sample
        count,sample=cache[signature]
        if count:collisions.append([j+1,count])
        near.append(sample)
    return dict(triangles=[len(fa),len(fb)],frameTests=len(near),poses=len(cache),verticesPerFrame=[len(ia),len(ib)],extraSurfaceProbesPerMesh=3,
                sampledGapMin=round(min(near),7),sampledGapMax=round(max(near),7),
                nearestFrame=int(np.argmin(near))+1,overlapFrames=collisions)

def run(code):
    i=forge.names.index(code)
    K.init(i)
    importlib.import_module(code).make()
    cameos.mount(i);workshop.decorate(i);craft.recolor(i)
    try:binary=web_mesh(code)
    except (KeyError,IndexError,AssertionError) as e:
        print('Pending new web binary',code,e,flush=True)
        binary=None
    entries=[]
    for k in (0,1):
        track=(ROOT/'data'/(code+str(k)+'.track')).read_bytes()
        clip=json.loads(track)
        trans=poses(clip)
        for label,a,b in CASES[2*i+k]:
            name='%02d%s'%(i+1,'AB'[k])
            entry=dict(skin=name,binarySHA256=binary,trackSHA256=hashlib.sha256(track).hexdigest(),
                       label=label,reference=a,probe=b,frames=clip['frames'],fps=clip['fps'])
            for web in ([False,True] if binary else [False]):
                result=survey(a,b,k,trans,web)
                entry['web' if web else 'source']=result
                print(name,label,'BIN' if web else 'KIT',result['sampledGapMin'],'intersections',len(result['overlapFrames']),flush=True)
            entries.append(entry)
    return entries

def save(rows,start):
    rows.sort(key=lambda r:r['skin'])
    out=ROOT/'test'/'clearance.json'
    out.parent.mkdir(exist_ok=True)
    complete=len(rows)==sum(map(len,CASES)) and all('web' in r for r in rows)
    nbad=sum(bool(r[mesh]['overlapFrames']) for r in rows for mesh in ('source','web') if mesh in r)
    result=dict(method='每个轨道采样帧，对指定零件的全部三角面执行 BVH 表面相交检测。间隙为双方分别抽取最多 48 个顶点与 3 个中部表面点到对方三角面的最近距离抽样，单位为设计单位。只验证列出的配对，不覆盖帧间、完全内含或其他组件。',pairs=len(rows),bothMeshesChecked=complete,overlappingTests=nbad,results=rows)
    out.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    print('complete',complete,'pairs',len(rows),'overlapping tests',nbad,'sec',round(time.time()-start,2),flush=True)
    if not complete or nbad:sys.exit(1)

if __name__=='__main__':
    start=time.time()
    rows=[]
    for code in forge.names:rows+=run(code)
    save(rows,start)
