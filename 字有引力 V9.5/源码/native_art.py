"""Native complementary animation. This is an editable specimen of the interactive WebGL typography."""
import bpy,os,json,gzip,numpy as np,base64
from math import pi,sin,cos,tau,exp
from kit import BASE,vec,info,clean,tri,parts,SERIES
from mathutils import Vector,Quaternion
def lit(hex):
    data=[int(hex[j:j+2],16)/255 for j in (0,2,4)]
    return tuple(v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4 for v in data)+(1.,)
def aux(s,name,parent):
    o=bpy.data.objects.new(name,None);s.collection.objects.link(o);o.parent=parent;o.empty_display_size=.05
    return o
def tint(name,hex='FFFFFF',glow=.1,image=None):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True;mat.diffuse_color=lit(hex)
    bs=mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=bs.inputs['Emission Color'].default_value=lit(hex)
    bs.inputs['Emission Strength'].default_value=glow
    bs.inputs['Coat Weight'].default_value=.13
    bs.inputs['Roughness'].default_value=.341
    if image:
        path=BASE/'test'/(name+'.png')
        path.parent.mkdir(exist_ok=True)
        path.write_bytes(base64.b64decode(image))
        im=bpy.data.images.load(str(path),check_existing=False);im.pack()
        im.filepath_raw='//packed/'+path.name
        tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;tex.location=(-486,278)
        for key in ['Base Color','Emission Color']:
            mat.node_tree.links.new(tex.outputs['Color'],bs.inputs[key])
        bs.inputs['Specular IOR Level'].default_value=.06
    return mat
def printplate(s,root,name,image,outline,x,y,z,w,h):
    p=clean(outline)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(X-x,0.,Y-y) for X,Y in p],[],tri(p).tolist());mesh.update()
    uv=mesh.uv_layers.new(name='Print')
    for loop in mesh.loops:
        X,Y=p[loop.vertex_index]
        uv.data[loop.index].uv=((X-x)/w+.5,(Y-y)/h+.5)
    mesh.materials.append(tint(name,glow=.43,image=image))
    o=bpy.data.objects.new(name,mesh)
    s.collection.objects.link(o);o.parent=root;o.location=(x,-z,y)
    return o
def emboss(s,root,name,meshes):
    co=[];faces=[];indices=[]
    me=bpy.data.meshes.new(name)
    for j,(hex,src) in enumerate(meshes):
        p=np.frombuffer(base64.b64decode(src),dtype='<i2').astype(float).reshape(-1,3)/16000
        p=p[:,[0,2,1]];p[:,1]*=-1
        p,t=np.unique(p,return_inverse=True,axis=0)
        t=t.reshape(-1,3)
        positions=p[t]
        area=np.linalg.norm(np.cross(positions[:,1]-positions[:,0],positions[:,2]-positions[:,0]),axis=1)
        t=t[area>1e-9]
        faces+=(t+len(co)).tolist()
        co+=p.tolist()
        indices.extend([j]*len(t))
        slot='Relief - '+hex
        me.materials.append(bpy.data.materials.get(slot) or tint(slot,hex,.23 if j==2 else .071))
    me.from_pydata(co,[],faces);me.update()
    me.polygons.foreach_set('material_index',np.array(indices,dtype=np.int32))
    obj=bpy.data.objects.new(name,me);s.collection.objects.link(obj);obj.parent=root;obj.rotation_mode='XYZ'
    return obj
def lin(o):
    if o.animation_data and o.animation_data.action:
        for curve in o.animation_data.action.fcurves:
            for point in curve.keyframe_points:point.interpolation='LINEAR'
def relief(s,root,code,k):
    tag=code+str(k)
    q=json.loads(gzip.decompress((BASE/'data'/(tag+'.relief')).read_bytes()))
    unit=aux(s,'SPECIMEN - '+q['text'],root)
    well=info['well'];x,y,z,w,h=[well[a] for a in 'xyzwh']
    printplate(s,unit,tag+'-chamber',q['print'],vec(well['outline']),x,y,z-.055,w*1.032,h*1.04)
    X,Y,Z,W,H=info['counter']
    poly=[[-W*.5+.057,-H*.5+.017],[W*.5-.057,-H*.5+.017],[W*.5-.009,-H*.5+.073],[W*.5-.009,H*.5-.073],[W*.5-.057,H*.5-.017],[-W*.5+.057,H*.5-.017],[-W*.5+.009,H*.5-.073],[-W*.5+.009,-H*.5+.073]]
    events=sorted(marker.frame for marker in s.timeline_markers if marker.name.startswith('EMIT'))
    ports=info['outlets']
    for n,kind in enumerate(('counter','zero')):
        o=printplate(s,unit,tag+'-'+kind,q[kind],vec(poly)+[X,Y],X,Y,Z+.007,W,H)
        for f,flag in [(1,1),(12,1),(13,0),(events[-1]-1,0),(events[-1],1),(137,1),(138,0),(180,0)]:
            o.scale=(1,1,1) if n==flag else (.00001,)*3
            o.keyframe_insert(data_path='scale',frame=f)
        lin(o)
    for j,ink in enumerate(q['letters']):
        name='Glyph %02d | '%(j+1)+q['text'][j]
        g=emboss(s,unit,name,ink['meshes']);event=events[j]
        _,tx,ty,tz=ports[j%len(ports)]
        for f,(a,b,c,rot,size) in enumerate(ink['samples'],1):
            age=f-event
            spread=(j%2)*2-1
            depth=.48
            c=z-.008+(c-z)*.347
            if f<=33:
                t=np.clip((f-10-j*1.843)/10,0,1)
                t=t*t*(3-2*t)
                size*=max(.00001,t)
                a+=(x+w*.351-a)*(1-t);b+=(y-h*.205-b)*(1-t)
                rot+=spread*(1-t)*.42
            elif -4<=age<0:
                t=((age+5)/4)**1.57
                a+=(x-w*.408-a)*t;b+=(y-b)*t;size*=1-.99*t
            elif 0<=age<13:
                t=age/13;r=1-(1-t)**2.1
                p=2*info['index']+k
                arcHeight=[.553,.342,.861,.936,.052,.117,.136,.237,.683,.454,.491,.264][p]
                side=1 if code=='soda' else -spread if code=='flora' else spread
                slope=sin(pi*t)*side
                if code=='radio':slope=sin(t*pi*(3 if k else 2))*exp(-t*.71)
                a=tx-r*[2.002,2.164,1.82,1.691,2.19,2.018,2.03,1.86,1.97,2.03,1.94,2.216][p]
                b=ty+arcHeight*slope
                c=tz+.076+r*1.419;rot=(.098 if code in ('press','luna') else .317)*spread*(1-t)
                size=(.29+.417*sin(pi*t))*(1-t*t);depth=1
            elif age>=13:
                t=np.clip((f-128-j*2)/9,0,1)
                size*=max(.00001,t*t*(3-2*t))
                a+=(x+w*.379-a)*(1-t);b+=(y-h*.213-b)*(1-t)
            g.scale=(size,size*depth,size);g.location=(a,-c,b)
            g.rotation_euler.y=-rot
            g.keyframe_insert(data_path='location',frame=f)
            g.keyframe_insert(data_path='rotation_euler',frame=f,index=1)
            g.keyframe_insert(data_path='scale',frame=f)
        lin(g)
    s.frame_set(38)
def lighting(s,k):
    p=info['index']*2+k
    s.world=bpy.data.worlds.new('Softbox');s.world.use_nodes=True
    bg=s.world.node_tree.nodes.get('Background')
    hues=[
      ('FFE4C7','9AD6FF','FFB851'),('FFCA84','92D8FF','FCA74A'),
      ('FFFFDB','5ED2F1','7FFFF5'),('EBDFFF','7999FF','FB77E8'),
      ('FFEBC3','EFEBF8','FF7D50'),('E1ECFF','A8E8FF','788AFF'),
      ('BAD7FF','A5F8FF','ADEBFF'),('FFD19D','FFA978','FF7E46'),
      ('FFE2D7','FFDFE1','FFD069'),('FFF2DA','9FDFCF','CEF9CE'),
      ('FFCE97','FFCFBD','F88468'),('DCD2FF','71E8FF','FB68CA')][p]
    bg.inputs[0].default_value=lit('CBD5F9');bg.inputs[1].default_value=.27 if p in (1,3,6,7,11) else .374
    def coord(q):return q[0],-q[2],q[1]
    # Each edition's front strip and edge card has its own size, placement
    # and angle. Keep the lower fill broad so the trigger remains legible.
    main,edge,width,drop,lift=[
        ((-4.5,6.4,5),(4.3,4.2,-4),6.33,1.32,.94),
        ((-3.1,5,6),(4.1,1.9,-5),4.97,.84,.92),
        ((-4,6,5),(3,5.2,-4),6.76,1.61,.94),
        ((.8,5.1,5),(6.1,2.4,-4),5.29,1.14,.84),
        ((-4,6.8,4.8),(-2,4.8,-5),6.94,.92,.961),
        ((3,5.1,6),(-4,2.3,-5),6.51,1.18,.911),
        ((-5,6.4,4),(5.1,2.9,-4),4.68,.65,.983),
        ((3,6,5),(-5,2.8,-4.5),5.37,.778,.975),
        ((-4.6,5,6),(4.1,4.2,-5.4),5.61,1.15,.973),
        ((-3,6.8,4),(5.1,2.5,-5),6.5,1.385,.971),
        ((5,6,5.8),(-4,4.1,-5),5.535,.976,1.023),
        ((4,5.3,4),(-3.9,1.1,-5),5.17,.761,.873)][p]
    lights=[(main,873*lift,width,3.82,hues[0]),((5 if main[0]<0 else -5,2,4),327,2.8,6,hues[1]),(edge,1110,5,drop,hues[2]),((-3,-3,3),136,3.5,1.5,'FFECD3'),((-8,3,2),442,.773,5,'FEF9E7'),((1,1,8),218,1.06,4.4,'E9F7FF')]
    # A grazing strip dedicated to the feature on this edition.
    grazing,energy,span,band,hue=[
      ((4,.8,5),156,1.2,4.6,'B4E1FF'), ((-5,-2,3),131,4.3,.66,'96BDF0'),
      ((-3,4,-4),215,1.8,4.5,'98FFFF'), ((3,-3,1),104,4,.96,'9573FF'),
      ((.5,6,1),127,4,.9,'FFF3D9'), ((-6,1,2),136,.74,3,'97ECFF'),
      ((-5,4,1),176,5.6,.32,'C7F2FF'), ((-2,3,-4),166,3.1,.83,'FFAF59'),
      ((3,5,2),146,4.8,1.6,'FFD5D9'), ((-3,5,1),128,5,.82,'C2FFE8'),
      ((-5,-3,2),123,3.6,1.5,'FFDFB8'), ((3,2,-3),169,.66,4.9,'67FAFF')][p]
    lights[1]=(lights[1][0],289,2.9,5.8,hues[1])
    lights[5]=((1.2,.7,8),180,.84,4.7,'E9F7FF')
    lights.append((grazing,energy,span,band,hue))
    for n,(loc,e,w,h,col) in enumerate(lights):
        name=['Canopy','Fill','Hairline','Bounce','Lip strip','Face strip','Collector strip'][n]
        l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=e;l.color=lit(col)[:3]
        o=bpy.data.objects.new(name,l);s.collection.objects.link(o);o.location=coord(loc)
        o.rotation_euler=(-Vector(o.location)).to_track_quat('-Z','Y').to_euler();o.hide_set(True)
    # Off-axis cover view and a neutral side and reverse. Fit geometry points rather than the world origin.
    cloud=np.concatenate([p['v'][::max(1,len(p['v'])//156)] for p in parts if p['skin'] in (-1,k)])[:,[0,2,1]]
    cloud[:,1]*=-1
    for name,yaw,pitch,roll in [('Cover',info['yaw']-.1,info['pitch']+.027,info['roll']),('Side',0,0,0),('Back',pi-.41,.11,-.02)]:
        cam=bpy.data.cameras.new(name);cam.lens=69
        o=bpy.data.objects.new(name,cam);s.collection.objects.link(o)
        back=Vector((sin(yaw)*cos(pitch),-cos(yaw)*cos(pitch),sin(pitch)))
        quat=Quaternion(back,roll)@(-back).to_track_quat('-Z','Y')
        R=vec(quat.to_matrix())
        center=(cloud.min(0)+cloud.max(0))/2
        dist=22.
        for _ in range(6):
            pts=(cloud-center)@R
            frame=pts[:,:2]/(dist-pts[:,2:3])
            mid=(frame.min(0)+frame.max(0))/2
            center+=(R[:,:2]@mid)*dist
            width,height=np.ptp(frame,axis=0)
            dist*=max(width,height*1.6)*cam.lens/36/.834
        o.location=center+dist*vec(back);o.rotation_euler=quat.to_euler()
        if name=='Cover':s.camera=o
        o.hide_set(True)
    s.render.resolution_x=1920;s.render.resolution_y=1200;s.render.resolution_percentage=100
    s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True
    s.view_settings.view_transform='Khronos PBR Neutral'
    s.view_settings.look='None'
    s.view_settings.exposure=-.675
