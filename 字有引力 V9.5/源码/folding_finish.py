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
                arc=cos(pi*t/pitch)
                depth=.595+sign*.034*tanh(3.7*arc)*(1-tuck)-tuck*tuck*.123
                press=1-.30*arc*arc-.14*tuck
                # Rounded edge and a woven face instead of two intersecting slabs.
                cross=[(-.077,0),(-.074,.011),(-.054,.015),(0,.019),(.054,.015),(.074,.011),(.077,0),(.072,-.011),(0,-.013),(-.072,-.011)]
                layers.append([(x+t,h+sign*t*rise+v*(1.1-.1*press),s*(depth+u*press)) for v,u in cross])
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
    nodes=[x+.265+j*(length-.211)/2+(.026 if not index else -.021)*(j==1) for j in range(3)]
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
        def loop(dr):
            return [(X+(r+dr)*cos(t),(r+dr)*sin(t)) for t in np.arange(28)*tau/28]
        outline=loop(.033)
        ticks+=outline;ends.append(len(ticks))
        lip=[tube(loop(dr),d-step) for dr,step in [(.033,0),(.019,.002),(.007,.009),(0,.023),(-.002,.041)]]
        cut=put('Embouchure / quarter round','nodeEdge',lip,grid(len(lip),28))
        cut['weft']=vec([(u*2.3,v*2.3) for u,v,w in cut['v']])
        wall=[lip[-1],tube(loop(-.002),d-.048),tube(loop(0),d-.142),tube(outline,.539)]
        put('Embouchure / throat','hole',wall,grid(len(wall),len(outline)))
        for t in (1,3,6,8,11,17,19,22,25):
            pipe('Bamboo / end grain',[row[t] for row in lip[:4]],.0025,'cream',4)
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
    # Reuse the cut pattern at the inner wall. A plain collar would block the openings.
    put('Cane / inner skin','hole',tube(ticks,.539),[t[::-1] for t in idx])
    inner=[[(u,y+.539*sin(t),.539*cos(t)) for t in angles] for u in (L,R)]
    put('Cane / inner curl','hole',inner,[q[::-1] for q in f])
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
                            u=a+.134*t;d=.508+.034*t+.032*sin(pi*t)
                            pts.append((x+.072-(.258+.051*(n%2))*t,y+d*cos(u),d*sin(u)))
                        pipe('Pistil / stem',pts,.016,'silkEdge',6)
                        egg('Pollen',*pts[-1],.053,.037,.043,'sun',rx(a),12,7)
                        egg('Anther / cut',*(vec(pts[-1])+[-.049,0,0]),.009,.009,.026,'gold',rx(a),8,5)
            with skin(1):
                X=x+(2.633 if not j else 2.424)-.243
                around_x(collar('Cane / bed',X,y,0,.779,.035,.195,'nodeEdge',.012,'x',48),X,y)
                around_x(collar('Cane / tie',X,y,0,.813,.039,.084,'hemp',.015,'x',54),X,y)
                for k in range(3):
                    egg('Cane / knot',X+.062*k,y+.132-.032*k,.808,.081,.114,.069,'hemp',.418-.249*k,14,7)
                for k in range(4):
                    pts=[(X+.028*sin(39*t+k*pi/2),y+.815*cos(t),.815*sin(t)) for t in np.linspace(.17,2.62,72)]
                    pipe('Cane / twist',pts,.006,'cream' if k==2 else 'hemp',5)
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
