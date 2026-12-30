"""Run with Python 3.11 + bpy 4.5 + mapbox_earcut + numpy. Build the 3D assets."""
import time,os,bpy,numpy as np,gzip,struct,importlib,sys
from pathlib import Path
from math import pi,cos,sin,sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
import kit as K
import craft
from kit import parts,info,pivots,BASE,SERIES,json
COLLECTION=json.loads((BASE/'collector.json').read_text('utf8'))
out=Path(os.getenv('TF_OUT',BASE.parent if BASE.name=='源码' else BASE.parent))/'模型'
out.mkdir(parents=True,exist_ok=True)
web=BASE/'data';web.mkdir(exist_ok=True)
names=['post','soda','press','luna','flora','radio']
def tr(f):
    t=[]
    for a in f:
        if len(a)==3:t.append(a)
        elif len(a)==4:t.extend(((a[0],a[1],a[2]),(a[0],a[2],a[3])))
        else:t.extend((a[0],a[j],a[j+1]) for j in range(1,len(a)-1))
    return np.asarray(t,dtype=np.int32)
def ambient(samples):
    for p in parts:p['tri']=tr(p['f']);p['tones']=[np.ones(len(p['v'])),np.ones(len(p['v']))]
    if samples:
        for k in (0,1):bakeOcclusion(k,samples)
def bakeOcclusion(active,samples):
    # Bake soft occlusion once in rest pose. Clear materials do not cast occlusion.
    start=time.perf_counter()
    verts=[];polys=[];k=0
    for p in parts:
        if p['skin'] not in (-1,active) or p['m'] in ('glass','glaze','strip','window','lens','water','clear','coating'):continue
        if 'PlateText' in p['name']:continue
        polys.extend(p['tri']+k);verts.extend(p['v']);k+=len(p['v'])
    if not samples:return
    print('BVH',len(verts),len(polys),flush=True)
    b=BVHTree.FromPolygons(verts,polys,all_triangles=True,epsilon=0)
    allp=[p for p in parts if p['skin'] in (-1,active) and p['m'] not in ('glass','glaze','strip','lamp','glow','window','lens','water','clear','screen')]
    v=np.concatenate([p['v'] for p in allp])
    nv=np.concatenate([p['n'] for p in allp])
    # Local AO is sampled using directions fixed in model space so joints share a continuous edge.
    src=list(map(Vector,v+nv*.0085))
    light=np.zeros(len(v));total=np.zeros(len(v))
    for i in range(samples):
        z=1-(i+.5)*2/samples;r=sqrt(1-z*z)
        D=[cos(i*2.399963)*r,sin(i*2.399963)*r,z];d=Vector(D)
        c=np.maximum(0,(nv*D).sum(axis=1));q=np.flatnonzero(c>.025)
        total+=c
        def cast():
            for j in q:
                t=b.ray_cast(src[j],d,.46)[3]
                yield 0 if t is None else (1-t/.46)**2
        light[q]+=np.fromiter(cast(),float,len(q))*c[q]
    ao=np.maximum(.29,1-1.03*light/np.maximum(total,.001))
    k=0
    for p in allp:
        num=len(p['v']);p['ao']=ao[k:k+num];k+=num
        # Broad N-gon caps have no interior vertices. Limit interpolation of edge occlusion over a large face.
        if np.max(np.ptp(p['v'],axis=0))>3.07:
            axes=np.argmax(np.ptp(p['v'],axis=0))
            wide=np.abs(p['n'][:,2])>.997
            p['ao'][wide]=.82+.18*p['ao'][wide]
        p['tones'][active]=p.pop('ao')
    print('AO',active,samples,round(time.perf_counter()-start,2),'s',flush=True)
def pack(code):
    buf=bytearray()
    meta=dict(info=info,joints=pivots,groups=[],pairedAO=True)
    groups={}
    for piece in parts:
        key=(piece['owner'],piece['m'],piece['skin'])
        l=groups.setdefault(key,[[]])
        if sum(len(p['v']) for p in l[-1])+len(piece['v'])>64500:l.append([])
        l[-1].append(piece)
    triTotal=0
    for (name,m,skin),batches in groups.items():
        for l in batches:
            k=0;idx=[]
            for p in l:idx.append(p['tri']+k);k+=len(p['v'])
            origin=K.vec(pivots[name][1])
            pos=np.concatenate([p['v'] for p in l])-origin
            assert abs(pos).max()<10.5,(name,pos.min(),pos.max())
            pos=np.rint(pos*3000).astype('<i2')
            normals=np.rint(np.concatenate([p['n'] for p in l])*127).astype('i1')
            occ=np.rint(np.concatenate([p['tones'][u] for u in ([0,1] if skin==-1 else [skin]) for p in l])*255).astype('u1')
            if skin==-1 and k%2:occ=np.append(occ,np.uint8(0))
            triangles=np.concatenate(idx)
            u=pos[triangles].astype('i4')
            size=np.cross(u[:,1]-u[:,0],u[:,2]-u[:,0])
            idx=triangles[np.any(size!=0,axis=1)].ravel().astype('<u2')
            hasWeft=any('weft' in p for p in l)
            meta['groups'].append([name,m,skin,k,len(idx),int(hasWeft)])
            triTotal+=len(idx)//3
            buf.extend(pos.tobytes());buf.extend(normals.tobytes());buf.extend(occ.tobytes())
            if hasWeft:
                uv=np.concatenate([craft.weft(p) for p in l])
                assert abs(uv).max()<15.99 and len(uv)==k,(name,uv.min(),uv.max())
                buf.extend(np.rint(uv*2048).astype('<i2').tobytes())
            buf.extend(idx.tobytes())
    t=json.dumps(meta,ensure_ascii=False,separators=(',',':')).encode('utf8')
    t+=b' '*(-len(t)%4)
    bs=gzip.compress(struct.pack('<I',len(t))+t+buf,compresslevel=6,mtime=0)
    (web/(code+'.bin')).write_bytes(bs)
    (web/(code+'.json')).write_text(json.dumps(meta,ensure_ascii=False,indent=1),'utf-8')
    print('WEB',code,len(parts),'objects',len(meta['groups']),'groups',triTotal,'tris',len(bs),'bytes',flush=True)
    return triTotal
traits={
    'ceramic':(0,.29,.48),'paint':(0,.36,.23),'lacquer':(0,.21,.52),'enamel':(.02,.26,.44),
    'rubber':(0,.63,.05),'satin':(0,.36,.23),'gel':(0,.18,.62),'silicone':(0,.51,.21),
    'silver':(.96,.26,.18),'steel':(.91,.23,.1),'brass':(.91,.25,.2),'bronze':(.86,.32,.12),
    'dark':(.09,.38,.08),'resin':(0,.24,.55),'velvet':(.12,.36,.18),'anodized':(.84,.35,.15),
    'paper':(0,.79,0),'bamboo':(0,.44,.3),'wood':(0,.4,.24),'silk':(.12,.33,.15),
    'linen':(0,.7,.08),'leather':(0,.61,.12),'suede':(0,.63,.08),'wrinkle':(.03,.62,.05),
    'mesh':(.2,.64,.03),'canvas':(0,.75,0),'glass':(.08,.15,.5),'black':(.19,.23,.42),
}
def finish(k):
    s=SERIES[info['index']]['skins'][k]
    c=s['colors'];v=s['finish']
    table={}
    def add(key,col,p,glow=0,alpha=1):
        table[key]=[col,*traits[p],p,glow,alpha]
    for i,m in enumerate(['shell','rim','accent','detail','gold','dark']):add(m,c[i],v[i])
    for m,col,p in [
        ('cream','FFF0D3','ceramic'),('white','FFFBEF','satin'),('black','0F1C26','black'),
        ('steel','D4DED9','steel'),('alloy','425665','anodized'),('rose','FF7790','resin'),
        ('coral','F65447','lacquer'),('orange','FF833A','resin'),('mint','35CFB9','enamel'),
        ('lemon','FFCC4B','enamel'),('grip',c[9],v[6]),('pad',c[1],v[6]),('sun',c[6],'resin'),
        ('seam','152731','rubber'),('trigger',c[8],'lacquer'),('screen','102633','black'),
        ('paper','FFF4DC','paper'),('velvet',c[9],'velvet'),('glass','A1E0EC','glass')]:
        add(m,col,p)
    add('wood','D49553','wood')
    add('walnut','874A31','wood')
    add('weave','EECA98' if k==0 else '342E4C','mesh')
    add('velour','771833' if k==0 else '23483B','velvet')
    add('glow',c[7],'gel',.75);add('lamp',c[6],'gel',.74)
    add('lens',c[7],'glass',.05,.195)
    add('clear','C0F4FF','glass',0,.185)
    add('glaze',c[7],'glass',0,.32)
    add('window',c[7],'glass',0,.2)
    add('water',c[3],'gel',.04,.52)
    add('wavelength',c[7],'gel',.04)
    add('signal','FC7153','enamel')
    add('strip','F2FEFF','resin',.4,.6)
    table=craft.enamels(info['index'],k,table,traits)
    for name,(rough,coat,_) in COLLECTION[2*info['index']+k]['surfaces'].items():
        table[name]=list(table[name])
        table[name][2:4]=[rough,coat]
    return table
def linear(value):
    a=(int(value[j:j+2],16)/255 for j in (0,2,4))
    return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in a)+(1.,)
def b(v):
    return v[0],-v[2],v[1]
def weaveMap(mat,c,kind):
    N=512 if kind in ('bamboo','wood','mesh','silk','paper','leather','linen','canvas') else 256
    y,x=np.mgrid[0:N,0:N]/N*2*pi
    rng=np.random.default_rng(sum(map(ord,kind)))
    dust=rng.random((N,N))-.5
    a=np.sin(x*16);b=np.sin(y*16)
    if kind=='bamboo':
        reed=23*y+.63*np.sin(x+y)+.49*np.sin(2*x+3*y)+.117*np.sin(5*x+y)
        h=.052*np.sin(reed)+.031*np.sin(2*reed+.49*np.sin(3*y))+.02*np.cos(71*y+.31*np.sin(x))+dust*.027
    elif kind=='wood':
        t=11*y+.66*np.sin(x*2+.86*np.cos(y))+.32*np.sin(5*x+y)+1.92*np.cos(2*y+x)
        h=.098*np.sin(t)+.062*np.sin(2*t+.412*np.sin(t*3))+.046*np.cos(5*y+.48*np.sin(x))+.032*np.cos(3*t)+dust*.038
    elif kind in ('mesh','silk','linen','canvas'):
        h=(.18*(a+b)+.28*(a-b)*np.sin(8*x)*np.sin(8*y)-.44*a*b+.22*dust)*(.673 if kind=='mesh' else .271 if kind=='silk' else .376)
    elif kind in ('silver','anodized','brass','bronze','steel'):
        h=.039*np.cos(y*46+.33*np.sin(x*7))+.026*np.cos(y*93)+dust*.037
    elif kind in ('leather','wrinkle','suede','rubber'):
        h=.095*np.cos(24*y+1.03*np.sin(x*5+y*17))*np.sin(18*x+1.22*np.cos(6*y+x))+.093*dust
    elif kind=='paper':
        fiber=(np.roll(dust,1,1)+dust+np.roll(dust,-1,1))/3
        h=dust*.041+.094*fiber+.017*np.sin(52*x+12*y)+.011*np.cos(88*y-9*x)
    elif kind in ('silicone','velvet','gel'):h=dust*(.026 if kind=='gel' else .051)
    else:return None
    if kind in ('wood','bamboo','mesh','silk','leather','linen','canvas'):
        h+=.012*np.cos(143*y+.41*np.sin(7*x+3*y))+.019*dust
    z=np.ones((N,N,4),np.float32);z[:,:,:3]=np.array([int(c[v:v+2],16)/255 for v in (0,2,4)])[None,None,:]*np.maximum(.11,1+h[:,:,None])
    im=bpy.data.images.new(mat.name.replace('/','_')+' weave',N,N,alpha=False)
    im.file_format='PNG';im.colorspace_settings.name='sRGB';im.pixels.foreach_set(np.clip(z,0,1).reshape(-1));im.pack()
    return im
def material(k,m):
    t,metal,rough,coat,kind,em,alpha=info['materials'][k][m]
    if m=='window':alpha=.065
    if m=='water':alpha=.21
    if m=='lens' and info['index']==5 and k==1:alpha=.064;em=.011
    mat=bpy.data.materials.new(m+' / '+kind)
    mat.diffuse_color=linear(t);mat.metallic=metal;mat.roughness=rough
    mat.use_nodes=True
    nodes=mat.node_tree.nodes;links=mat.node_tree.links
    bs=nodes.get('Principled BSDF')
    for key,x in [('Base Color',linear(t)),('Roughness',rough),('Metallic',metal),('Coat Weight',coat),('Coat Roughness',max(.1,rough*.56)),('Alpha',alpha),('Emission Color',linear(t)),('Emission Strength',em)]:
        bs.inputs[key].default_value=x
    if kind in ('silk','suede','linen','canvas'):
        bs.inputs['Sheen Weight'].default_value=.263 if kind=='silk' else .118
        bs.inputs['Sheen Roughness'].default_value=.325 if kind=='silk' else .72
        bs.inputs['Sheen Tint'].default_value=linear(t)
    if kind in ('silver','steel','anodized','silk','brass','bronze'):
        bs.inputs['Anisotropic'].default_value=.277 if kind=='silk' else .138
    im=weaveMap(mat,t,kind)
    if im:
        node=nodes.new('ShaderNodeTexImage');node.location=(-510,381);node.image=im
        links.new(node.outputs['Color'],bs.inputs['Base Color'])
    if im and kind in ('brass','silver','anodized','steel','bronze','leather','silk','wood','bamboo','mesh','linen','paper','rubber','silicone'):
        # UV-correlated micro-polish. The GLB retains its portable scalar roughness.
        lum=nodes.new('ShaderNodeRGBToBW');lum.location=(-375,690)
        links.new(node.outputs['Color'],lum.inputs[0])
        adjust=nodes.new('ShaderNodeMapRange');adjust.location=(-169,709)
        value=sum(a*b for a,b in zip(linear(t),(.213,.715,.072)))
        adjust.inputs['From Min'].default_value=value*.64
        adjust.inputs['From Max'].default_value=value*1.39
        adjust.inputs['To Min'].default_value=rough+.049
        adjust.inputs['To Max'].default_value=rough-.046
        links.new(lum.outputs[0],adjust.inputs[0]);links.new(adjust.outputs[0],bs.inputs['Roughness'])
    if alpha<1:
        mat.surface_render_method='BLENDED'
        mat.use_transparency_overlap=False
    if kind in ('canvas','mesh','rubber','suede','leather','silk','bamboo','wood','wrinkle','paper','linen'):
        # Source keeps editable grain and machining relief, the browser uses shared procedural patterns.
        scale=6 if kind in ('bamboo','wood') else 46 if kind in ('leather','wrinkle') else 125
        tex=nodes.new('ShaderNodeTexNoise');tex.location=(-650,60)
        tex.inputs['Scale'].default_value=scale;tex.inputs['Detail'].default_value=3.2
        bump=nodes.new('ShaderNodeBump');bump.location=(-300,-50)
        bump.inputs['Strength'].default_value=.154 if kind in ('silk','bamboo','wood','linen') else .196
        bump.inputs['Distance'].default_value=.009
        links.new(tex.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],bs.inputs['Normal'])
        if kind in ('bamboo','wood','linen','mesh','silk','canvas'):
            wave=nodes.new('ShaderNodeTexWave');wave.location=(-920,0)
            wave.bands_direction='Y' if kind in ('bamboo','wood') else 'X'
            wave.inputs['Scale'].default_value=14 if kind in ('bamboo','wood') else 52
            wave.inputs['Distortion'].default_value=6 if kind in ('bamboo','wood') else .4
            uv=nodes.new('ShaderNodeTexCoord');uv.location=(-1196,-12)
            links.new(uv.outputs['UV'],wave.inputs['Vector'])
            wave.inputs['Scale'].default_value=7.6 if kind=='bamboo' else 3.8 if kind=='wood' else 5.3
            wave.inputs['Distortion'].default_value=.28 if kind=='bamboo' else 1.61 if kind=='wood' else .144
            links.new(wave.outputs['Fac'],bump.inputs['Height'])
    return mat
def animate(s,code,k,arms):
    track=web/(code+str(k)+'.track')
    if not track.is_file():raise FileNotFoundError('Create the pivot tracks with node bake.cjs before exporting native assets')
    show=json.loads(track.read_text('utf8'))
    s.frame_start=1;s.frame_end=show['frames'];s.render.fps=show['fps']
    for name,f in show['markers']:s.timeline_markers.new(name,frame=f)
    for key,keys in show['keys'].items():
        if key not in arms:continue
        o=arms[key]
        # Blender axes (X,-Z,Y). Preserve the sign along a quaternion's shortest arc.
        samples=np.array(keys)
        for j in range(1,len(samples)):
            if np.dot(samples[j-1,3:7],samples[j,3:7])<0:samples[j,3:7]*=-1
        o.rotation_mode='QUATERNION'
        for prop,start,num in [('location',0,3),('rotation_quaternion',3,4),('scale',7,3)]:
            cols=samples[:,start:start+num]
            if np.max(np.ptp(cols,axis=0))<.00001:
                setattr(o,prop,cols[0]);continue
            for j,row in enumerate(cols):
                setattr(o,prop,row);o.keyframe_insert(data_path=prop,frame=j+1,group=key)
        if o.animation_data and o.animation_data.action:
            action=o.animation_data.action;action.name='TYPE FLOAT / '+code+' / '+key
            for curve in action.fcurves:
                for point in curve.keyframe_points:point.interpolation='LINEAR'
    s.frame_set(1)
def native(code,k,glb=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    title=SERIES[info['index']]['name']+'-'+SERIES[info['index']]['skins'][k]['name']
    key=f"{info['index']+1:02d}{'AB'[k]}-{title}"
    s.name='TF / '+key
    arms={};mats={};active={'Frame'}
    for piece in parts:
        if piece['skin'] not in (-1,k):continue
        own=piece['owner']
        while own and own not in active:
            active.add(own)
            own=pivots[own][0]
    for nm,(par,loc) in pivots.items():
        if nm not in active:continue
        o=bpy.data.objects.new(nm,None);s.collection.objects.link(o);arms[nm]=o
        o.empty_display_size=.106
        if par:
            o.parent=arms[par];o.location=b(K.vec(loc)-pivots[par][1])
        else:o.location=b(loc)
    for p in parts:
        if p['skin'] not in (-1,k):continue
        mat=p['m'];own=p['owner']
        if mat not in mats:mats[mat]=material(k,mat)
        data=bpy.data.meshes.new(p['name'])
        verts=p['v']-pivots[own][1]
        verts=verts[:,[0,2,1]];verts[:,1]*=-1
        data.from_pydata(verts.tolist(),[],p['f'])
        data.update()
        normal=p['n'][:,[0,2,1]];normal[:,1]*=-1
        data.polygons.foreach_set('use_smooth',np.ones(len(data.polygons),dtype=bool))
        data.normals_split_custom_set_from_vertices(normal.tolist())
        if any(q.type=='TEX_IMAGE' for q in mats[mat].node_tree.nodes):
            # Face-local planar seams use the reverse or side of a mould as a seam.
            uv=data.uv_layers.new(name='Craft')
            coords=np.empty((len(data.loops),2),dtype=np.float32)
            norm=np.empty((len(data.polygons),3),dtype=np.float32)
            data.polygons.foreach_get('normal',norm.ravel())
            nm=np.argmax(np.abs(norm),axis=1)
            ids=np.empty(len(data.loops),dtype=np.int32)
            data.loops.foreach_get('vertex_index',ids)
            axis=np.repeat(nm,np.asarray([len(a) for a in p['f']]))
            coords[:,0]=verts[ids,(axis==0).astype(int)]
            coords[:,1]=verts[ids,np.where(axis==2,1,2)]
            if 'weft' in p:coords=np.asarray(p['weft'][ids],dtype='f4')
            else:coords*=.751*COLLECTION[2*info['index']+k]['surfaces'].get(mat,(0,0,1))[2]
            uv.data.foreach_set('uv',coords.ravel())
        o=bpy.data.objects.new(p['name'],data);o.parent=arms[own]
        data.materials.append(mats[mat])
        s.collection.objects.link(o)
    path=out/key
    animate(s,code,k,arms)
    from native_art import relief,lighting
    relief(s,arms['Frame'],code,k)
    if glb:
        # glTF core uses the scalar. The editable Cycles file keeps its linked texture.
        reconnect=[]
        for mat in mats.values():
            tree=mat.node_tree
            for link in list(tree.nodes.get('Principled BSDF').inputs['Roughness'].links):
                reconnect.append((tree,link.from_socket,link.to_socket))
                tree.links.remove(link)
        bpy.ops.export_scene.gltf(filepath=str(path)+'.glb',export_format='GLB',export_yup=True,export_animations=True,export_animation_mode='ACTIVE_ACTIONS',export_frame_range=True,export_frame_step=1,export_optimize_animation_size=True,export_anim_slide_to_zero=True,export_cameras=False,export_lights=False,export_texcoords=True,export_normals=True,export_extras=False)
        for tree,source,dest in reconnect:tree.links.new(source,dest)
    # A clean, editable product studio with a selectable assembly root.
    lighting(s,k)
    s.frame_set(38)
    # Keep transforms and dependencies intact. Only the Outliner organisation changes.
    chapters=['01  机身和内衬  ·  Body','02  活动件  ·  Motion','03  背面机关  ·  Reverse','04  透明件  ·  Glass','05  示例文字  ·  Specimen','06  摄影棚  ·  Studio']
    folders=[]
    for n,label in enumerate(chapters):
        folder=bpy.data.collections.new(label);s.collection.children.link(folder)
        folder.color_tag='COLOR_0'+str([5,2,6,4,1,8][n])
        folders.append(folder)
    special=('Courier','LocalTrain','Fry','Medusa','Loupe','Compass','ShadowDisk','DarkSlide','Butterfly','Crane','Fader','Tuner','Cassette','Bak')
    for o in list(s.collection.objects):
        parent=o
        group=0
        while parent is not None:
            if parent.name.startswith('SPECIMEN'):
                group=4;break
            if parent.name.startswith(special):
                group=2;break
            if parent.name in arms and parent.name!='Frame':group=1
            parent=parent.parent
        if o.type in ('LIGHT','CAMERA'):group=5
        if group!=4 and o.type=='MESH' and o.active_material.name.split(' / ')[0] in ('window','glaze','clear','lens','strip','water'):group=3
        if group==0 and o.type=='MESH' and min(v[1] for v in o.bound_box)>.436:group=2
        folders[group].objects.link(o)
        s.collection.objects.unlink(o)
    guide=bpy.data.texts.new('阅读我 · TYPE FLOAT')
    pick=SERIES[info['index']]['skins'][k]
    guide.write('V9 · 典藏精修版\n'+COLLECTION[2*info['index']+k]['tag']+'\n'+key+'\n\n'+pick['story']+'\n'+pick['texture']+'\n\n播放第 1 至 180 帧查看六秒样片。第 38 帧为产品镜头。\n选中 Frame 可搬动整套玩具。运动支点带关键帧，按住父级可展开子网格。\n隐藏 05 集合可撤去字模、仓内衬景和计数牌。\nCover、Side、Back 是随附机位，F12 可用 Cycles 渲染。正反向棚灯设置见 cycles.py。\n网页里的输入、粒子、物理字仓和实时音效在互动预览中体验。')
    s['edition']='V9 / '+key
    s['detail']=COLLECTION[2*info['index']+k]['geo']
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D':continue
            sp=area.spaces.active;sp.overlay.show_overlays=False
            sp.shading.type='SOLID';sp.shading.color_type='TEXTURE';sp.shading.light='STUDIO'
            sp.shading.show_cavity=True;sp.shading.cavity_type='BOTH'
            sp.region_3d.view_rotation=s.camera.rotation_euler.to_quaternion()
            sp.region_3d.view_distance=10.6;sp.region_3d.view_perspective='PERSP'
    for o in s.objects:
        if o.type=='MESH' and o.active_material and o.active_material.name.split(' / ')[0] in ('window','glaze','clear','lens'):o.display_type='WIRE'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(path)+'.blend',compress=True,check_existing=False)
    print('NATIVE',key,len(s.objects),flush=True)
def main():
    args=sys.argv[1:]
    if '--' in args:args=args[args.index('--')+1:]
    use=[n for n in names if n in args] or names
    for name in use:
        start=time.perf_counter()
        bpy.ops.wm.read_factory_settings(use_empty=True)
        K.init(names.index(name))
        importlib.import_module(name).make()
        import cameos
        cameos.mount(names.index(name))
        import workshop
        workshop.decorate(names.index(name))
        craft.recolor(names.index(name))
        info['materials']=[finish(0),finish(1)]
        for p in parts:
            for k in (0,1):
                if p['skin'] in (-1,k):assert p['m'] in info['materials'][k],(name,k,p['m'])
        if 'onlynative' not in args:
            ambient(0 if 'quick' in args else 64 if 'final' in args else 16)
            pack(name)
        if 'native' in args or 'onlynative' in args:
            for k in (0,1):native(name,k)
        print('DONE',name,round(time.perf_counter()-start,2),'s',flush=True)
if __name__=='__main__':main()
