"""Type Float 08. Parametric toy parts shared by the Blender and browser builds.
Design space is x right, y up, z toward the user. Authoring unit = one tenth of a body length.
Mesh coordinates remain in design space until the joint hierarchy is assembled.
"""
import sys,json,numpy as np
from pathlib import Path
from math import *
from contextlib import contextmanager
from mapbox_earcut import triangulate_float64
BASE=Path(__file__).resolve().parent
SERIES=json.loads((BASE/'series.json').read_text('utf-8-sig'))
parts=[];pivots={};info={};names=[]
owner='Frame';style=-1
def init(i):
    global owner,style
    pivots.clear();parts.clear();info.clear()
    owner='Frame';style=-1
    info.update(index=i,proxies=[],outlets=[],lamps=[],labels=[])
    pivots['Frame']=(None,[0,0,0])
@contextmanager
def rig(id,x=0,y=0,z=0):
    global owner
    p=owner
    if id not in pivots:pivots[id]=(p,[x,y,z])
    owner=id
    try:yield
    finally:owner=p
@contextmanager
def skin(k):
    global style
    old=style
    style=k
    try:yield
    finally:style=old
def hit(key,x,y,z,w,h,d,rz=0):
    info['proxies'].append([key,owner,x,y,z,w,h,d,rz])
def port(x,y,z=0):
    info['outlets'].append([owner,x,y,z])
def norm(a):
    return a/np.maximum(1e-10,np.linalg.norm(a,axis=-1,keepdims=True))
def vec(x):return np.array(x,dtype=float)
def rz(a):return vec([[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1]])
def ry(a):return vec([[cos(a),0,sin(a)],[0,1,0],[-sin(a),0,cos(a)]])
def rx(a):return vec([[1,0,0],[0,cos(a),-sin(a)],[0,sin(a),cos(a)]])
def rotation(rot):
    if rot is None:return np.eye(3)
    if isinstance(rot,(float,int)):return rz(rot)
    if np.ndim(rot)==2:return rot
    return rz(rot[2])@ry(rot[1])@rx(rot[0])
def put(name,m,v,f,n=None):
    v=np.array(v,dtype=float).reshape((-1,3))
    if len(f)<1:return
    if n is None:
        n=np.zeros_like(v)
        for poly in f:
            a,b,c=v[list(poly[:3])]
            u=np.cross(b-a,c-a);n[list(poly)]+=u/(np.linalg.norm(u) or 1)
    n=norm(vec(n).reshape(-1,3))
    if not np.isfinite(v).all() or not np.isfinite(n).all():raise ValueError(name)
    parts.append(dict(name=name,m=m,v=v,f=f,n=n,owner=owner,skin=style))
    return parts[-1]
def move(p,c0,c1,rot):
    r=rotation(rot)
    p['v']=(p['v']-c0)@r.T+c1
    p['n']=p['n']@r.T
    return p
@contextmanager
def swing(x,y,z,rot):
    i=len(parts)
    yield
    for p in parts[i:]:move(p,vec((x,y,z)),vec((x,y,z)),rot)
def grid(rings,k,loop=False):
    out=[]
    for j in range(rings if loop else rings-1):
        a=j*k;b=((j+1)%rings)*k
        out.extend([(a+i,a+(i+1)%k,b+(i+1)%k,b+i) for i in range(k)])
    return out
def bez(path,n=8):
    """path entries [xy, xy line / cx cy x y quadratic / c1 c2 xy cubic]"""
    a=vec(path[0]);out=[a]
    for seg in path[1:]:
        q=vec(seg).reshape(-1,len(a))
        if len(q)==1:out.append(q[0])
        else:
            for t in np.linspace(1/n,1,n):
                s=1-t
                if len(q)==2:out.append(s*s*a+2*t*s*q[0]+t*t*q[1])
                else:out.append(s**3*a+3*t*s*s*q[0]+3*t*t*s*q[1]+t**3*q[2])
        a=q[-1]
    return np.asarray(out)
def rounded(points,r=.1,n=5):
    out=[]
    p=vec(points)
    for i,b in enumerate(p):
        a,c=p[i-1],p[(i+1)%len(p)]
        d=min(r if np.ndim(r)==0 else r[i],np.linalg.norm(a-b)*.49,np.linalg.norm(c-b)*.49)
        if d<1e-6:out.append(b);continue
        k=b+norm(a-b)*d;l=b+norm(c-b)*d
        out.extend([(1-t)**2*k+2*t*(1-t)*b+t*t*l for t in np.linspace(0,1,n+1)])
    return vec(out)
def ellipse(x,y,a,b=None,N=48,exp=1):
    t=np.arange(N)*tau/N
    def p(v):return np.sign(v)*np.abs(v)**exp
    return np.column_stack((x+a*p(np.cos(t)),y+(b or a)*p(np.sin(t))))
def rectangle(x,y,w,h,r=.06,N=5):
    r=max(.0001,min(r,w*.499,h*.499))
    return np.asarray([(x+u*(w*.5-r)+cos(t)*r,y+v*(h*.5-r)+sin(t)*r)
        for j,(u,v) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])
        for t in np.linspace(j*pi/2,(j+1)*pi/2,N+1)])
def clean(points):
    p=vec(points)
    p=p[np.linalg.norm(np.roll(p,1,axis=0)-p,axis=1)>1e-6]
    x,y=p.T
    if np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)<0:p=p[::-1].copy()
    return p
def outward(points):
    u=norm(np.roll(points,-1,axis=0)-points)
    a=np.column_stack((u[:,1],-u[:,0]))
    b=norm(a+np.roll(a,1,axis=0))
    return b,b/np.maximum(.6,np.sum(b*a,axis=1))[:,None]
def tri(p):
    return triangulate_float64(np.ascontiguousarray(p),np.array([len(p)],dtype=np.uint32)).astype(int).reshape((-1,3))
def plate(name,p,z,d,m,b=.02,S=3):
    p=clean(p);k=len(p);a,off=outward(p)
    b=max(.00008,min(b,d*.492))
    # A perimeter with true circular edge highlights and explicit planar normals.
    levels=[];normals=[]
    for sign in (-1,1):
        for t in np.linspace(0,pi/2,S+1)[::sign]:
            q=p-off*b*(1-cos(t))
            levels.append(np.column_stack((q,np.full(k,z+sign*(.5*d-b+b*sin(t))))))
            normals.append(np.column_stack((a*cos(t),np.full(k,sign*sin(t)))))
    f=grid(len(levels),k)
    faces=tri(levels[0][:,:2]);f+=list(map(tuple,faces[:,::-1]));f+=list(map(tuple,faces+k*(len(levels)-1)))
    return put(name,m,levels,f,normals)
def box(n,x,y,z,w,h,d,r,m,b=.02,rot=None,N=5,S=3):
    o=plate(n,rectangle(x,y,w,h,r,N),z,d,m,b,S)
    if rot is not None:move(o,(x,y,z),(x,y,z),rot)
    return o
def frame(n,p,z,d,t,m,b=.01,S=2):
    """Raised rim, thickness t measured inwards from outside silhouette."""
    p=clean(p);k=len(p);a,off=outward(p)
    b=min(t*.48,d*.485,b)
    levels=[];normals=[]
    for j in range(4):
        u=[b,t-b,t-b,b][j];v=[.5*d-b,.5*d-b,-.5*d+b,-.5*d+b][j]
        for ang in np.linspace(j*pi/2,(j+1)*pi/2,S+1):
            q=p-off*(u-b*cos(ang))
            levels.append(np.column_stack((q,np.full(k,z+v+b*sin(ang)))))
            normals.append(np.column_stack((a*cos(ang),np.full(k,sin(ang)))))
    return put(n,m,levels,grid(len(levels),k,True),normals)
def lathe(n,x,y,z,profile,m,axis='z',N=48,rot=None,closed=False):
    # Profile samples are (axial coordinate, radius[, second radius]).
    angle=np.arange(N)*tau/N
    uv=np.stack([np.cos(angle),np.sin(angle)],1)
    pr=vec([(w[0],w[1],w[2] if len(w)>2 else w[1]) for w in profile])
    rings=np.concatenate((uv[None,:,:]*pr[:,None,1:],np.repeat(pr[:,None,:1],N,axis=1)),axis=2)
    tang=norm(np.roll(rings,-1,axis=1)-np.roll(rings,1,axis=1))
    side=norm(np.roll(rings,-1,axis=0)-rings)
    normal=norm(np.cross(tang,norm(side+np.roll(side,1,axis=0))))
    k=len(profile);f=grid(k,N,closed)
    if not closed:
        normal[0]=[0,0,-1];normal[-1]=[0,0,1]
        f+=[tuple(range(N-1,-1,-1)),tuple(range((k-1)*N,k*N))]
    M={'z':np.eye(3),'x':vec([[0,0,1],[1,0,0],[0,1,0]]),'y':vec([[0,1,0],[0,0,1],[1,0,0]])}[axis]
    M=rotation(rot)@M
    return put(n,m,rings@M.T+[x,y,z],f,normal@M.T)
def disk(n,x,y,z,r,d,m,b=.012,axis='z',N=36,rot=None,S=2):
    b=max(.0001,min(d*.49,r*.85,b));p=[]
    for side in [-1,1]:
        for a in np.linspace(0,pi/2,S+1)[::side]:
            p.append((side*(d*.5-b+b*sin(a)),r-b+b*cos(a)))
    return lathe(n,x,y,z,p,m,axis,N,rot)
def ring(n,x,y,z,r,t,m,axis='z',N=48,V=8,rot=None):
    p=[(sin(i*tau/V)*t,r+cos(i*tau/V)*t) for i in range(V)]
    return lathe(n,x,y,z,p,m,axis,N,rot,True)
def collar(n,x,y,z,r,w,d,m,b=.014,axis='z',N=52,rot=None,S=2):
    b=min(b,w*.49,d*.49)
    p=[]
    for j in range(4):
        low=j in (1,2)
        for t in np.linspace(j*pi/2,(j+1)*pi/2,S+1):
            p.append(((1 if j<2 else -1)*(d/2-b)+b*sin(t),(r-w+b if low else r-b)+b*cos(t)))
    return lathe(n,x,y,z,p,m,axis,N,rot,True)
def egg(n,x,y,z,a,b,c,m,rot=None,N=24,V=12):
    # A single vertex at each pole. Near-zero caps lose their shape on export to integer positions.
    p=np.linspace(-pi*.5,pi*.5,V+1)[1:-1]
    q=np.arange(N)*tau/N
    rings=np.stack([np.cos(p)[:,None]*np.cos(q),np.cos(p)[:,None]*np.sin(q),np.broadcast_to(np.sin(p)[:,None],(V-1,N))],axis=-1)
    raw=np.vstack((rings.reshape(-1,3),[0,0,-1],[0,0,1]))
    f=grid(V-1,N)
    base=(V-1)*N
    for j in range(N):
        i=(j+1)%N
        f.append((base,i,j));f.append((base+1,base-N+j,base-N+i))
    o=put(n,m,raw*[a,b,c]+[x,y,z],f,norm(raw/vec([a,b,c])))
    if rot is not None:move(o,(x,y,z),(x,y,z),rot)
    return o
def pipe(n,points,r,m,N=8,loop=False):
    p=vec(points)
    if loop and np.linalg.norm(p[0]-p[-1])<.00001:p=p[:-1]
    p=p[np.r_[True,np.linalg.norm(np.diff(p,axis=0),axis=1)>.000001]]
    tang=norm(np.roll(p,-1,axis=0)-p)
    t=norm(tang+np.roll(tang,1,axis=0))
    if not loop:t[0]=tang[0];t[-1]=tang[-2]
    # Parallel transport for out-of-plane wiring.
    u=vec([0,0,1] if abs(t[0,2])<.95 else [0,1,0]);us=[]
    for k in t:
        u=norm(u-k*u.dot(k))
        us.append(u)
    us=vec(us);vs=np.cross(t,us)
    theta=np.arange(N)*tau/N
    normal=us[:,None,:]*np.cos(theta)[None,:,None]+vs[:,None,:]*np.sin(theta)[None,:,None]
    rings=p[:,None,:]+r*normal
    f=grid(len(p),N,loop)
    if not loop:f+=[tuple(range(N-1,-1,-1)),tuple(range((len(p)-1)*N,len(p)*N))]
    return put(n,m,rings,f,normal)
def line(n,points,z,r,m,N=7,smooth=7,loop=False):
    return pipe(n,[(x,y,z) for x,y in bez(points,smooth)],r,m,N,loop)
def arc(n,x,y,z,R,t,a,b,m,N=26):
    return pipe(n,[(x+R*cos(u),y+R*sin(u),z) for u in np.linspace(a,b,N+1)],t,m)
def star(n,x,y,z,r,m,sides=4,inner=.45,rot=pi/2):
    q=[(x+r*(1 if k%2==0 else inner)*cos(rot+k*pi/sides),y+r*(1 if k%2==0 else inner)*sin(rot+k*pi/sides)) for k in range(sides*2)]
    return plate(n,rounded(q,.112*r,2),z,.145*r,m,.032*r,1)
def bolt(x,y,z,r=.086,side=1,metal='steel'):
    disk('Sink',x,y,z,r*1.2,.018,'seam',.004,N=18,S=1)
    disk('Head',x,y,z+.011*side,r,.033,metal,.011,N=16,S=2)
    box('Recess',x,y,z+.028*side,r*1.2,r*.27,.006,r*.1,'dark',.002,rot=.44+x*14.7-y*5,N=1,S=1)
def pin(x,y,z,r=.036,m='gold'):
    egg('Rivet',x,y,z,r,r,r*.56,m,N=12,V=6)
def label(txt,x,y,z,w,h,m,rot=0,back=False):
    # Sharp vector nameplates, also exported into the native file.
    import bpy
    c=bpy.data.curves.new('Letterpress','FONT')
    c.body=txt;c.align_x='CENTER';c.align_y='CENTER';c.resolution_u=4
    c.space_character=1.17;c.extrude=.001
    o=bpy.data.objects.new(txt,c);bpy.context.collection.objects.link(o)
    deps=bpy.context.evaluated_depsgraph_get()
    new=o.evaluated_get(deps);mesh=new.to_mesh()
    v=np.array([v.co[:] for v in mesh.vertices])
    f=[tuple(f.vertices) for f in mesh.polygons if f.normal.z>.8]
    mid=(v.min(0)+v.max(0))/2
    v=(v-mid)*vec([w/np.ptp(v[:,0]),h/np.ptp(v[:,1]),1])
    new.to_mesh_clear();bpy.data.objects.remove(o,do_unlink=True);bpy.data.curves.remove(c)
    f=[q for q in f if np.linalg.norm(np.cross(v[q[1]]-v[q[0]],v[q[2]]-v[q[0]]))>1e-8]
    used,table=np.unique(np.concatenate(f),return_inverse=True)
    v=v[used];f=table.reshape(-1,3).tolist()
    op=put(txt,m,v,f,np.tile([0,0,1],(len(v),1)))
    return move(op,0,[x,y,z],rz(rot)@ry(pi if back else 0))
