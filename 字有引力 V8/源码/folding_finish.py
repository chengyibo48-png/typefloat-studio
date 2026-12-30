"""Camellia silks and carved bamboo. All details follow the parent's local rest space."""
from craft import *
from mapbox_earcut import triangulate_float64

def wrap(x,y,s):
    # A pair of continuous tapes over and under. The distance between
    # successive crossings is determined by the actual handle angle.
    for j in range(7):
        for sign in (-1,1):
            rise=tan(.345)
            pitch=.356/(2*rise)
            h=y+.933-j*.356
            layers=[];uv=[]
            path=np.linspace(-.51,.51,37)
            for t in path:
                tuck=min(1,max(0,(abs(t)-.414)/.096))
                depth=.605+sign*.051*tanh(2.9*cos(pi*t/pitch))*(1-tuck)-tuck*.115
                # Rounded edge and a woven face instead of two intersecting slabs.
                cross=[(-.077,0),(-.074,.011),(-.054,.015),(0,.019),(.054,.015),(.074,.011),(.077,0),(.072,-.011),(0,-.013),(-.072,-.011)]
                layers.append([(x+t,h+sign*t*rise+v,s*(depth+u)) for v,u in cross])
                uv.extend([(t*.938,v*1.57) for v,u in cross])
            faces=grid(len(layers),len(cross))
            end=len(cross)*(len(layers)-1)
            faces.extend([list(range(9,-1,-1)),list(range(end,end+10))])
            if s>0:faces=[tuple(reversed(q)) for q in faces]
            tape=put('Satin / over under','silkPink' if sign>0 else 'silkRed',layers,faces)
            tape['weft']=vec(uv)
            if sign>0:
                pipe('Selvedge / thread',[row[1] for row in layers],.008,'silkEdge',6)

def bamboo(x,y,length,index):
    # Develop the upper third of the tube, cut the tone holes in that sheet,
    # then return the annular sectors and hole walls to cylindrical space.
    L=x+.155;R=x+length+.154
    d=.752
    nodes=[x+.265+j*(length-.211)/2 for j in range(3)]
    holes=[]
    for j in range(2):
        n=3 if j==1 and not index else 2
        lo=nodes[j]+.286;hi=nodes[j+1]-.286
        holes.extend(np.linspace(lo,hi,n))
    A=.372
    def tube(pts,r):return [(u,y+r*sin(v/d),r*cos(v/d)) for u,v in pts]
    ticks=[(L,-A),(R,-A)]+[(R,q) for q in np.linspace(-A,A,18)[1:]]+[(L,q) for q in np.linspace(A,-A,18)[:-1]]
    ends=[len(ticks)]
    for j,X in enumerate(holes):
        r=.098 if j%3 else .112
        outline=[(X+r*cos(t),r*sin(t)) for t in np.arange(28)*tau/28]
        ticks+=outline;ends.append(len(ticks))
        wall=[tube(outline,d-.003),tube(outline,d-.018),tube(outline,d-.142),tube(outline,d-.211)]
        put('Embouchure / throat','hole',wall,grid(len(wall),len(outline)))
        pipe('Embouchure / burnish',tube(outline,d),.019,'nodeEdge',7,True)
        pipe('Embouchure / rim light',tube(outline[3:12],d+.014),.009,'gold',6)
    # Extra breaks below and above the holes keep long, thin faces from
    # crossing the bore when rolled up.
    pts=vec(ticks)
    idx=triangulate_float64(pts,np.array(ends,dtype=np.uint32)).reshape(-1,3).tolist()
    p=tube(ticks,d)
    surf=put('Cane / fingerboard','bambooTube',p,idx,[(0,sin(a/d),cos(a/d)) for u,a in ticks])
    surf['weft']=pts*[.5,1.54]
    # The undercut back completes the annulus. Duplicate the final radial
    # sample, not the first: there is a genuine aperture above it.
    angles=np.linspace(A/d,tau-A/d,56)
    sheet=[[(u,y+d*sin(t),d*cos(t)) for t in angles] for u in [L,R]]
    f=[(i,i+56,i+57,i+1) for i in range(55)]
    piece=put('Cane / outside','bambooTube',sheet,f,[(0,sin(t),cos(t)) for _ in [0,1] for t in angles])
    piece['weft']=vec([(u*.5,sin(t)*1.18) for u in [L,R] for t in angles])
    collar('Cane / bore',.5*(L+R),y,0,.548,.053,R-L,'hole',.013,'x',56)
    for X in (L,R):
        around_x(collar('Cane / cut',X,y,0,.75,.23,.045,'nodeEdge',.012,'x',60),X,y)
    for j in range(5):ring('Bore grain',x+.153,y,0,.618+j*.027,.009,'cream' if j%2 else 'gold','x',48,6)
    for j,a in enumerate(np.linspace(.56,2.221,10)):
        pts=[]
        base=x+.263+(.193 if j%2 else .05)
        for k in range(23):
            u=base+k*.097
            if u>=R-.074:break
            t=a+.009*cos(k*.28+j)
            pts.append((u,y+.752*sin(t),.752*cos(t)))
        pipe('Cane / growth fibre',pts,.006,'fibre',5)

def make():
    for j,(x,y) in enumerate([(-5.391,1.718),(-4.931,-.239)]):
        with rig('Flower'+str(j)):
            with skin(0):
                with rig('Inner'+str(j)):
                    for n in range(12):
                        a=tau*n/12+.267
                        pts=[]
                        for t in np.linspace(0,1,9):
                            u=a+.126*t;d=.618+.079*sin(pi*t)
                            pts.append((x+.286-.321*t,y+d*cos(u),d*sin(u)))
                        pipe('Pistil / stem',pts,.012,'silkEdge',6)
                        egg('Pollen',*pts[-1],.042,.034,.029,'sun',rx(a),12,7)
                with rig('Outer'+str(j)):
                    for q in range(7):
                        a=tau*q/7+.23*j
                        egg('Petal / dew',x+.64,y+.976*cos(a+.126),.976*sin(a+.126),.053,.045,.053,'clear',rx(a),12,7)
            with skin(1):
                with rig('Reed'+str(j)):
                    X=x+(2.633 if not j else 2.424)-.158
                    ring('Cane / tie',X,y,0,.812,.044,'hemp','x',54,8)
                    for k in range(3):
                        egg('Cane / knot',X+.062*k,y+.132-.032*k,.808,.081,.114,.069,'hemp',.418-.249*k,14,7)
    x,y=3.023,-1.841
    with swing(x,y,0,.651):
        with skin(1):
            for s in (1,-1):
                for j in range(3):
                    X=x+.492*s
                    box('Braiding / crossing',X,y+.394+j*.077,.589,.163,.039,.049,.016,'hemp',.012,-.273*s,N=3)
        with skin(0):
            for side in (-1,1):
                for rail in (-1,1):
                    box('Braid / return channel',x+.498*rail,y-.091,.526*side,.083,2.774,.162,.039,'silkRed',.031,N=4)
                    box('Braid / piping',x+.496*rail,y-.091,.613*side,.037,2.723,.042,.018,'gold',.012,N=3)
                for end in (-1,1):
                    box('Braid / end cap',x,y-.099+1.318*end,.548*side,1.03,.099,.106,.044,'silkRed',.036,N=3)
                    box('Braid / binding',x,y-.099+1.318*end,.603*side,1.01,.029,.031,.014,'brightBrass',.011,N=3)
            for j in range(4):
                t=j*pi/2
                pin(x+.30*cos(t),y-.081+.3*sin(t),.832,.023,'silkEdge')
