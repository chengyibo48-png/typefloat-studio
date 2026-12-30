from shapes import *
import folding_finish
def leaf(name,x,y,z,a,b,rot,m,vein=True):
    # A lacquered willow leaf with a raised rib. Contour is deliberately asymmetric.
    with swing(x,y,z,rot):
        p=bez([(x,y),(x+a*.173,y+b*.813,x+a*.608,y+b*.76,x+a,y+b*.346),
            (x+a*.791,y-b*.024,x+a*.31,y-b*.414,x,y)],10)
        plate(name,p,z,.042,m,.008)
        if vein:line('Midrib',[(x+.02,y+.02),(x+a*.407,y+b*.312,x+a*.901,y+b*.322)],z+.023,.0095,'gold',5,7)
def bud(x,y,z,r,c='accent',count=6):
    for j in range(count):
        a=tau*j/count
        egg('Petal',x+cos(a)*r*.541,y+sin(a)*r*.541,z+.027*sin(j),r*.548,r*.352,r*.217,c,a+.23,N=16,V=8)
    disk('Centre',x,y,z+r*.148,r*.29,r*.276,'gold',.024,N=28)
    for j in range(7):
        a=tau*j/7;pin(x+cos(a)*r*.305,y+sin(a)*r*.305,z+r*.333,r*.045,'sun')
def bloom(X,Y,a,s,q,m):
    # Twisted double-walled petals. Radius flares at the tip; rim follows a lobed profile.
    u=np.linspace(0,1,13);v=np.linspace(-1,1,11)
    outer=[]
    for t in u:
        ring=[]
        for k in v:
            x=X+s*(1.83*(1-t)+.367*t*k*k+.077*t*sin(k*pi)+.14*t**3*abs(k)**.33)
            angle=a+.14*t+k*(.286+.169*sin(t*pi)+.19*t**1.7)
            r=s*(.439+.603*t**1.35+.129*sin(t*pi)-.107*k*k+.049*sin(k*pi*.855)+.091*sin(t*pi*1.352))
            # The narrow inner whorl clears the pollen at its open end.
            # Twist the shingled edges so the clockwise lip lifts free.
            r+=q+.037*k*t
            if s<1:r+=.039*t**2
            inward=cos(angle)*(1 if Y<1 else -1)
            if inward>0:r-=max(0,r-.806)*inward**4*.685
            ring.append([x,Y+r*cos(angle),r*sin(angle)])
        outer.append(ring)
    v=vec(outer);U,W=v.shape[:2];faces=[]
    for i in range(U-1):
        for j in range(W-1):
            t=i*W+j;faces.append((t,t+W,t+W+1,t+1))
    size=W*U
    radial=v-[0,Y,0];radial[:,:,0]=0
    wall=(.016 if s<1 else .021)+(.044 if s<1 else .052)*(1-u[:,None])**1.28
    wall=wall*(1-.29*np.linspace(-1,1,W)[None,:]**4)
    inside=v-wall[:,:,None]*norm(radial)
    faces+=list(tuple(a+size for a in reversed(f)) for f in faces)
    edge=[j for j in range(W)]+[j*W+W-1 for j in range(1,U)]+[(U-1)*W+j for j in range(W-2,-1,-1)]+[j*W for j in range(U-2,0,-1)]
    for j,x in enumerate(edge):
        y=edge[(j+1)%len(edge)];faces.append((y,x,x+size,y+size))
    petal=put('Camellia cup',{'rim':'petalShade','shell':'petalPink','accent':'petalIvory'}[m],np.concatenate([v,inside]),faces)
    petal['weft']=vec([(u*1.227,t*(.35+.084*u)) for _ in [0,1] for u in np.linspace(0,1,U) for t in np.linspace(-1,1,W)])
    for h in (2,8):
        vein=v[2:-1,h]+norm(radial)[2:-1,h]*.007
        pipe('Petal / vein',vein,.008,'silkPink' if m!='shell' else 'silkEdge',5)
    # One continuous rolled wire follows both shoulders and the scallop.
    rim=v-wall[:,:,None]*norm(radial)*.36
    edge=np.vstack((rim[-5:-1,0],rim[-1],rim[-2:-6:-1,-1]))
    pipe('Petal fringe',edge,.014 if s<1 else .019,'gold',7)
    ridge=v[:-1,5]+norm(radial)[:-1,5]*.007
    pipe('Silk rib',ridge,.011,'cream' if m=='shell' else 'shell',6)
    if s>1:
        # One displaced highlight trapped at the end of a real seam.
        n=norm(radial)[9,6];P=v[9,6]+n*.022
        egg('Petal / dew',*P,.062,.036,.041,'clear',rx(a),14,8)
        egg('Dew / glint',*(P+n*.032+[-.011,0,.005]),.015,.009,.01,'white',rx(a),8,4)
def flower(q,x,y):
    # The two independently animated mouths keep separate emission anchors even in motion.
    with rig('Flower'+str(q),x+2.294,y,0):
        port(x-.049,y,0)
        disk('Throat',x+1.413,y,0,.56,1.315,'rim',.045,'x',58)
        collar('Bore',x+.598,y,0,.554,.141,1.046,'dark',.035,'x',56)
        disk('Ink reservoir',x+.816,y,0,.454,.087,'dark',.034,'x',44)
        ring('Light',x+.512,y,0,.426,.045,'glow','x',48)
        collar('Opening',x+.135,y,0,.618,.173,.213,'gold',.047,'x',58)
        ring('Lacquer rim',x+.081,y,0,.496,.036,'rim','x',54)
        with skin(0):
            with rig('Outer'+str(q),x+1.628,y,0):
                for j in range(7):
                    ang=tau*j/7+.23*q
                    bloom(x+.058,y,ang,1.043,.085,'shell' if j%3 else 'rim')
            with rig('Inner'+str(q),x+1.434,y,0):
                for j in range(6):bloom(x-.035,y,.456+tau*j/6+.239*q,.819,.046,'accent' if j%3 else 'shell')
            for j in range(3):
                a=(j-1)*.577
                with swing(x+1.785,y,0,rx(a)):
                    leaf('Sepal',x+2.3,y-.105,.573,-1.42,.752,-a,'detail')
            collar('Calyx',x+1.944,y,0,.712,.287,.476,'detail',.106,'x',54)
            ring('Knot',x+2.207,y,0,.635,.087,'gold','x',54)
        with skin(1):
            # Two lacquer bamboo flutes with nodes, recessed finger holes and silk ties.
            lenx=2.633 if q==0 else 2.424
            folding_finish.bamboo(x,y,lenx,q)
            for j in [0,1,2]:
                X=x+.265+j*(lenx-.211)/2+(.026 if not q else -.021)*(j==1)
                R=.817+.015*sin(j+q*2)
                collar('Node',X,y,0,R,.132,.219,'shell',.057,'x',60)
                for v in [-1,1]:ring('Gold line',X+.069*v,y,0,R-.016,.024,'gold','x',56)
            for j in range(5):
                X=x+lenx-.174+j*.077
                collar('Winding',X,y,0,.829,.058 if j<2 else .028,.069,'hemp' if j%2 else 'gold',.013,'x',48)
            with rig('Reed'+str(q),x+lenx-.158,y+.327,.283):
                for j in range(3):
                    m='detail' if j%2==0 else 'shell'
                    leaf('Bamboo leaves',x+lenx-.178,y+(.552 if q==0 else -.586),.589+.064*j,1.363-j*.139,.37,-.237+j*.27+(1.574 if q==0 else -2.225),m)
def fan():
    x=1.134;y=-.641
    # Alternating raised and recessed radial facets with their own thin brass edge.
    a0=.237;a1=pi-.117
    def at(t,r):return (x+cos(t)*r,y+sin(t)*r)
    count=15
    for j in range(count):
        a=a0+(a1-a0)*j/count;b=a+(a1-a0)/count;c=(a+b)*.5
        R=3.778+.118*sin(j*pi/count)
        name=('FanL' if j>=8 else 'FanR')
        with rig(name,x,y,0):
            for l,r,depth,material in [(a,c,.157,'accent'),(c,b,-.157,'shell')]:
                L=np.asarray([(*at(l,.36),0),(*at(l,R),0),(*at((3*l+r)/4,R+.038),depth*.251),(*at((l+r)/2,R+.052),depth*.5),(*at((l+3*r)/4,R+.038),depth*.75),(*at(r,R),depth),(*at(r,.36),depth*.14)])
                if l==c:L[:,2]+=.157
                faces=[(0,1,2),(0,2,3),(0,3,4),(0,4,5),(0,5,6)]
                arr=np.vstack([L+[0,0,.21],L-[0,0,.21]])
                surf=faces+[tuple(t+7 for t in reversed(f)) for f in faces]
                surf+=[(u,u+7,(u+1)%7+7,(u+1)%7) for u in range(7)]
                put('Pleated fan',material,arr,surf)
                pipe('Gilt edge',L[1:6]+[0,0,.226],.024,'gold',6)
            for s in [1,-1]:
                line('Lacquer rib',[at(a,.307),at(a,R+.018)],.253*s,.053,'rim',8)
                line('Spoke trim',[at(a,1.702),at(a,R+.03)],.303*s,.016,'gold',6)
                X,Y=at(c,R-.285);pin(X,Y,s*.354,.048,'gold')
            if j%2:
                with skin(0):
                    X,Y=at(c,R-.425);bud(X,Y,.339,.143,'rim',5)
                with skin(1):
                    X,Y=at(c,R-.492);leaf('Ink leaf',X,Y,.412,.416,.159,c-.21,'rim',False)
                    leaf('Ink leaf',X,Y,.412,.354,.139,c+.512,'detail',False)
    with rig('FanL',x,y,0):
        line('Edge',[at(a1,.288),at(a1,3.824)],.231,.074,'rim',9)
    with skin(0):
        for a,r,w in [(.342,3.493,.439),(.274,3.918,.303),(.501,3.956,.238)]:
            X,Y=at(a,r);bud(X,Y,.387,w,'accent' if a==.342 else 'shell')
        for x,y,a in [(4.119,.271,-.408),(4.162,.449,-.039),(4.273,.558,.464)]:
            leaf('Laurel',x,y,.336,1.139,.484,a,'detail')
    with skin(1):
        line('Bamboo sprig',[(3.457,.271),(4.442,.594,4.891,1.051,5.32,1.61)],.03,.055,'shell',9,15)
        for j in range(6):
            leaf('Bamboo leaves',4.414+j*.159,.812+j*.133,.239,1.133-.041*j,.318,(-.537 if j%2 else .689)-.063*j,'detail' if j%2 else 'shell')
        for j in range(4):
            x=-.381+j*.524;y=2.91+.192*sin(j*.968)
            with swing(x,y,0,.756-.34*j):box('Bamboo tip',x,y,0,.16,.689,.167,.078,'detail',.052)
def bridge():
    # The flower heads are tied to the folding stock with a single spray of stems.
    p=bez([(-3.262,1.571),(-2.768,2.213,-1.994,2.092,-1.331,1.577),(-.488,1.397,1.426,.095,2.721,.545),
        (3.712,.534,4.509,.713,4.096,.064),(3.731,-.814,1.548,-1.007,.469,-.792),(-.809,-.482,-2.506,-.847,-3.294,-.585)],12)
    plate('Ribbon tie',p,0,1.14,'rim',.148,6)
    for s in [-1,1]:
        line('Stem',[(-3.569,1.534),(-2.046,1.473,-1.132,.449,-.621,.346)],s*.436,.229,'detail',12,16)
        line('Stem',[(-3.355,-.105),(-2.086,-.244,-1.384,.321,-.43,.357)],s*.463,.187,'detail',12,16)
        line('Ribbon underlay',[(-3.217,.174),(-2.827,.332,-2.594,1.643,-1.093,1.271)],s*.669,.073,'gold',9,12)
    for j in range(3):
        line('Tie',[(-2.448+.106*j,1.604),(-2.511+.104*j,.679,-2.19+.103*j,-.003,-2.47+.104*j,-.484)],.72,.117,'accent' if j==1 else 'shell')
    with skin(0):
        for x,y,a in [(-2.344,.793,2.449),(-2.321,.742,3.653),(-2.289,.711,5.391),(-2.184,.827,.836)]:
            leaf('Box knot',x,y,.808,1.012,.574,a,'rim')
        bud(-2.337,.734,.977,.475,'accent',6)
        bud(-2.337,.734,1.09,.289,'shell',5)
    with skin(1):
        for j in [-1,1]:
            box('Woven bind',-2.193,.682,.811,.226,1.434,.154,.106,'gold',.065,j*.554)
        disk('Jade',-2.182,.681,.971,.273,.134,'shell',.05,N=46)
        ring('Jade ring',-2.182,.681,1.044,.181,.041,'accent',N=36)
    # Glazed fan chamber, recessed into the radial paper.
    x=.964;y=.805;w=4.607;h=2.097
    p=bez([(x-w/2,y-h/2+.209),(x-2.188,y+.506,x-1.013,y+h/2,x,y+h/2),
       (x+1.044,y+h/2,x+2.129,y+.522,x+w/2,y-h/2+.209),
       (x+w/2+.053,y-h/2,x+w/2-.196,y-h/2),(x-w/2+.196,y-h/2),
       (x-w/2-.023,y-h/2,x-w/2,y-h/2+.209)],14)
    shapeWindow(p,x,y,.642,w,h,'arch',.141,.152,('rim','gold','accent'))
    for j in range(6):pin(-.989+.163*j,-.524,.596,.045,'gold')
    for i,m in enumerate(['gold']):
        line('Inlay',[(-1.367+i*.105,-.143),(-1.213+i*.149,.972,-.338,2.271,1.028,2.138),(2.409,2.204,3.273,1.042,3.48-i*.064,.026)],.479,.028,m,7,14)
    # pivot cluster
    with rig('Seal',.972,-.61,.834):
        disk('Pivot',.972,-.602,.81,.38,.226,'gold',.043,N=52)
        disk('Pivot face',.972,-.612,.924,.315,.143,'rim',.037,N=48)
        bud(.972,-.612,1.013,.26,'accent',5)
    display(2.127,-.552,.579,.757,.359,.133,'rim','gold')
    x=3.927;y=.396
    disk('Rivet',x,y,.589,.476,.28,'gold',.033,N=46)
    with rig('Dial',x,y,.772):
        disk('Seal',x,y,.773,.421,.187,'rim',.056,N=44)
        with skin(0):bud(x,y,.886,.348,'shell',6)
        with skin(1):
            for j in range(4):leaf('Crest',x,y,.897,.323,.18,j*pi*.5,'accent',False)
            pin(x,y,.926,.067,'gold')
    knob(x,y,1.023,.485)
def handleFan():
    x=3.023;y=-1.841
    hand(x,y,1.293,3.636,.651,.59)
    with swing(x,y,0,.651):
        p=rounded([(x-.747,y+1.663),(x+.883,y+1.855),(x+.502,y-.648),(x+.647,y-1.696),(x-.646,y-1.696),(x-.532,y-.418)],.276,7)
        plate('Fan guard',p,0,.954,'rim',.117,5)
        for s in [-1,1]:
            box('Braid foundation',x,y-.088,.452*s,1.047,2.829,.16,.129,'grip',.064)
            with skin(0):folding_finish.wrap(x,y,s)
            for j in range(7):
                with skin(1):box('Bamboo stave',x+(j-3)*.138,y-.091,s*.529,.108,2.694,.112,.051,'detail' if j%2 else 'shell',.037)
            with skin(1):
                for Y in [y-.929,y-.662,y+.576]:
                    box('Bracelet',x,Y,.569*s,1.047,.086,.126,.039,'gold',.027)
            box('Enamel',x,y-.081,.697*s,.625,.629,.139,.097,'gold',.043,pi/4)
            box('Enamel',x,y-.081,.764*s,.533,.538,.108,.067,'rim',.034,pi/4)
            star('Pearl',x,y-.079,.826*s,.245,'cream')
        disk('Cap',x,y-1.611,0,.709,.276,'gold',.071,'y',44)
        disk('Cap',x,y-1.775,0,.606,.146,'rim',.057,'y',44)
    charm(4.236,-3.09,.151,4)
    line('Guard',[(-1.29,-.497),(-1.012,-1.911,.241,-2.376,2.696,-1.441)],0,.129,'rim',12,28)
    line('Guard gold',[(-1.29,-.497),(-1.012,-1.911,.241,-2.376,2.696,-1.441)],.117,.022,'gold',8,28)
    action(1.036,-.808,.807,4)
def make():
    handleFan();fan();bridge()
    flower(0,-5.391,1.718);flower(1,-4.931,-.239)
    info['pitch']=.199;info['yaw']=-.497;info['roll']=.023
